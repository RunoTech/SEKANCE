import { Express, Request } from "express";
import { isAdmin, hasRole } from "./admin-auth";
import { storage } from "./storage";

export function registerAdminRoutes(app: Express) {
  // Admin kullanıcı bilgisi endpoint'i
  app.get("/api/admin/me", isAdmin, (req: Request, res) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    // Sadece admin kullanıcılarına izin ver
    if (!req.user.isAdmin) {
      return res.status(403).json({ message: "Forbidden" });
    }
    
    res.json(req.user);
  });
  
  // Admin panel dashboard verileri endpoint'i
  app.get("/api/admin/dashboard/stats", isAdmin, async (req, res) => {
    try {
      const userCount = await storage.getUserCount();
      const countryCount = (await storage.getAllCountries()).length;
      const transactionCount = await storage.getTransactionCount();
      const transactionVolume = await storage.getTotalTransactionVolume();
      const newsCount = (await storage.getLatestNews()).length;
      
      res.json({
        userCount,
        countryCount,
        transactionCount,
        transactionVolume,
        newsCount
      });
    } catch (error) {
      res.status(500).json({ message: "Server error", error: String(error) });
    }
  });
  
  // Son işlemler endpoint'i 
  app.get("/api/admin/dashboard/recent-transactions", isAdmin, async (req, res) => {
    try {
      const transactions = await storage.getRecentTransactions(10);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: String(error) });
    }
  });
  
  // Admin giriş endpoint'i
  app.post("/api/admin/login", async (req, res) => {
    const { username, password } = req.body;
    
    try {
      // Kullanıcıyı bul
      const user = await storage.getUserByUsername(username);
      
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // Admin yetkisini kontrol et
      if (!user.isAdmin) {
        return res.status(403).json({ message: "Forbidden: Not an admin user" });
      }
      
      // Şifreyi kontrol et
      // Not: Bu, gerçek bir uygulama için güvenli olmayan bir şifre karşılaştırmasıdır.
      // Gerçek uygulamalarda bcrypt gibi güvenli hash algoritmaları kullanılmalıdır.
      if (user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // Session'a admin kullanıcısını kaydet
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ message: "Session error", error: String(err) });
        }
        
        return res.json(user);
      });
    } catch (error) {
      res.status(500).json({ message: "Server error", error: String(error) });
    }
  });
  
  // Admin çıkış endpoint'i
  app.post("/api/admin/logout", isAdmin, (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed", error: String(err) });
      }
      
      res.json({ message: "Logged out successfully" });
    });
  });
  // Ülke bonoları yönetimi
  app.get("/api/admin/countries", isAdmin, async (req, res) => {
    try {
      const countries = await storage.getAllCountries();
      res.json(countries);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  });
  
  app.get("/api/admin/countries/:code", isAdmin, async (req, res) => {
    try {
      const country = await storage.getCountryByCode(req.params.code);
      if (!country) return res.status(404).json({ message: "Country not found" });
      res.json(country);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  });
  
  app.put("/api/admin/countries/:code", hasRole("Admin"), async (req, res) => {
    try {
      const updated = await storage.updateCountry(req.params.code, req.body);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  });
  
  // Haber yönetimi
  app.get("/api/admin/news", isAdmin, async (req, res) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const news = await storage.getNews(page, limit);
      res.json(news);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  });
  
  app.post("/api/admin/news", hasRole("Admin"), async (req, res) => {
    try {
      const news = await storage.createNews(req.body);
      res.status(201).json(news);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  });
  
  app.put("/api/admin/news/:id", hasRole("Admin"), async (req, res) => {
    try {
      const updated = await storage.updateNews(parseInt(req.params.id), req.body);
      if (!updated) return res.status(404).json({ message: "News not found" });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  });
  
  app.delete("/api/admin/news/:id", hasRole("Admin"), async (req, res) => {
    try {
      await storage.deleteNews(parseInt(req.params.id));
      res.sendStatus(204);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  });
  
  // Kullanıcı yönetimi
  app.get("/api/admin/users", isAdmin, async (req, res) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const users = await storage.getUsers(page, limit);
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  });
  
  app.get("/api/admin/users/:id", isAdmin, async (req, res) => {
    try {
      const user = await storage.getUser(parseInt(req.params.id));
      if (!user) return res.status(404).json({ message: "User not found" });
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  });
  
  app.put("/api/admin/users/:id", hasRole("Admin"), async (req, res) => {
    try {
      const updated = await storage.updateUser(parseInt(req.params.id), req.body);
      if (!updated) return res.status(404).json({ message: "User not found" });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  });
  
  // İşlemler, ana sayfada görüntülemek için son işlemler listesi
  app.get("/api/admin/transactions/recent", isAdmin, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const transactions = await storage.getRecentTransactions(limit);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  });
  

}