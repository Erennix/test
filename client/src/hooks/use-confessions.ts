import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertConfession } from "@shared/schema";

export function useConfessions() {
  return useQuery({
    queryKey: [api.confessions.list.path],
    queryFn: async () => {
      const res = await fetch(api.confessions.list.path);
      if (!res.ok) throw new Error("Failed to fetch confessions");
      return api.confessions.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateConfession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertConfession) => {
      const validated = api.confessions.create.input.parse(data);
      const res = await fetch(api.confessions.create.path, {
        method: api.confessions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const err = api.confessions.create.responses[400].parse(await res.json());
          throw new Error(err.message || "Invalid confession");
        }
        throw new Error("Failed to submit confession");
      }

      return api.confessions.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.confessions.list.path] }),
  });
}

export function useDeleteConfession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const url = buildUrl(api.confessions.delete.path, { id });
      const res = await fetch(url, {
        method: api.confessions.delete.method,
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 404) throw new Error("Confession not found");
        if (res.status === 401) throw new Error("Unauthorized");
        throw new Error("Failed to delete confession");
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.confessions.list.path] }),
  });
}
