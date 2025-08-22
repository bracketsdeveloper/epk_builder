import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest, getQueryFn } from "@/lib/queryClient";
import type { User } from "@shared/schema";

export function useAuth() {
  const queryClient = useQueryClient();
  
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/auth/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchInterval: false,
  });

  const loginMutation = useMutation({
    mutationFn: async ({ phoneNumber, code, name }: { phoneNumber: string; code: string; name?: string }) => {
      const response = await apiRequest("/api/auth/verify-otp", "POST", { phoneNumber, code, name });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
  });

  const sendOTPMutation = useMutation({
    mutationFn: async ({ phoneNumber }: { phoneNumber: string }) => {
      const response = await apiRequest("/api/auth/send-otp", "POST", { phoneNumber });
      return await response.json();
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("/api/auth/logout", "POST", {});
      return await response.json();
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/auth/user"], null);
      queryClient.clear();
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async ({ name }: { name: string }) => {
      const response = await apiRequest("/api/auth/profile", "PUT", { name });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
  });

  const completeOnboardingMutation = useMutation({
    mutationFn: async ({ artistType, performanceType, stageName, epkManagementType }: {
      artistType: string;
      performanceType: "solo" | "group";
      stageName: string;
      epkManagementType: "self" | "both" | "manager";
    }) => {
      const response = await apiRequest("/api/auth/complete-onboarding", "POST", {
        artistType, performanceType, stageName, epkManagementType
      });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
  });

  return {
    user: user as User | null,
    isLoading,
    isAuthenticated: !!user,
    needsOnboarding: !!user && !user.hasCompletedOnboarding,
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    sendOTP: sendOTPMutation.mutateAsync,
    isSendingOTP: sendOTPMutation.isPending,
    logout: logoutMutation.mutateAsync,
    isLoggingOut: logoutMutation.isPending,
    updateProfile: updateProfileMutation.mutateAsync,
    isUpdatingProfile: updateProfileMutation.isPending,
    completeOnboarding: completeOnboardingMutation.mutateAsync,
    isCompletingOnboarding: completeOnboardingMutation.isPending,
  };
}