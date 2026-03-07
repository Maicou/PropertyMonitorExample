import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { DocumentInput } from "@shared/routes";

export function useDocuments(propertyId: number) {
  return useQuery({
    queryKey: [api.documents.list.path, propertyId],
    queryFn: async () => {
      const url = buildUrl(api.documents.list.path, { propertyId });
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch documents");
      return res.json();
    },
  });
}

export function useCreateDocument(propertyId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: DocumentInput) => {
      const url = buildUrl(api.documents.create.path, { propertyId });
      const res = await fetch(url, {
        method: api.documents.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to create document");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.documents.list.path, propertyId] });
    },
  });
}

export function useDeleteDocument(propertyId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (docId: number) => {
      const url = buildUrl(api.documents.delete.path, { propertyId, docId });
      const res = await fetch(url, {
        method: api.documents.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete document");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.documents.list.path, propertyId] });
    },
  });
}
