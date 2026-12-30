import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { customerKeys, getCustomer } from "@/hooks/use-customers";
import { productKeys } from "@/hooks/use-products";
import { getDb } from "@/lib/db";
import { roundMoney } from "@/lib/money";

export interface BillItem {
  productId: number;
  quantity: number;
  unitPrice: number;
}

/** Walk-ins always pay in full; only saved customers can carry a due. */
export type BillCustomer =
  | { type: "saved"; id: number; amountPaid: number }
  | { type: "walk-in"; name: string };

export interface Bill {
  id: number;
  /** This bill's items only, excluding any previous due. */
  total: number;
  /** Due (or, if negative, advance) before this bill. Null on older bills. */
  previous_due: number | null;
  amount_paid: number | null;
  customer_name: string | null;
  created_at: string;
}

export interface BillLineItem {
  id: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export function useCreateBill() {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn: async ({
      items,
      customer,
    }: {
      items: BillItem[];
      customer: BillCustomer;
    }) => {
      const db = await getDb();
      const total = roundMoney(
        items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
      );

      let billId = 0;

      await db.withTransactionAsync(async () => {
        let customerId: number | null = null;
        let customerName: string;
        let previousDue = 0;
        let amountPaid = total;

        if (customer.type === "saved") {
          const saved = await getCustomer(db, customer.id);
          if (!saved) {
            throw new Error("Customer not found.");
          }

          customerId = saved.id;
          customerName = saved.name;
          previousDue = saved.due;
          amountPaid = customer.amountPaid;

          if (amountPaid > Math.max(0, roundMoney(previousDue + total))) {
            throw new Error("Amount paid is more than the total payable.");
          }
        } else {
          customerName = customer.name;
        }

        const bill = await db.runAsync(
          "INSERT INTO bills (total, customer_id, customer_name, previous_due, amount_paid) VALUES (?, ?, ?, ?, ?)",
          total,
          customerId,
          customerName,
          previousDue,
          amountPaid,
        );

        if (customerId !== null && amountPaid > 0) {
          await db.runAsync(
            "INSERT INTO payments (customer_id, bill_id, amount) VALUES (?, ?, ?)",
            customerId,
            bill.lastInsertRowId,
            amountPaid,
          );
        }

        for (const item of items) {
          await db.runAsync(
            "INSERT INTO bill_items (bill_id, product_id, quantity, unit_price, line_total) VALUES (?, ?, ?, ?, ?)",
            bill.lastInsertRowId,
            item.productId,
            item.quantity,
            item.unitPrice,
            item.quantity * item.unitPrice,
          );
          await db.runAsync(
            "UPDATE products SET current_stock = current_stock - ?, updated_at = datetime('now') WHERE id = ?",
            item.quantity,
            item.productId,
          );
        }

        billId = bill.lastInsertRowId;
      });

      return { billId, total };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
    },
  });
}

export function useBill(billId: number) {
  return useQuery({
    queryKey: ["bills", billId] as const,
    queryFn: async () => {
      const db = await getDb();

      const bill = await db.getFirstAsync<Bill>(
        "SELECT id, total, customer_name, previous_due, amount_paid, created_at FROM bills WHERE id = ?",
        billId,
      );
      const items = await db.getAllAsync<BillLineItem>(
        `SELECT bill_items.id as id,
                products.name as productName,
                bill_items.quantity as quantity,
                bill_items.unit_price as unitPrice,
                bill_items.line_total as lineTotal
         FROM bill_items
         JOIN products ON products.id = bill_items.product_id
         WHERE bill_items.bill_id = ?
         ORDER BY products.name DESC`,
        billId,
      );

      return { bill, items };
    },
    enabled: Number.isFinite(billId),
  });
}
