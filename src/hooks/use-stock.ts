import { useMutation, useQueryClient } from "@tanstack/react-query";

import { productKeys } from "@/hooks/use-products";
import { getDb } from "@/lib/db";

export function useAddStockEntry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      productId,
      quantity,
    }: {
      productId: number;
      quantity: number;
    }) => {
      const db = await getDb();

      await db.withTransactionAsync(async () => {
        await db.runAsync(
          "INSERT INTO stock_entries (product_id, quantity) VALUES (?, ?)",
          productId,
          quantity,
        );
        await db.runAsync(
          "UPDATE products SET current_stock = current_stock + ?, updated_at = datetime('now') WHERE id = ?",
          quantity,
          productId,
        );
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

export function useResetStock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const db = await getDb();

      await db.runAsync(
        "UPDATE products SET current_stock = 0, updated_at = datetime('now')",
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}
