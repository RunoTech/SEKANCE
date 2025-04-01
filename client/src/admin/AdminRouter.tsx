import { Switch, Route, Redirect } from "wouter";
import { AdminAuthProvider, useAdminAuth } from "./hooks/useAdminAuth";
import { Loader2 } from "lucide-react";

// Components
import AdminLayout from "./components/layout/AdminLayout";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import DatabaseManagementPage from "./pages/DatabaseManagementPage";

// Protected route component
function AdminProtectedRoute({ component: Component, ...rest }: any) {
  const { user, isLoading } = useAdminAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-border" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/admin/login" />;
  }

  return (
    <AdminLayout>
      <Component {...rest} />
    </AdminLayout>
  );
}

// Admin router component
export default function AdminRouter() {
  return (
    <AdminAuthProvider>
      <Switch>
        {/* Public routes */}
        <Route path="/admin/login">
          <AdminLoginPage />
        </Route>
        
        {/* Protected routes */}
        <Route path="/admin">
          <AdminProtectedRoute component={AdminDashboardPage} />
        </Route>
        
        {/* Add more admin routes here */}
        <Route path="/admin/dashboard">
          <AdminProtectedRoute component={AdminDashboardPage} />
        </Route>
        
        <Route path="/admin/database">
          <AdminProtectedRoute component={DatabaseManagementPage} />
        </Route>
        
        {/* Fallback route */}
        <Route>
          <Redirect to="/admin" />
        </Route>
      </Switch>
    </AdminAuthProvider>
  );
}