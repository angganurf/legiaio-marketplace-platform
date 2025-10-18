import { createAuthClient } from "better-auth/react";
import type { User } from "./auth";

export const authClient = createAuthClient({
    baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:3000",
});

export const {
    signIn,
    signUp,
    signOut,
    useSession,
    getSession,
} = authClient;

// Custom hooks for role-based access control
export function useAuth() {
  const { data: session, isPending } = useSession();
  return {
    user: session?.user,
    isLoading: isPending,
    isAuthenticated: !!session?.user,
    role: session?.user?.role,
    isClient: session?.user?.role === 'client',
    isProfessional: session?.user?.role === 'professional',
    isAdmin: session?.user?.role === 'admin',
    isVerified: session?.user?.kycStatus === 'verified',
  };
}

export function useRequireAuth() {
  const auth = useAuth();
  if (!auth.isAuthenticated) {
    throw new Error('Authentication required');
  }
  return auth;
}

export function useRequireRole(role: string | string[]) {
  const auth = useRequireAuth();
  const requiredRoles = Array.isArray(role) ? role : [role];
  
  if (!requiredRoles.includes(auth.role)) {
    throw new Error(`Access denied. Required role: ${requiredRoles.join(' or ')}`);
  }
  
  return auth;
}

export function useRequireKYC() {
  const auth = useRequireAuth();
  
  if (auth.isProfessional && !auth.isVerified) {
    throw new Error('KYC verification required for professionals');
  }
  
  return auth;
}