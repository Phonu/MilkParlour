import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { SQLiteDatabase } from "expo-sqlite";

import { getDb } from "@/lib/db";

export interface Customer {
  id: number;
  name: string;
  opening_due: number;
  /** Positive when the customer owes money, negative when they paid in advance. */
  due: number;
}

export interface CustomerHistoryEntry {
  type: "bill" | "payment";
  id: number;
  /** The related bill; null for a payment made outside a bill. */
  bill_id: number | null;
  amount: number;
  created_at: string;
}

export const customerKeys = {
  all: ["customers"] as const,
  lists: () => [...customerKeys.all, "list"] as const,
  detail: (id: number) => [...customerKeys.all, "detail", id] as const,
};

// The due is always derived from bills and payments, never stored.
const CUSTOMER_SELECT = `
  SELECT customers.id, customers.name, customers.opening_due,
         ROUND(
           customers.opening_due
           + COALESCE((SELECT SUM(total) FROM bills WHERE customer_id = customers.id), 0)
           - COALESCE((SELECT SUM(amount) FROM payments WHERE customer_id = customers.id), 0),
           2
         ) AS due
  FROM customers`;

export function getCustomer(db: SQLiteDatabase, id: number) {
  return db.getFirstAsync<Customer>(
    `${CUSTOMER_SELECT} WHERE customers.id = ?`,
    id,
  );
}

async function assertNameAvailable(
  db: SQLiteDatabase,
  name: string,
  exceptId = 0,
) {
  const existing = await db.getFirstAsync<{ id: number }>(
    "SELECT id FROM customers WHERE name = ? AND id != ? LIMIT 1",
    name,
    exceptId,
  );

  if (existing) {
    throw new Error("A customer with this name already exists.");
  }
}

export function useCustomers() {
  return useQuery({
    queryKey: customerKeys.lists(),
    queryFn: async () => {
      const db = await getDb();

      return db.getAllAsync<Customer>(
        `${CUSTOMER_SELECT} ORDER BY due DESC, customers.name`,
      );
    },
  });
}

export function useCustomer(id: number) {
  return useQuery({
    queryKey: customerKeys.detail(id),
    queryFn: async () => {
      const db = await getDb();
      const customer = await getCustomer(db, id);
      const history = await db.getAllAsync<CustomerHistoryEntry>(
        `SELECT 'bill' AS type, id, id AS bill_id, total AS amount, created_at
         FROM bills WHERE customer_id = ?
         UNION ALL
         SELECT 'payment' AS type, id, bill_id, amount, created_at
         FROM payments WHERE customer_id = ?
         ORDER BY created_at DESC, type DESC, id DESC`,
        id,
        id,
      );

      return { customer, history };
    },
    enabled: Number.isFinite(id),
  });
}

export function useAddCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: async ({
      name,
      openingDue,
    }: {
      name: string;
      openingDue: number;
    }) => {
      const db = await getDb();
      await assertNameAvailable(db, name);

      const result = await db.runAsync(
        "INSERT INTO customers (name, opening_due) VALUES (?, ?)",
        name,
        openingDue,
      );

      return result.lastInsertRowId;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: customerKeys.all }),
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: async ({
      id,
      name,
      openingDue,
    }: {
      id: number;
      name: string;
      openingDue: number;
    }) => {
      const db = await getDb();
      await assertNameAvailable(db, name, id);

      return db.runAsync(
        "UPDATE customers SET name = ?, opening_due = ? WHERE id = ?",
        name,
        openingDue,
        id,
      );
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: customerKeys.all }),
  });
}

export function useRecordPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: async ({
      customerId,
      amount,
    }: {
      customerId: number;
      amount: number;
    }) => {
      const db = await getDb();

      return db.runAsync(
        "INSERT INTO payments (customer_id, amount) VALUES (?, ?)",
        customerId,
        amount,
      );
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: customerKeys.all }),
  });
}

export function useDeletePayment() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: async (paymentId: number) => {
      const db = await getDb();

      await db.withTransactionAsync(async () => {
        // Keep the invoice in step when the payment was entered while billing.
        await db.runAsync(
          "UPDATE bills SET amount_paid = 0 WHERE id = (SELECT bill_id FROM payments WHERE id = ?)",
          paymentId,
        );
        await db.runAsync("DELETE FROM payments WHERE id = ?", paymentId);
      });
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: customerKeys.all }),
        queryClient.invalidateQueries({ queryKey: ["bills"] }),
      ]),
  });
}
