import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getDb } from "@/lib/db";
import { productKeys } from "@/hooks/use-products";

export interface BillItem {
  productId: number;
  quantity: number;
  unitPrice: number;
}

export interface Bill {
  id: number;
  total: number;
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
    mutationFn: async ({
      items,
      customerName,
    }: {
      items: BillItem[];
      customerName: string;
    }) => {
      const db = await getDb();
      const total = items.reduce(
        (sum, item) => sum + item.quantity * item.unitPrice,
        0,
      );
      const trimmedCustomerName = customerName.trim() || null;

      let billId = 0;

      await db.withTransactionAsync(async () => {
        const bill = await db.runAsync(
          "INSERT INTO bills (total, customer_name) VALUES (?, ?)",
          total,
          trimmedCustomerName,
        );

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
    },
  });
}

export function useBill(billId: number) {
  return useQuery({
    queryKey: ["bills", billId] as const,
    queryFn: async () => {
      const db = await getDb();

      const bill = await db.getFirstAsync<Bill>(
        "SELECT id, total, customer_name, created_at FROM bills WHERE id = ?",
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
