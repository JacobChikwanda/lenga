import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// API client functions
async function fetchProjects() {
  const res = await fetch("/api/projects");
  const data = await res.json();
  if (!data.success) throw new Error(data.error);
  return data.projects || [];
}

async function fetchProject(id: string) {
  const res = await fetch(`/api/projects/${id}`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error);
  return data.project;
}

async function createProject(name: string) {
  const res = await fetch("/api/projects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error);
  return { success: true, project: data.project };
}

async function updateProject(id: string, data: any) {
  const res = await fetch(`/api/projects/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!result.success) throw new Error(result.error);
  return { success: true, project: result.project };
}

async function deleteProject(id: string) {
  const res = await fetch(`/api/projects/${id}`, {
    method: "DELETE",
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error);
  return { success: true };
}

async function deleteProjects(ids: string[]) {
  // Delete projects sequentially to avoid overwhelming the server
  const results = await Promise.all(
    ids.map(async (id) => {
      try {
        await deleteProject(id);
        return { id, success: true };
      } catch (error) {
        return { id, success: false, error: String(error) };
      }
    })
  );
  const failed = results.filter((r) => !r.success);
  if (failed.length > 0) {
    throw new Error(`Failed to delete ${failed.length} project(s)`);
  }
  return { success: true, deletedCount: ids.length };
}

async function duplicateProject(id: string) {
  const res = await fetch(`/api/projects/${id}/duplicate`, {
    method: "POST",
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error);
  return { success: true, project: data.project };
}

export function useProjects() {
  return useQuery({
    queryKey: ["projects"],
    queryFn: fetchProjects,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: ["project", id],
    queryFn: () => fetchProject(id),
    enabled: !!id,
    refetchOnMount: true,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createProject,
    onSuccess: (result) => {
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: ["projects"] });
        toast.success("Project created! ✨");
      } else {
        toast.error("Oops! The magic fizzled. Try again? 🪄");
      }
    },
    onError: () => {
      toast.error("Oops! The magic fizzled. Try again? 🪄");
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data, silent }: { id: string; data: any; silent?: boolean }) => {
      // #region agent log
      fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useProjects.ts:117',message:'mutationFn called',data:{projectId:id,silent,dataKeys:Object.keys(data)},timestamp:Date.now(),sessionId:'debug-session',runId:'run3',hypothesisId:'D'})}).catch(()=>{});
      // #endregion
      return updateProject(id, data).then((result) => ({ ...result, silent }));
    },
    onSuccess: async (result, variables) => {
      // #region agent log
      fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useProjects.ts:119',message:'useUpdateProject onSuccess entry',data:{projectId:variables.id,silent:result.silent},timestamp:Date.now(),sessionId:'debug-session',runId:'run3',hypothesisId:'D'})}).catch(()=>{});
      // #endregion
      if (result.success) {
        // For silent saves (incremental auto-saves), do NOTHING - don't invalidate or refetch
        // This prevents any React Query updates that could trigger re-renders and cause loops
        // The data will be fresh on next manual access or user-initiated action
        if (result.silent) {
          // #region agent log
          fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useProjects.ts:125',message:'silent save - no invalidation, no refetch',data:{projectId:variables.id},timestamp:Date.now(),sessionId:'debug-session',runId:'run3',hypothesisId:'D'})}).catch(()=>{});
          // #endregion
          // Do nothing - data is saved, but we don't update React Query cache to prevent loops
        } else {
          // For non-silent saves (user-initiated), do full refetch
          await Promise.all([
            queryClient.invalidateQueries({ queryKey: ["projects"] }),
            queryClient.invalidateQueries({ queryKey: ["project", variables.id] }),
          ]);
          // #region agent log
          fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useProjects.ts:133',message:'non-silent save - refetchQueries called',data:{projectId:variables.id},timestamp:Date.now(),sessionId:'debug-session',runId:'run3',hypothesisId:'D'})}).catch(()=>{});
          // #endregion
          await queryClient.refetchQueries({ queryKey: ["projects"] });
          await queryClient.refetchQueries({ queryKey: ["project", variables.id] });
          // #region agent log
          fetch('http://127.0.0.1:7247/ingest/d0540eac-451d-4b35-bb10-1541ea819354',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'useProjects.ts:137',message:'refetchQueries completed',data:{projectId:variables.id},timestamp:Date.now(),sessionId:'debug-session',runId:'run3',hypothesisId:'D'})}).catch(()=>{});
          // #endregion
          toast.success("Magic Captured! 📸 Your project is safe.");
        }
      } else {
        toast.error("Oops! The magic fizzled. Try again? 🪄");
      }
    },
    onError: () => {
      toast.error("Oops! The magic fizzled. Try again? 🪄");
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteProject,
    onSuccess: (result) => {
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: ["projects"] });
        toast.success("Deleted! 🧹 Cleaning up the studio.");
      } else {
        toast.error("Oops! The magic fizzled. Try again? 🪄");
      }
    },
    onError: () => {
      toast.error("Oops! The magic fizzled. Try again? 🪄");
    },
  });
}

export function useDuplicateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: duplicateProject,
    onSuccess: (result) => {
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: ["projects"] });
        toast.success("Magic Captured! 📸 Your project is safe.");
      } else {
        toast.error("Oops! The magic fizzled. Try again? 🪄");
      }
    },
    onError: () => {
      toast.error("Oops! The magic fizzled. Try again? 🪄");
    },
  });
}

export function useBulkDeleteProjects() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteProjects,
    onSuccess: (result) => {
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: ["projects"] });
        toast.success(`Deleted ${result.deletedCount} project${result.deletedCount !== 1 ? "s" : ""}! 🧹`);
      } else {
        toast.error("Oops! The magic fizzled. Try again? 🪄");
      }
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to delete projects");
    },
  });
}
