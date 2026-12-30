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

export function useAddProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (name: string) => {
      const db = await getDb();
      const existing = await db.getFirstAsync<{ id: number }>(
        "SELECT id FROM products WHERE name COLLATE NOCASE = ? LIMIT 1",
        name,
      );

      if (existing) {
        throw new Error("A product with this name already exists.");
      }

      return db.runAsync("INSERT INTO products (name) VALUES (?)", name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
    },
  });
}

export function useUpdateProductName() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, name }: { id: number; name: string }) => {
      const db = await getDb();
      const existing = await db.getFirstAsync<{ id: number }>(
        "SELECT id FROM products WHERE name COLLATE NOCASE = ? AND id != ? LIMIT 1",
        name,
        id,
      );

      if (existing) {
        throw new Error("A product with this name already exists.");
      }

      return db.runAsync(
        "UPDATE products SET name = ?, updated_at = datetime('now') WHERE id = ?",
        name,
        id,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() });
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
