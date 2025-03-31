import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getQueryFn } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAdminAuth } from "../hooks/useAdminAuth";
import { BarChart3, DollarSign, Globe, User, Users, MoveUpRight, Newspaper, Clock, RefreshCcw } from "lucide-react";

export default function AdminDashboardPage() {
  const { adminUser } = useAdminAuth();
  
  // Fetch stats for the dashboard
  const { data: stats = {}, isLoading: isLoadingStats } = useQuery({
    queryKey: ["/api/admin/stats"],
    queryFn: getQueryFn(),
  });
  
  // Fetch recent transactions
  const { data: recentTransactions = [], isLoading: isLoadingTransactions } = useQuery({
    queryKey: ["/api/admin/transactions/recent"],
    queryFn: getQueryFn(),
  });
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Last updated: {new Date().toLocaleTimeString()}
          </span>
          <button className="p-2 hover:bg-muted rounded-full">
            <RefreshCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      <p className="text-muted-foreground">
        Welcome back, <span className="font-semibold">{adminUser?.username}</span>! Here's what's happening today.
      </p>
      
      {/* Statistics Cards */}
      <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total Users" 
          value={stats?.userCount || 0}
          icon={Users}
          description="Total registered users"
          delta={5}
          isLoading={isLoadingStats}
        />
        
        <StatCard 
          title="Total Countries" 
          value={stats?.countryCount || 193}
          icon={Globe}
          description="Countries available for trading"
          isLoading={isLoadingStats}
        />
        
        <StatCard 
          title="Transaction Volume" 
          value={stats?.transactionVolume || "$0"}
          icon={DollarSign}
          description="Total volume traded"
          delta={12.5}
          isLoading={isLoadingStats}
        />
        
        <StatCard 
          title="News Articles" 
          value={stats?.newsCount || 0}
          icon={Newspaper}
          description="Total news articles analyzed"
          delta={8}
          isLoading={isLoadingStats}
        />
      </div>
      
      {/* Tabs for different sections */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="transactions">Recent Transactions</TabsTrigger>
          <TabsTrigger value="news">Latest News</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Performance Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80 flex items-center justify-center bg-muted/20 rounded-md">
                  <BarChart3 className="h-10 w-10 text-muted" />
                  <p className="ml-2 text-muted-foreground">Chart will be displayed here</p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {isLoadingTransactions ? (
                    <div className="space-y-2">
                      {Array(5).fill(0).map((_, i) => (
                        <div key={i} className="h-14 bg-muted/20 animate-pulse rounded-md" />
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {(recentTransactions || []).slice(0, 5).map((tx: any, i: number) => (
                        <div key={i} className="flex items-center gap-4 p-2 hover:bg-muted/20 rounded-md">
                          <div className="h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center">
                            {tx.type === 'buy' ? (
                              <MoveUpRight className="h-5 w-5 text-green-500" />
                            ) : (
                              <MoveUpRight className="h-5 w-5 text-red-500 transform rotate-90" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between">
                              <p className="font-medium">{tx.countryCode}</p>
                              <p className={tx.type === 'buy' ? "text-green-500" : "text-red-500"}>
                                {tx.type === 'buy' ? '+' : '-'}{tx.total}
                              </p>
                            </div>
                            <div className="flex justify-between">
                              <p className="text-sm text-muted-foreground">User #{tx.userId}</p>
                              <p className="text-sm text-muted-foreground">
                                {new Date(tx.timestamp).toLocaleTimeString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      {!recentTransactions?.length && (
                        <div className="text-center py-8 text-muted-foreground">
                          No recent transactions found
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                Full transaction list will be implemented here
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="news">
          <Card>
            <CardHeader>
              <CardTitle>Latest News</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                News list and management will be implemented here
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

type StatCardProps = {
  title: string;
  value: number | string;
  icon: React.ElementType;
  description: string;
  delta?: number;
  isLoading?: boolean;
};

function StatCard({ title, value, icon: Icon, description, delta, isLoading }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-8 w-24 bg-muted/20 rounded-md animate-pulse" />
        ) : (
          <>
            <div className="text-2xl font-bold">{value}</div>
            <p className="text-xs text-muted-foreground">{description}</p>
            {delta && (
              <div className={`text-xs mt-1 ${delta > 0 ? 'text-green-500' : 'text-red-500'}`}>
                {delta > 0 ? '+' : ''}{delta}% from last month
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}