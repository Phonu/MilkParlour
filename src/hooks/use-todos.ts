import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/lib/supabase";

/**
 * PLACEHOLDER TABLE — no real table name was provided yet.
 * Replace `Todo` and the `"todos"` table name below with your actual schema,
 * ideally generated via `supabase gen types typescript` once you have a real table.
 */
export interface Todo {
  id: string;
  title: string;
  is_complete: boolean;
  inserted_at: string;
}

export const todoKeys = {
  all: ["todos"] as const,
  lists: () => [...todoKeys.all, "list"] as const,
  detail: (id: string) => [...todoKeys.all, "detail", id] as const,
};

export function useTodos() {
  return useQuery({
    queryKey: todoKeys.lists(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("todos")
        .select("*")
        .order("inserted_at", { ascending: false });

      if (error) {
        throw error;
      }

      return data as Todo[];
    },
  });
}

export function useCreateTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (title: string) => {
      const { data, error } = await supabase
        .from("todos")
        .insert({ title })
        .select()
        .single();

      if (error) {
        throw error;
      }

      return data as Todo;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: todoKeys.lists() });
    },
  });
}
