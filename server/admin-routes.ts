import { Express } from "express";
import { isAdmin, hasRole } from "./admin-auth";
import { storage } from "./storage";

export function registerAdminRoutes(app: Express) {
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
  
  // Dashboard özet istatistikler
  app.get("/api/admin/dashboard/stats", isAdmin, async (req, res) => {
    try {
      const totalUsers = await storage.getUserCount();
      const totalTransactions = await storage.getTransactionCount();
      const totalVolume = await storage.getTotalTransactionVolume();
      
      res.json({
        totalUsers,
        totalTransactions,
        totalVolume,
        countryCount: 193, // Bu değer sabit, 193 UN ülkesi
      });
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  });
}