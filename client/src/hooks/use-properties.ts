import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { PropertyInput, PropertyUpdateInput } from "@shared/routes";
import { z } from "zod";

function parseWithLogging<T>(schema: any, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw new Error(`Invalid data format received from ${label}`);
  }
  return result.data as T;
}

export function useProperties() {
  return useQuery({
    queryKey: [api.properties.list.path],
    queryFn: async () => {
      const res = await fetch(api.properties.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch properties");
      const data = await res.json();
      return parseWithLogging<typeof api.properties.list.responses[200]>(
        api.properties.list.responses[200], 
        data, 
        "properties.list"
      );
    },
  });
}

export function useProperty(id: number) {
  return useQuery({
    queryKey: [api.properties.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.properties.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch property");
      const data = await res.json();
      return parseWithLogging<typeof api.properties.get.responses[200]>(
        api.properties.get.responses[200],
        data,
        "properties.get"
      );
    },
    enabled: !!id,
  });
}

export function useCreateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: PropertyInput) => {
      // Coerce data specifically for form submissions
      const coercedData = {
        ...data,
        buildYear: Number(data.buildYear),
        heatingAgeYears: Number(data.heatingAgeYears),
        windowsRenovationYear: Number(data.windowsRenovationYear),
        purchasePrice: Number(data.purchasePrice),
        currentLoan: Number(data.currentLoan),
      };

      const validated = api.properties.create.input.parse(coercedData);
      const res = await fetch(api.properties.create.path, {
        method: api.properties.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const errData = await res.json();
          throw new Error(errData.message || "Validation failed");
        }
        throw new Error("Failed to create property");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.properties.list.path] });
    },
  });
}

export function useUpdateProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & PropertyUpdateInput) => {
      const validated = api.properties.update.input.parse(updates);
      const url = buildUrl(api.properties.update.path, { id });
      const res = await fetch(url, {
        method: api.properties.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const errData = await res.json();
          throw new Error(errData.message || "Validation failed");
        }
        if (res.status === 404) throw new Error("Property not found");
        throw new Error("Failed to update property");
      }
      return res.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.properties.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.properties.get.path, variables.id] });
    },
  });
}

export function useDeleteProperty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.properties.delete.path, { id });
      const res = await fetch(url, { 
        method: api.properties.delete.method, 
        credentials: "include" 
      });
      if (res.status === 404) throw new Error("Property not found");
      if (!res.ok) throw new Error("Failed to delete property");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.properties.list.path] });
    },
  });
}
