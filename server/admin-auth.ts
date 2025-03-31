import { NextFunction, Request, Response } from "express";
import { Express } from "express";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { z } from "zod";

const scryptAsync = promisify(scrypt);

// Admin kullanıcıları için kimlik doğrulama middleware
export function isAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated() || !req.user || !req.user.isAdmin) {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

// Belirli bir role sahip admin kullanıcıları için middleware
export function hasRole(role: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.isAuthenticated() || !req.user || !req.user.isAdmin || req.user.adminRole !== role) {
      return res.status(403).json({ message: `${role} role required` });
    }
    next();
  };
}

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export function setupAdminAuth(app: Express) {
  // Admin giriş endpoint'i
  app.post("/api/admin/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" });
      }
      
      // Kullanıcıyı veritabanında ara
      const user = await storage.getUserByUsername(username);
      
      // Kullanıcı bulunamadı veya admin değil
      if (!user || !(await comparePasswords(password, user.password)) || !user.isAdmin) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // Kullanıcıyı oturuma kaydet
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ message: "Error during login", error: err.message });
        }
        
        // Admin bilgilerini döndür (şifre hariç)
        const { password, ...userInfo } = user;
        return res.status(200).json(userInfo);
      });
    } catch (error) {
      console.error("Admin login error:", error);
      return res.status(500).json({ message: "Server error", error: error.message });
    }
  });
  
  // Admin çıkış endpoint'i
  app.post("/api/admin/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Error during logout", error: err.message });
      }
      return res.status(200).json({ message: "Logged out successfully" });
    });
  });
  
  // Mevcut admin kullanıcısının bilgilerini getir
  app.get("/api/admin/me", isAdmin, (req, res) => {
    // Şifreyi çıkar
    const { password, ...userInfo } = req.user;
    res.json(userInfo);
  });
  
  // Admin rolünü güncelle
  app.put("/api/admin/role/:id", hasRole("SuperAdmin"), async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const { role, isAdmin = true } = req.body;
      
      if (!userId || !role) {
        return res.status(400).json({ message: "User ID and role required" });
      }
      
      const user = await storage.updateUserAdminRole(userId, isAdmin, role);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Şifreyi çıkar
      const { password, ...userInfo } = user;
      return res.json(userInfo);
    } catch (error) {
      console.error("Update admin role error:", error);
      return res.status(500).json({ message: "Server error", error: String(error) });
    }
  });
  
  // Yeni admin kullanıcısı oluştur
  app.post("/api/admin/users", hasRole("SuperAdmin"), async (req, res) => {
    try {
      const { username, email, password, fullName, adminRole } = req.body;
      
      // Kullanıcı adı kontrolü
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      // Şifreyi hash'le
      const hashedPassword = await hashPassword(password);
      
      // Kullanıcıyı oluştur
      const userData = {
        username,
        email,
        password: hashedPassword,
        fullName,
        isAdmin: true,
        adminRole: adminRole || "Editor"
      };
      
      // Kullanıcıyı kaydet
      const user = await storage.createUser(userData);
      
      // Şifreyi çıkar
      const { password: _, ...userInfo } = user;
      return res.status(201).json(userInfo);
    } catch (error) {
      console.error("Create admin user error:", error);
      return res.status(500).json({ message: "Server error", error: error.message });
    }
  });
}