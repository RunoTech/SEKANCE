import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, Users, Globe, Newspaper, TrendingUp } from "lucide-react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { getQueryFn } from "../../lib/queryClient";

// Transaction type
type Transaction = {
  id: number;
  type: string;
  countryCode: string;
  timestamp: string | Date;
  userId: number;
  shares: string;
  price: string;
  leverage: number | null;
  total: string;
  username?: string;
};

export default function AdminDashboardPage() {
  // Fetch dashboard stats
  const { 
    data: stats,
    isLoading: isLoadingStats,
    error: statsError 
  } = useQuery({
    queryKey: ["/api/admin/dashboard/stats"],
    queryFn: getQueryFn(),
  });

  // Fetch recent transactions
  const { 
    data: transactions,
    isLoading: isLoadingTransactions,
    error: transactionsError 
  } = useQuery({
    queryKey: ["/api/admin/dashboard/recent-transactions"],
    queryFn: getQueryFn(),
  });

  // Check if there's any error
  const hasError = statsError || transactionsError;

  // Card components for dashboard stats
  const StatCard = ({ 
    title, 
    value, 
    icon, 
    isLoading 
  }: { 
    title: string; 
    value: string | number; 
    icon: React.ReactNode;
    isLoading: boolean;
  }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-10 flex items-center">
            <Loader2 className="h-4 w-4 animate-spin" />
          </div>
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Platformun genel performansına genel bakış
        </p>
      </div>

      {hasError && (
        <div className="bg-destructive/15 p-4 rounded-md">
          <p className="text-destructive font-medium">
            Veri yükleme hatası! Lütfen daha sonra tekrar deneyin.
          </p>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Toplam Kullanıcı"
          value={stats?.userCount || 0}
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
          isLoading={isLoadingStats}
        />
        <StatCard
          title="Listelenen Ülkeler"
          value={stats?.countryCount || 0}
          icon={<Globe className="h-4 w-4 text-muted-foreground" />}
          isLoading={isLoadingStats}
        />
        <StatCard
          title="İşlem Hacmi"
          value={`$${parseFloat(stats?.transactionVolume || "0").toFixed(2)}`}
          icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />}
          isLoading={isLoadingStats}
        />
        <StatCard
          title="Haber İçeriği"
          value={stats?.newsCount || 0}
          icon={<Newspaper className="h-4 w-4 text-muted-foreground" />}
          isLoading={isLoadingStats}
        />
      </div>

      <Tabs defaultValue="transactions">
        <TabsList>
          <TabsTrigger value="transactions">Son İşlemler</TabsTrigger>
        </TabsList>
        <TabsContent value="transactions" className="p-0 pt-4">
          <Card>
            <CardHeader>
              <CardTitle>Son İşlemler</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingTransactions ? (
                <div className="flex items-center justify-center h-48">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>İşlem ID</TableHead>
                        <TableHead>Tür</TableHead>
                        <TableHead>Ülke</TableHead>
                        <TableHead>Pay</TableHead>
                        <TableHead>Fiyat</TableHead>
                        <TableHead>Toplam</TableHead>
                        <TableHead>Tarih</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transactions && transactions.slice(0, 10).map((transaction: Transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell>#{transaction.id}</TableCell>
                          <TableCell className={
                            transaction.type === "buy" 
                              ? "text-green-600 font-medium" 
                              : "text-red-600 font-medium"
                          }>
                            {transaction.type === "buy" ? "Alış" : "Satış"}
                          </TableCell>
                          <TableCell>{transaction.countryCode}</TableCell>
                          <TableCell>{transaction.shares}</TableCell>
                          <TableCell>${transaction.price}</TableCell>
                          <TableCell>${transaction.total}</TableCell>
                          <TableCell>
                            {transaction.timestamp instanceof Date 
                              ? format(transaction.timestamp, "dd MMM yyyy, HH:mm", { locale: tr }) 
                              : format(new Date(transaction.timestamp), "dd MMM yyyy, HH:mm", { locale: tr })
                            }
                          </TableCell>
                        </TableRow>
                      ))}
                      {!transactions || transactions.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center h-24">
                            Henüz işlem bulunmuyor
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}