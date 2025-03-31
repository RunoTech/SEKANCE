import { createContext, ReactNode, useContext } from "react";
import {
  useQuery,
  useMutation,
  UseMutationResult,
} from "@tanstack/react-query";
import { User } from "@shared/schema";
import { getQueryFn, apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Admin user type (extended from User)
export interface AdminUser extends User {
  isAdmin: boolean;
  adminRole: string;
}

// Login credentials type
type AdminLoginCredentials = {
  username: string;
  password: string;
};

// Context type
type AdminAuthContextType = {
  adminUser: AdminUser | null;
  isLoading: boolean;
  error: Error | null;
  loginMutation: UseMutationResult<AdminUser, Error, AdminLoginCredentials>;
  logoutMutation: UseMutationResult<void, Error, void>;
};

// Create the context
export const AdminAuthContext = createContext<AdminAuthContextType | null>(null);

// Provider component
export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  
  // Query to fetch current admin user
  const {
    data: adminUser,
    error,
    isLoading,
  } = useQuery<AdminUser | null>({
    queryKey: ["/api/admin/user"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });
  
  // Login mutation
  const loginMutation = useMutation({
    mutationFn: async (credentials: AdminLoginCredentials) => {
      const res = await apiRequest("POST", "/api/admin/login", credentials);
      return await res.json();
    },
    onSuccess: (adminUser: AdminUser) => {
      queryClient.setQueryData(["/api/admin/user"], adminUser);
      toast({
        title: "Login successful",
        description: `Welcome back, ${adminUser.username}!`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Login failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/admin/logout");
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/admin/user"], null);
      toast({
        title: "Logged out",
        description: "You have been successfully logged out.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Logout failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
  
  // Provide the context value
  return (
    <AdminAuthContext.Provider
      value={{
        adminUser: adminUser || null,
        isLoading,
        error,
        loginMutation,
        logoutMutation,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

// Hook to use the admin auth context
export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
}