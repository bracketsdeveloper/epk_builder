import { useQuery } from '@tanstack/react-query';
import type { EPK } from '@shared/schema';

export function useEPK(id: string | undefined) {
  return useQuery({
    queryKey: ['/api/epks', id],
    queryFn: async () => {
      if (!id) {
        throw new Error('EPK ID is required');
      }
      
      const response = await fetch(`/api/epks/${id}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('EPK not found');
        }
        throw new Error(`Failed to fetch EPK: ${response.status}`);
      }
      
      return response.json() as Promise<EPK>;
    },
    enabled: !!id,
    retry: (failureCount, error) => {
      // Don't retry on 404 errors
      if (error.message.includes('404') || error.message.includes('not found')) {
        return false;
      }
      // Retry up to 3 times for other errors
      return failureCount < 3;
    },
    staleTime: 0, // Always fetch fresh data for builder
    gcTime: 1000 * 60 * 10, // 10 minutes
  });
}

export function useEPKBySlug(slug: string | undefined) {
  return useQuery({
    queryKey: ['/api/epks/slug', slug],
    queryFn: async () => {
      if (!slug) {
        throw new Error('EPK slug is required');
      }
      
      const response = await fetch(`/api/epks/slug/${slug}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('EPK not found');
        }
        throw new Error(`Failed to fetch EPK: ${response.status}`);
      }
      
      return response.json() as Promise<EPK>;
    },
    enabled: !!slug,
    retry: (failureCount, error) => {
      // Don't retry on 404 errors
      if (error.message.includes('404') || error.message.includes('not found')) {
        return false;
      }
      // Retry up to 3 times for other errors
      return failureCount < 3;
    },
    staleTime: 0, // Always fetch fresh data for published EPKs
    gcTime: 1000 * 60 * 10, // 10 minutes
  });
}

export function useUserEPKs(userId: string | undefined) {
  return useQuery({
    queryKey: ['/api/epks', { userId }],
    queryFn: async () => {
      if (!userId) {
        throw new Error('User ID is required');
      }
      
      const response = await fetch(`/api/epks?userId=${encodeURIComponent(userId)}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch user EPKs: ${response.status}`);
      }
      
      return response.json() as Promise<EPK[]>;
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 2, // 2 minutes
    gcTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useEPKAnalytics(epkId: string | undefined) {
  return useQuery({
    queryKey: ['/api/epks', epkId, 'analytics'],
    queryFn: async () => {
      if (!epkId) {
        throw new Error('EPK ID is required');
      }
      
      const response = await fetch(`/api/epks/${epkId}/analytics`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch EPK analytics: ${response.status}`);
      }
      
      return response.json() as Promise<{
        totalViews: number;
        uniqueViews: number;
        viewsByDate: Record<string, number>;
        topReferrers: Record<string, number>;
      }>;
    },
    enabled: !!epkId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
  });
}
