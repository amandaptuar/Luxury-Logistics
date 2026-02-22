import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

export function useLoads(role?: 'company' | 'driver' | 'admin', status?: string) {
  return useQuery({
    queryKey: [api.loads.list.path, { role, status }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (role) params.append("role", role);
      if (status) params.append("status", status);
      
      const res = await fetch(`${api.loads.list.path}?${params}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch loads");
      return api.loads.list.responses[200].parse(await res.json());
    }
  });
}

export function useLoad(id: number) {
  return useQuery({
    queryKey: [api.loads.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.loads.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch load");
      return api.loads.get.responses[200].parse(await res.json());
    },
    enabled: !!id
  });
}

export function useCreateLoad() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.loads.create.input>) => {
      const res = await fetch(api.loads.create.path, {
        method: api.loads.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to create load");
      return api.loads.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.loads.list.path] });
    }
  });
}

export function useUpdateLoad() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updates }: { id: number, updates: z.infer<typeof api.loads.update.input> }) => {
      const url = buildUrl(api.loads.update.path, { id });
      const res = await fetch(url, {
        method: api.loads.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to update load");
      return api.loads.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [api.loads.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.loads.get.path, id] });
    }
  });
}
