import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Users, 
  Globe,
  Newspaper,
  BarChart3,
  Settings,
  Database,
  ChevronDown,
  ChevronRight
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAdminAuth } from "../../hooks/useAdminAuth";

type SidebarItemProps = {
  title: string;
  href: string;
  icon: React.ReactNode;
  isActive?: boolean;
  isExpanded?: boolean;
  onClick?: () => void;
  children?: React.ReactNode;
};

function SidebarItem({ 
  title, 
  href, 
  icon, 
  isActive, 
  isExpanded,
  onClick,
  children
}: SidebarItemProps) {
  return (
    <div>
      <Link href={href}>
        <a 
          onClick={onClick} 
          className={cn(
            "group flex items-center rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground",
            isActive ? "bg-accent text-accent-foreground" : "transparent"
          )}
        >
          {icon}
          <span className="ml-3 flex-1">{title}</span>
          {children && (
            isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />
          )}
        </a>
      </Link>
      {isExpanded && children}
    </div>
  );
}

export default function Sidebar() {
  const [location] = useLocation();
  const { user } = useAdminAuth();
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({});

  const toggleMenu = (menu: string) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menu]: !prev[menu]
    }));
  };

  // Yönetici rolüne göre menüyü göster/gizle
  const hasPermission = (requiredRole?: string) => {
    if (!requiredRole) return true;
    if (!user || !user.adminRole) return false;
    
    // Süper admin her şeyi görebilir
    if (user.adminRole === 'super_admin') return true;
    
    // Rol eşleşmesi kontrol edilir
    return user.adminRole === requiredRole;
  };

  return (
    <div className="fixed left-0 top-14 z-30 -ml-2 hidden h-[calc(100vh-3.5rem)] w-64 overflow-y-auto border-r bg-background p-4 pt-0 md:block">
      <nav className="flex flex-col gap-1 pt-2">
        <div className="py-2">
          <h3 className="mb-2 px-4 text-xs font-semibold uppercase text-muted-foreground">
            Genel
          </h3>
          <div className="space-y-1">
            <SidebarItem
              title="Dashboard"
              href="/admin"
              icon={<LayoutDashboard className="h-4 w-4" />}
              isActive={location === "/admin" || location === "/admin/dashboard"}
            />
            
            {hasPermission('super_admin') && (
              <SidebarItem
                title="Kullanıcılar"
                href="/admin/users"
                icon={<Users className="h-4 w-4" />}
                isActive={location.startsWith("/admin/users")}
              />
            )}
            
            <SidebarItem
              title="Ülkeler"
              href="/admin/countries"
              icon={<Globe className="h-4 w-4" />}
              isActive={location.startsWith("/admin/countries")}
            />
            
            <SidebarItem
              title="İşlemler"
              href="/admin/transactions"
              icon={<BarChart3 className="h-4 w-4" />}
              isActive={location.startsWith("/admin/transactions")}
            />
            
            <SidebarItem
              title="Haberler"
              href="/admin/news"
              icon={<Newspaper className="h-4 w-4" />}
              isActive={location.startsWith("/admin/news")}
            />
            
            {hasPermission('super_admin') && (
              <SidebarItem
                title="Ayarlar"
                href="/admin/settings"
                icon={<Settings className="h-4 w-4" />}
                isActive={location.startsWith("/admin/settings")}
              />
            )}
            
            {hasPermission('super_admin') && (
              <SidebarItem
                title="Veritabanı"
                href="/admin/database"
                icon={<Database className="h-4 w-4" />}
                isActive={location.startsWith("/admin/database")}
              />
            )}
          </div>
        </div>
      </nav>
    </div>
  );
}