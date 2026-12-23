import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth as useClerkAuth, useClerk } from "@clerk/react";
import type { User } from "@shared/models/auth";

async function fetchUser(): Promise<User | null> {
  const response = await fetch("/api/auth/user", {
    credentials: "include",
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`${response.status}: ${response.statusText}`);
  }

  return response.json();
}

async function logout(): Promise<void> {
  window.location.href = "/api/logout";
}

function useLegacyAuth() {
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: ["/api/auth/user"],
    queryFn: fetchUser,
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.setQueryData(["/api/auth/user"], null);
    },
  });

  return {
    user,
    isLoading,
    error: null as Error | null,
    login: () => { window.location.href = "/api/login"; },
    signup: () => { window.location.href = "/api/login"; },
    isAuthenticated: !!user,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
  };
}

function usePaperLensClerkAuth() {
  const { isLoaded, isSignedIn, userId } = useClerkAuth();
  const clerk = useClerk();
  const queryClient = useQueryClient();
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["paperlens-auth-user", userId],
    queryFn: fetchUser,
    enabled: isLoaded && !!isSignedIn && !!userId,
    retry: false,
    staleTime: 60_000,
  });
  const { mutate: logout, isPending: isLoggingOut } = useMutation({
    mutationFn: async () => {
      await queryClient.cancelQueries();
      queryClient.clear();
      await clerk.signOut({ redirectUrl: "/" });
      window.location.assign("/");
    },
  });
  return {
    user: isSignedIn ? user : null,
    isLoading: !isLoaded || (!!isSignedIn && isLoading),
    error: isSignedIn ? error : null,
    isAuthenticated: !!isSignedIn && !!user,
    login: () => clerk.openSignIn({ fallbackRedirectUrl: "/" }),
    signup: () => clerk.openSignUp({ fallbackRedirectUrl: "/" }),
    logout, isLoggingOut,
  };
}

// Build-time selection preserves the legacy Replit deployment.
export const useAuth = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
  ? usePaperLensClerkAuth : useLegacyAuth;
