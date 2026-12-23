import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Paper, Summary } from "@shared/schema";

// Type definition combining Paper and its optional Summary
export type PaperWithSummary = Paper & { summary: Summary | null };

// Simple type for creating a paper
export type CreatePaperInput = {
  title: string;
  fileUrl: string;
  filePath: string;
};

export function usePapers(search?: string) {
  return useQuery({
    queryKey: ["/api/papers", search],
    queryFn: async () => {
      const url = search 
        ? `/api/papers?search=${encodeURIComponent(search)}` 
        : "/api/papers";
        
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch papers");
      return res.json() as Promise<PaperWithSummary[]>;
    },
    refetchInterval: (query) => {
      // Auto-refetch if any paper is still processing
      const data = query.state.data;
      if (data?.some(p => p.processingStatus === "pending" || p.processingStatus === "processing")) {
        return 5000; // Poll every 5 seconds
      }
      return false;
    },
  });
}

export function usePaper(id: number) {
  return useQuery({
    queryKey: ["/api/papers", id],
    queryFn: async () => {
      const res = await fetch(`/api/papers/${id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch paper");
      return res.json() as Promise<PaperWithSummary>;
    },
    enabled: !!id,
    refetchInterval: (query) => {
      // Auto-refetch while processing
      const data = query.state.data;
      if (data && (data.processingStatus === "pending" || data.processingStatus === "processing")) {
        return 3000; // Poll every 3 seconds
      }
      return false;
    },
  });
}

export function useCreatePaper() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreatePaperInput) => {
      const res = await fetch("/api/papers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create paper");
      }
      return res.json() as Promise<Paper>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/papers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/usage"] });
    },
  });
}

export function useAnalyzePaper() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/papers/${id}/analyze`, {
        method: "POST",
        credentials: "include",
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to trigger analysis");
      }
      return res.json();
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["/api/papers", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/papers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/usage"] });
    },
  });
}

export function useDeletePaper() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/papers/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to delete paper");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/papers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/usage"] });
    },
  });
}
