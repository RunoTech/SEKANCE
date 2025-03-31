import { createContext, ReactNode, useContext } from "react";
import {
  useQuery,
  useMutation,
  UseMutationResult,
} from "@tanstack/react-query";
import { getQueryFn, apiRequest, queryClient } from "../../lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

// Admin kullanıcı türü
interface AdminUser {
  id: number;
  username: string;
  email: string;
  isAdmin: boolean;
  adminRole: string | null;
}

// Giriş bilgileri türü
interface AdminLoginCredentials {
  username: string;
  password: string;
}

// Context türü
type AdminAuthContextType = {
  user: AdminUser | null;
  isLoading: boolean;
  error: Error | null;
  loginMutation: UseMutationResult<AdminUser, Error, AdminLoginCredentials>;
  logoutMutation: UseMutationResult<void, Error, void>;
};

// Context oluştur
export const AdminAuthContext = createContext<AdminAuthContextType | null>(null);

// Provider bileşeni
export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Admin kullanıcı bilgilerini al
  const {
    data: user,
    error,
    isLoading,
  } = useQuery<AdminUser | null, Error>({
    queryKey: ["/api/admin/me"],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  // Giriş mutasyonu
  const loginMutation = useMutation({
    mutationFn: async (credentials: AdminLoginCredentials) => {
      const res = await apiRequest("POST", "/api/admin/login", credentials);
      if (!res.ok) {
        throw new Error("Giriş bilgileri hatalı");
      }
      return await res.json();
    },
    onSuccess: (user: AdminUser) => {
      queryClient.setQueryData(["/api/admin/me"], user);
      toast({
        title: "Giriş başarılı",
        description: "Yönetim paneline hoş geldiniz",
      });
      setLocation("/admin");
    },
    onError: (error: Error) => {
      toast({
        title: "Giriş başarısız",
        description: error.message || "Kullanıcı adı veya şifre hatalı",
        variant: "destructive",
      });
    },
  });

  // Çıkış mutasyonu
  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/admin/logout");
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/admin/me"], null);
      toast({
        title: "Çıkış yapıldı",
        description: "Başarıyla çıkış yaptınız",
      });
      setLocation("/admin/login");
    },
    onError: (error: Error) => {
      toast({
        title: "Çıkış yapılamadı",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <AdminAuthContext.Provider
      value={{
        user: user || null,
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

// Hook
export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
}