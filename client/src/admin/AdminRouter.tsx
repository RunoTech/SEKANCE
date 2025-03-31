import React from "react";
import { Route, Switch, Redirect, useLocation } from "wouter";
import { useAdminAuth, AdminAuthProvider } from "./hooks/useAdminAuth";
import { Loader2 } from "lucide-react";

// Import components when they exist
const AdminLayout = React.lazy(() => import("./components/layout/AdminLayout"));
const AdminLoginPage = React.lazy(() => import("./pages/AdminLoginPage"));
const AdminDashboardPage = React.lazy(() => import("./pages/AdminDashboardPage"));

// Protected route component for admin pages
function AdminProtectedRoute({ component: Component, ...rest }: { component: React.ComponentType, path: string }) {
  const { adminUser, isLoading } = useAdminAuth();
  const [location] = useLocation();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!adminUser) {
    return <Redirect to="/admin/login" />;
  }
  
  return (
    <Route {...rest}>
      <AdminLayout>
        <Component />
      </AdminLayout>
    </Route>
  );
}

// Login route that redirects to dashboard if already authenticated
function AdminLoginRoute() {
  const { adminUser, isLoading } = useAdminAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  if (adminUser) {
    return <Redirect to="/admin" />;
  }
  
  return <AdminLoginPage />;
}

// Main admin router component
export default function AdminRouter() {
  return (
    <AdminAuthProvider>
      <React.Suspense fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }>
        <Switch>
          <Route path="/admin/login">
            <AdminLoginRoute />
          </Route>
          
          <AdminProtectedRoute path="/admin" component={AdminDashboardPage} />
          
          {/* Redirect to dashboard if no route matches */}
          <Route>
            <Redirect to="/admin" />
          </Route>
        </Switch>
      </React.Suspense>
    </AdminAuthProvider>
  );
}