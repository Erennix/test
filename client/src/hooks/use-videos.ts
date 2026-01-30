import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type Video } from "@shared/schema";

export function useVideos() {
  return useQuery({
    queryKey: [api.videos.list.path],
    queryFn: async () => {
      const res = await fetch(api.videos.list.path);
      if (!res.ok) throw new Error("Failed to fetch videos");
      return api.videos.list.responses[200].parse(await res.json());
    },
  });
}

export function useUploadVideo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      // Note: We use FormData directly, so we don't set Content-Type to json
      const res = await fetch(api.videos.create.path, {
        method: api.videos.create.method,
        body: formData,
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
           const err = api.videos.create.responses[400].parse(await res.json());
           throw new Error(err.message || "Validation failed");
        }
        if (res.status === 401) throw new Error("Unauthorized");
        throw new Error("Failed to upload video");
      }
      
      return api.videos.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.videos.list.path] }),
  });
}

export function useDeleteVideo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const url = buildUrl(api.videos.delete.path, { id });
      const res = await fetch(url, {
        method: api.videos.delete.method,
        credentials: "include",
      });
      
      if (!res.ok) {
         if (res.status === 404) throw new Error("Video not found");
         if (res.status === 401) throw new Error("Unauthorized");
         throw new Error("Failed to delete video");
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.videos.list.path] }),
  });
}
