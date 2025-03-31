import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { setupAdminAuth } from "./admin-auth";
import { registerAdminRoutes } from "./admin-routes";
import { countries, featuredCountries, newsFeed } from "@shared/countries";
import { scheduleNewsFeedUpdates } from "./rss-feed";
import { 
  insertKycSchema, 
  insertTransactionSchema, 
  insertUserHoldingsSchema,
  insertAffiliateCommissionSchema,
  insertBonusClaimSchema,
  insertUserSchema,
  insertSiteSettingsSchema,
  insertFooterLinksSchema,
  insertSocialLinksSchema
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth setup - kullanıcılar için oturum ve kimlik doğrulama
  setupAuth(app);
  
  // Admin auth setup - admin kullanıcıları için kimlik doğrulama
  setupAdminAuth(app);
  
  // Admin rotalarını kaydet
  registerAdminRoutes(app);
  
  // Admin kullanıcısını oluşturmak için basit endpoint
  app.post("/create-admin", async (req, res) => {
    try {
      // Eğer daha önce admin oluşturulduysa engelle
      const existingAdmin = await storage.getUserByUsername("admin");
      if (existingAdmin) {
        return res.status(400).json({ message: "Admin user already exists" });
      }
      
      // Yeni admin kullanıcısı oluştur
      const adminUser = await storage.createUser({
        username: "admin",
        password: "admin123", // Gerçek bir uygulamada daha güvenli olmalı
        email: "admin@sekance.com",
        fullName: "Sekance Admin",
        isAdmin: true,
        adminRole: "SuperAdmin",
        isKycVerified: true,
        walletBalance: "1000.00",
        referralCode: "ADMIN"
      });
      
      res.status(201).json({ 
        message: "Admin user created successfully", 
        username: "admin", 
        password: "admin123" 
      });
    } catch (error) {
      console.error("Error creating admin user:", error);
      res.status(500).json({ message: "Error creating admin user" });
    }
  });
  
  // Setup API routes for site settings
  app.get("/api/site-settings", async (req, res) => {
    const settings = await storage.getSiteSettingsByCategory("general");
    res.json(settings);
  });
  
  app.get("/api/site-settings/:key", async (req, res) => {
    const setting = await storage.getSiteSetting(req.params.key);
    if (!setting) return res.status(404).send("Setting not found");
    res.json(setting);
  });
  
  app.post("/api/site-settings", async (req, res) => {
    try {
      const validatedData = insertSiteSettingsSchema.parse(req.body);
      const setting = await storage.createSiteSetting(validatedData);
      res.status(201).json(setting);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Error creating site setting" });
    }
  });
  
  app.put("/api/site-settings/:key", async (req, res) => {
    const setting = await storage.updateSiteSetting(req.params.key, req.body.value);
    if (!setting) return res.status(404).send("Setting not found");
    res.json(setting);
  });
  
  // Footer Links API
  app.get("/api/footer-links", async (req, res) => {
    const links = await storage.getFooterLinks();
    res.json(links);
  });
  
  app.get("/api/footer-links/category/:category", async (req, res) => {
    const links = await storage.getFooterLinksByCategory(req.params.category);
    res.json(links);
  });
  
  app.post("/api/footer-links", async (req, res) => {
    try {
      const validatedData = insertFooterLinksSchema.parse(req.body);
      const link = await storage.createFooterLink(validatedData);
      res.status(201).json(link);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Error creating footer link" });
    }
  });
  
  app.put("/api/footer-links/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const link = await storage.updateFooterLink(id, req.body);
    if (!link) return res.status(404).send("Footer link not found");
    res.json(link);
  });
  
  app.delete("/api/footer-links/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const success = await storage.deleteFooterLink(id);
    if (!success) return res.status(404).send("Footer link not found");
    res.sendStatus(204);
  });
  
  // Social Links API
  app.get("/api/social-links", async (req, res) => {
    const links = await storage.getSocialLinks();
    res.json(links);
  });
  
  app.post("/api/social-links", async (req, res) => {
    try {
      const validatedData = insertSocialLinksSchema.parse(req.body);
      const link = await storage.createSocialLink(validatedData);
      res.status(201).json(link);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Error creating social link" });
    }
  });
  
  app.put("/api/social-links/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const link = await storage.updateSocialLink(id, req.body);
    if (!link) return res.status(404).send("Social link not found");
    res.json(link);
  });
  
  app.delete("/api/social-links/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const success = await storage.deleteSocialLink(id);
    if (!success) return res.status(404).send("Social link not found");
    res.sendStatus(204);
  });
  // Removed duplicated auth code since we already set it up at the beginning of the function

  // FOR DEVELOPMENT ONLY: Admin creator endpoint
  app.get("/api/dev/make-admin/:username", async (req, res) => {
    try {
      const username = req.params.username;
      if (!username) {
        return res.status(400).json({ message: "Username is required" });
      }
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const updated = await storage.updateUserAdminRole(user.id, true, "SuperAdmin");
      if (!updated) {
        return res.status(500).json({ message: "Failed to update user role" });
      }
      
      return res.status(200).json({ message: `${username} is now an admin with SuperAdmin role` });
    } catch (error) {
      console.error("Error making admin:", error);
      return res.status(500).json({ message: "Server error", error: String(error) });
    }
  });
  
  // FOR DEVELOPMENT ONLY: Admin creator endpoint with direct creation
  app.get("/api/dev/create-admin", async (req, res) => {
    try {
      // Check if admin already exists
      const existingAdmin = await storage.getUserByUsername("adminuser");
      if (existingAdmin) {
        // Update the existing user to be admin if not already
        if (!existingAdmin.isAdmin) {
          await storage.updateUserAdminRole(existingAdmin.id, true, "SuperAdmin");
          console.log(`Existing user ${existingAdmin.username} updated to be admin`);
        }
        
        return res.status(200).json({ 
          message: "Admin user already exists and has admin privileges", 
          username: "adminuser", 
          password: "Admin123!",
          adminUrl: "/admin"
        });
      }
      
      // Create a new admin user using proper ESM imports
      const hashedPassword = await (async (password) => {
        const crypto = await import('crypto');
        const util = await import('util');
        const salt = crypto.randomBytes(16).toString("hex");
        const buf = await util.promisify(crypto.scrypt)(password, salt, 64);
        return `${buf.toString("hex")}.${salt}`;
      })("Admin123!");
      
      const adminData = {
        username: "adminuser",
        email: "admin@sekance.com",
        password: hashedPassword,
        fullName: "Admin User",
        isAdmin: true,
        adminRole: "SuperAdmin"
      };
      
      const adminUser = await storage.createUser(adminData);
      console.log(`New admin user created: ${adminUser.username}`);
      
      return res.status(201).json({ 
        message: "Admin user created successfully", 
        username: "adminuser", 
        password: "Admin123!",
        adminUrl: "/admin"
      });
    } catch (error) {
      console.error("Error creating admin:", error);
      return res.status(500).json({ message: "Server error", error: String(error) });
    }
  });
  
  // Create admin and directly render response
  app.get("/create-admin", async (req, res) => {
    try {
      // Check if admin already exists
      const existingAdmin = await storage.getUserByUsername("adminuser");
      let message = '';
      
      if (existingAdmin) {
        // Update the existing user to be admin if not already
        if (!existingAdmin.isAdmin) {
          await storage.updateUserAdminRole(existingAdmin.id, true, "SuperAdmin");
          message = `Existing user adminuser is now an admin with SuperAdmin role`;
        } else {
          message = `User adminuser is already an admin`;
        }
      } else {
        // Create a new admin user using proper ESM imports
        const hashedPassword = await (async (password) => {
          const crypto = await import('crypto');
          const util = await import('util');
          const salt = crypto.randomBytes(16).toString("hex");
          const buf = await util.promisify(crypto.scrypt)(password, salt, 64);
          return `${buf.toString("hex")}.${salt}`;
        })("Admin123!");
        
        const adminData = {
          username: "adminuser",
          email: "admin@sekance.com",
          password: hashedPassword,
          fullName: "Admin User",
          isAdmin: true,
          adminRole: "SuperAdmin"
        };
        
        const adminUser = await storage.createUser(adminData);
        message = `New admin user created: ${adminUser.username}`;
      }
      
      // Return a simple HTML page with instructions
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Admin Created</title>
          <style>
            body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; line-height: 1.6; }
            h1 { color: #333; }
            .success { color: #4caf50; font-weight: bold; }
            .info { background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0; }
            .button { 
              display: inline-block; 
              background: #4caf50; 
              color: white; 
              padding: 10px 20px; 
              text-decoration: none; 
              border-radius: 5px;
              margin-top: 15px;
            }
          </style>
        </head>
        <body>
          <h1>Admin User Created</h1>
          <p class="success">${message}</p>
          <div class="info">
            <p><strong>Username:</strong> adminuser</p>
            <p><strong>Password:</strong> Admin123!</p>
            <p><strong>Role:</strong> SuperAdmin</p>
          </div>
          <p>You can now login to the admin panel using these credentials.</p>
          <a href="/admin" class="button">Go to Admin Panel</a>
        </body>
        </html>
      `);
    } catch (error) {
      console.error("Error creating admin:", error);
      res.status(500).send(`Error creating admin: ${error.message}`);
    }
  });
  
  // Initialize country data
  await initializeCountryData();
  
  // Start BBC news feed updates
  scheduleNewsFeedUpdates();
  
  // Price history API endpoint
  app.get("/api/price-history/:countryCode", async (req, res) => {
    try {
      const { countryCode } = req.params;
      const timeframe = req.query.timeframe as string || "1m";
      
      if (!countryCode) {
        return res.status(400).json({ message: "Country code is required" });
      }
      
      // Önce OHLCV verilerini getir
      let ohlcvData = await storage.getOhlcvDataForCountry(countryCode, timeframe, 100);
      
      // OHLCV verileri varsa, TradingView formatına dönüştür
      if (ohlcvData && ohlcvData.length > 0) {
        const priceHistory = ohlcvData.map(data => ({
          time: Math.floor(new Date(data.timestamp).getTime() / 1000),
          open: parseFloat(data.open),
          high: parseFloat(data.high),
          low: parseFloat(data.low),
          close: parseFloat(data.close),
          volume: data.volume
        }));
        
        return res.status(200).json(priceHistory);
      } else {
        // OHLCV verileri yoksa, geçici verileri kullan
        const { generatePriceHistoryForCountry } = await import('./news-analyzer');
        const { getPriceHistoryForCountry, savePriceHistoryForCountry } = await import('./news-analyzer-utils');
        
        // Fiyat geçmişi ver
        let priceHistory = getPriceHistoryForCountry(countryCode);
        
        // Eğer fiyat geçmişi yoksa, oluştur ve kaydet
        if (!priceHistory || priceHistory.length === 0) {
          priceHistory = generatePriceHistoryForCountry(countryCode);
          await savePriceHistoryForCountry(countryCode, priceHistory);
        }
        
        return res.status(200).json(priceHistory);
      }
    } catch (error) {
      console.error("Error fetching price history:", error);
      return res.status(500).json({ message: "Error fetching price history" });
    }
  });

  // KYC submission route
  app.post("/api/kyc", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const validatedData = insertKycSchema.parse({
        ...req.body,
        userId: req.user.id
      });

      const kycInfo = await storage.submitKyc(validatedData);
      return res.status(201).json(kycInfo);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      next(error);
    }
  });

  // Get KYC status
  app.get("/api/kyc", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const kycInfo = await storage.getKycByUserId(req.user.id);
      if (!kycInfo) {
        return res.status(404).json({ message: "KYC information not found" });
      }
      return res.status(200).json(kycInfo);
    } catch (error) {
      next(error);
    }
  });

  // Get all countries
  app.get("/api/countries", async (req, res) => {
    try {
      const countries = await storage.getAllCountries();
      return res.status(200).json(countries);
    } catch (error) {
      return res.status(500).json({ message: "Error fetching countries" });
    }
  });

  // Get countries for pre-sale
  app.get("/api/presale", async (req, res) => {
    try {
      const presaleCountries = await storage.getPresaleCountries();
      return res.status(200).json(presaleCountries);
    } catch (error) {
      return res.status(500).json({ message: "Error fetching pre-sale countries" });
    }
  });

  // Get featured countries
  app.get("/api/countries/featured", async (req, res) => {
    try {
      const featuredCountries = await storage.getFeaturedCountries();
      return res.status(200).json(featuredCountries);
    } catch (error) {
      return res.status(500).json({ message: "Error fetching featured countries" });
    }
  });

  // Get country by code
  app.get("/api/countries/:code", async (req, res) => {
    try {
      const country = await storage.getCountryByCode(req.params.code);
      
      if (!country) {
        return res.status(404).json({ message: "Country not found" });
      }
      
      return res.status(200).json(country);
    } catch (error) {
      return res.status(500).json({ message: "Error fetching country" });
    }
  });

  // Buy shares in a country
  app.post("/api/trade/buy", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { countryCode, shares, price, leverage = 1 } = req.body;
      
      // Validate trade data
      const validatedData = insertTransactionSchema.parse({
        userId: req.user.id,
        countryCode,
        type: "buy",
        shares: shares,
        price: price,
        leverage: leverage,
        total: parseFloat(shares) * parseFloat(price)
      });

      // Check if user has enough balance
      if (req.user.walletBalance < validatedData.total) {
        return res.status(400).json({ message: "Insufficient funds" });
      }

      // Execute the transaction
      const transaction = await storage.executeTrade(validatedData);
      
      // Update user's holdings
      const holdingData = insertUserHoldingsSchema.parse({
        userId: req.user.id,
        countryCode,
        shares: shares,
        averageBuyPrice: price
      });
      
      await storage.updateUserHoldings(holdingData);
      
      return res.status(201).json(transaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      next(error);
    }
  });

  // Sell shares in a country
  app.post("/api/trade/sell", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const { countryCode, shares, price, leverage = 1 } = req.body;
      
      // Validate trade data
      const validatedData = insertTransactionSchema.parse({
        userId: req.user.id,
        countryCode,
        type: "sell",
        shares: shares,
        price: price,
        leverage: leverage,
        total: parseFloat(shares) * parseFloat(price)
      });

      // Check if user has enough shares
      const userHolding = await storage.getUserHolding(req.user.id, countryCode);
      if (!userHolding || parseFloat(userHolding.shares) < parseFloat(shares)) {
        return res.status(400).json({ message: "Insufficient shares" });
      }

      // Execute the transaction
      const transaction = await storage.executeTrade(validatedData);
      
      // Update user's holdings
      await storage.updateUserHoldingsAfterSell(req.user.id, countryCode, parseFloat(shares));
      
      return res.status(201).json(transaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      next(error);
    }
  });

  // Get user's holdings
  app.get("/api/holdings", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const holdings = await storage.getUserHoldings(req.user.id);
      return res.status(200).json(holdings);
    } catch (error) {
      next(error);
    }
  });

  // Get user's transactions
  app.get("/api/transactions", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const transactions = await storage.getUserTransactions(req.user.id);
      return res.status(200).json(transactions);
    } catch (error) {
      next(error);
    }
  });

  // Get news feed
  app.get("/api/news", async (req, res) => {
    try {
      const news = await storage.getLatestNews();
      return res.status(200).json(news);
    } catch (error) {
      return res.status(500).json({ message: "Error fetching news" });
    }
  });
  
  // OHLCV data endpoint
  app.post("/api/ohlcv", async (req, res) => {
    try {
      const { countryCode, open, high, low, close, volume, timeframe = "1m" } = req.body;
      
      if (!countryCode || !open || !high || !low || !close || volume === undefined) {
        return res.status(400).json({ message: "Missing required OHLCV data fields" });
      }
      
      const ohlcvData = {
        countryCode,
        open: open.toString(),
        high: high.toString(),
        low: low.toString(),
        close: close.toString(),
        volume: Number(volume),
        timeframe,
        timestamp: new Date()
      };
      
      const result = await storage.addOhlcvData(ohlcvData);
      return res.status(201).json(result);
    } catch (error) {
      console.error("Error adding OHLCV data:", error);
      return res.status(500).json({ message: "Error adding OHLCV data" });
    }
  });
  
  // Get latest OHLCV data for a country
  app.get("/api/ohlcv/latest/:countryCode", async (req, res) => {
    try {
      const { countryCode } = req.params;
      const timeframe = req.query.timeframe as string || "1m";
      
      if (!countryCode) {
        return res.status(400).json({ message: "Country code is required" });
      }
      
      const latestData = await storage.getLatestOhlcvDataForCountry(countryCode, timeframe);
      
      if (!latestData) {
        return res.status(404).json({ message: "No OHLCV data found for this country" });
      }
      
      return res.status(200).json(latestData);
    } catch (error) {
      console.error("Error fetching latest OHLCV data:", error);
      return res.status(500).json({ message: "Error fetching latest OHLCV data" });
    }
  });
  
  // Affiliate system routes
  
  // Register with a referral code
  app.post("/api/register-with-referral", async (req, res, next) => {
    try {
      const { username, email, password, fullName, referralCode } = req.body;
      
      // Check if the referral code is valid
      const referrer = await storage.getUserByReferralCode(referralCode);
      if (!referrer) {
        return res.status(400).json({ message: "Invalid referral code" });
      }
      
      // Create the new user with referrer info
      const userData = {
        username,
        email,
        password,
        fullName,
        referredBy: referrer.id
      };
      
      const validatedData = insertUserSchema.parse(userData);
      const user = await storage.createUser(validatedData);
      
      // Generate an affiliate commission (5% of initial balance)
      const commissionAmount = (parseFloat(user.walletBalance) * 0.05).toString();
      const commissionData = insertAffiliateCommissionSchema.parse({
        referrerId: referrer.id,
        referredUserId: user.id,
        amount: commissionAmount
      });
      
      await storage.createAffiliateCommission(commissionData);
      
      // Log in the user automatically
      req.login(user, (err) => {
        if (err) return next(err);
        return res.status(201).json(user);
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      next(error);
    }
  });
  
  // Get user's referral info
  app.get("/api/referrals", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }
    
    try {
      const referrals = await storage.getUserReferrals(req.user.id);
      const commissions = await storage.getUserAffiliateCommissions(req.user.id);
      
      // Calculate total earned
      const totalEarned = commissions.reduce((sum, commission) => {
        return sum + parseFloat(commission.amount);
      }, 0);
      
      return res.status(200).json({
        referrals,
        commissions,
        referralCode: req.user.referralCode,
        totalEarned: totalEarned.toString()
      });
    } catch (error) {
      next(error);
    }
  });
  
  // Bonus system routes
  
  // Check if user can claim bonus
  app.get("/api/bonus/can-claim", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }
    
    try {
      const canClaim = await storage.canClaimBonus(req.user.id);
      return res.status(200).json({ canClaim });
    } catch (error) {
      next(error);
    }
  });
  
  // Claim bonus
  app.post("/api/bonus/claim", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }
    
    try {
      // Check if user can claim a bonus
      const canClaim = await storage.canClaimBonus(req.user.id);
      if (!canClaim) {
        return res.status(400).json({ message: "You can claim a bonus only once every 24 hours" });
      }
      
      // Get a random country for the bonus
      const countries = await storage.getAllCountries();
      const randomCountry = countries[Math.floor(Math.random() * countries.length)];
      
      // Create the bonus claim with 1 share of the random country
      const bonusData = insertBonusClaimSchema.parse({
        userId: req.user.id,
        countryCode: randomCountry.countryCode,
        shares: "1"
      });
      
      const bonus = await storage.claimBonus(bonusData);
      
      return res.status(201).json({
        ...bonus,
        countryName: randomCountry.countryName
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      next(error);
    }
  });
  
  // Get user's bonus claims history
  app.get("/api/bonus/history", async (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Authentication required" });
    }
    
    try {
      const bonusClaims = await storage.getUserBonusClaims(req.user.id);
      
      // Add country names to the bonus claims
      const claimsWithCountryNames = await Promise.all(
        bonusClaims.map(async claim => {
          const country = await storage.getCountryByCode(claim.countryCode);
          return {
            ...claim,
            countryName: country ? country.countryName : "Unknown"
          };
        })
      );
      
      return res.status(200).json(claimsWithCountryNames);
    } catch (error) {
      next(error);
    }
  });

  // WebSocket server'ı oluştur
  const httpServer = createServer(app);
  
  // Admin API yollarını kaydettikten sonra HTTP sunucusunu döndür
  return httpServer;
}

// Initialize country data
async function initializeCountryData() {
  try {
    // Mevcut ülkeleri al
    const existingCountries = await storage.getAllCountries();
    
    // Tüm ülkeleri 1 dolar sabit fiyata ayarla
    if (existingCountries.length > 0) {
      // Mevcut ülkeleri güncelle, her ülkenin fiyatını 1 dolara ayarla ve pre-sale'i kaldır
      for (const country of existingCountries) {
        await storage.updateCountry(country.countryCode, {
          currentPrice: "1.00",  // Fiyatı 1 dolara ayarla
          previousPrice: "1.00", // Önceki fiyatı da 1 dolar olarak ayarla
          isPreSale: false,     // Pre-sale'i kaldır
          preSaleProgress: "100" // Pre-sale tamamlandı olarak işaretle
        });
      }
      console.log(`All ${existingCountries.length} countries reset to $1.00 fixed price and pre-sale disabled.`);
    } else {
      // Hiç ülke yoksa, ülkeleri yeni fiyatlarla ekle
      for (const country of countries) {
        await storage.addCountry({
          countryCode: country.code,
          countryName: country.name,
          totalShares: 10000000,
          availableShares: 10000000,
          currentPrice: "1.00",  // Fiyatı 1 dolara ayarla
          previousPrice: "1.00", // Önceki fiyatı da 1 dolar olarak ayarla
          isPreSale: false,     // Pre-sale'i kaldır
          preSaleProgress: "100" // Pre-sale tamamlandı olarak işaretle
        });
      }
      console.log(`Initialized ${countries.length} countries with $1.00 fixed price and pre-sale disabled.`);
    }

    // Initialize news feed if empty
    const existingNews = await storage.getLatestNews();
    
    if (existingNews.length === 0) {
      for (const news of newsFeed) {
        await storage.addNewsItem({
          countryCode: news.code,
          title: news.headline,
          content: news.headline,
          source: "Sekance News"
        });
      }
    }
  } catch (error) {
    console.error("Error initializing country data:", error);
  }
}
