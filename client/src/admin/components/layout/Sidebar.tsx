import React from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  BarChart3Icon,
  GlobeIcon,
  HomeIcon,
  NewspaperIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react";

const navigationItems = [
  {
    name: "Dashboard",
    href: "/admin",
    icon: HomeIcon,
  },
  {
    name: "Countries",
    href: "/admin/countries",
    icon: GlobeIcon,
  },
  {
    name: "News",
    href: "/admin/news",
    icon: NewspaperIcon,
  },
  {
    name: "Users",
    href: "/admin/users",
    icon: UsersIcon,
  },
  {
    name: "Analytics",
    href: "/admin/analytics",
    icon: BarChart3Icon,
  },
  {
    name: "Settings",
    href: "/admin/settings",
    icon: SettingsIcon,
  },
];

export default function Sidebar() {
  const [location] = useLocation();
  
  return (
    <aside className="hidden md:flex flex-col w-64 bg-card border-r overflow-y-auto">
      <div className="p-6">
        <h2 className="text-2xl font-bold text-primary tracking-tight">
          Sekance Admin
        </h2>
      </div>
      
      <nav className="flex-1 px-4 py-4 space-y-1">
        {navigationItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <a
                className={cn(
                  "flex items-center px-4 py-2.5 text-sm font-medium rounded-md",
                  "transition-colors duration-200",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className={cn("mr-3 h-5 w-5")} />
                {item.name}
              </a>
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} Sekance
        </p>
      </div>
    </aside>
  );
}