import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Database,
  Download,
  Upload,
  RefreshCw,
  FileDown,
  FileUp,
  Settings,
  FileText,
  Trash2
} from "lucide-react";

export default function DatabaseManagementPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("admin.database")}</h1>
        <p className="text-muted-foreground">
          PostgreSQL veritabanı yönetim araçları
        </p>
      </div>

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">{t("admin.general")}</TabsTrigger>
          <TabsTrigger value="backup">{t("admin.backupDatabase")}</TabsTrigger>
          <TabsTrigger value="tools">{t("admin.optimizeDatabase")}</TabsTrigger>
        </TabsList>
        
        <TabsContent value="general" className="space-y-4 pt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("admin.general")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button variant="outline" size="lg" className="justify-start">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  {t("admin.refreshData")}
                </Button>
                
                <Button variant="outline" size="lg" className="justify-start">
                  <FileText className="mr-2 h-4 w-4" />
                  {t("admin.viewLogs")}
                </Button>
                
                <Button variant="outline" size="lg" className="justify-start">
                  <Settings className="mr-2 h-4 w-4" />
                  {t("admin.manageIndexes")}
                </Button>
                
                <Button variant="outline" size="lg" className="justify-start">
                  <Trash2 className="mr-2 h-4 w-4" />
                  {t("admin.clearCache")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="backup" className="space-y-4 pt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("admin.backupDatabase")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button variant="outline" size="lg" className="justify-start">
                  <Download className="mr-2 h-4 w-4" />
                  {t("admin.backupDatabase")}
                </Button>
                
                <Button variant="outline" size="lg" className="justify-start">
                  <Upload className="mr-2 h-4 w-4" />
                  {t("admin.restoreDatabase")}
                </Button>
                
                <Button variant="outline" size="lg" className="justify-start">
                  <FileDown className="mr-2 h-4 w-4" />
                  {t("admin.exportData")}
                </Button>
                
                <Button variant="outline" size="lg" className="justify-start">
                  <FileUp className="mr-2 h-4 w-4" />
                  {t("admin.importData")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="tools" className="space-y-4 pt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("admin.optimizeDatabase")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <Button variant="outline" size="lg" className="justify-start">
                  <Database className="mr-2 h-4 w-4" />
                  {t("admin.optimizeDatabase")}
                </Button>
                
                <div className="p-4 bg-muted rounded-md">
                  <h3 className="text-md font-medium mb-2">Veritabanı İstatistikleri</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tablo sayısı:</span>
                      <span className="font-medium">15</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Toplam boyut:</span>
                      <span className="font-medium">128.5 MB</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Aktif bağlantılar:</span>
                      <span className="font-medium">3</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Son yedekleme:</span>
                      <span className="font-medium">Hiç yapılmadı</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}