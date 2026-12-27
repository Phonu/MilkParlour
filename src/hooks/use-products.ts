import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { getDb } from "@/lib/db";

export interface Product {
  id: number;
  name: string;
  price: number;
  current_stock: number;
  created_at: string;
  updated_at: string;
}

export const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
};

export function useProducts() {
  return useQuery({
    queryKey: productKeys.lists(),
    queryFn: async () => {
      const db = await getDb();

      return db.getAllAsync<Product>("SELECT * FROM products ORDER BY name DESC");
    },
  });
}

export function useUpdateProductPrice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, price }: { id: number; price: number }) => {
      const db = await getDb();

      return db.runAsync(
        "UPDATE products SET price = ?, updated_at = datetime('now') WHERE id = ?",
        price,
        id,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}
