import { useMutation, useQueryClient } from "@tanstack/react-query";

import { getDb } from "@/lib/db";
import { productKeys } from "@/hooks/use-products";

export interface BillItem {
  productId: number;
  quantity: number;
  unitPrice: number;
}

export function useCreateBill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (items: BillItem[]) => {
      const db = await getDb();
      const total = items.reduce(
        (sum, item) => sum + item.quantity * item.unitPrice,
        0,
      );

      await db.withTransactionAsync(async () => {
        const bill = await db.runAsync(
          "INSERT INTO bills (total) VALUES (?)",
          total,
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
      });

      return total;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}
