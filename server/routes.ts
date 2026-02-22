import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { WebSocketServer, WebSocket } from "ws";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // First setup auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // User Settings
  app.get(api.userSettings.get.path, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const settings = await storage.getUserSettings(req.user.claims.sub);
    if (!settings) {
      // create default settings
      const newSettings = await storage.upsertUserSettings(req.user.claims.sub, { role: 'company', language: 'en' });
      return res.json(newSettings);
    }
    res.json(settings);
  });

  app.put(api.userSettings.update.path, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    try {
      const input = api.userSettings.update.input.parse(req.body);
      const updated = await storage.upsertUserSettings(req.user.claims.sub, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  // Company Profile
  app.get(api.company.get.path, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const profile = await storage.getCompanyProfile(req.user.claims.sub);
    if (!profile) return res.status(404).json({ message: "Profile not found" });
    res.json(profile);
  });

  app.put(api.company.update.path, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    try {
      const input = api.company.update.input.parse(req.body);
      const updated = await storage.upsertCompanyProfile(req.user.claims.sub, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  // Driver Profile
  app.get(api.driver.get.path, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const profile = await storage.getDriverProfile(req.user.claims.sub);
    if (!profile) return res.status(404).json({ message: "Profile not found" });
    res.json(profile);
  });

  app.put(api.driver.update.path, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    try {
      const input = api.driver.update.input.parse(req.body);
      const updated = await storage.upsertDriverProfile(req.user.claims.sub, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.get(api.driver.nearby.path, async (req, res) => {
    const drivers = await storage.getNearbyDrivers();
    res.json(drivers);
  });

  // Loads
  app.get(api.loads.list.path, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const loadsList = await storage.getLoads({}, req.user.claims.sub);
    res.json(loadsList);
  });

  app.get(api.loads.get.path, async (req, res) => {
    const load = await storage.getLoad(Number(req.params.id));
    if (!load) return res.status(404).json({ message: "Load not found" });
    res.json(load);
  });

  app.post(api.loads.create.path, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    try {
      const bodySchema = api.loads.create.input.extend({
        companyId: z.coerce.number(),
        price: z.coerce.number(),
        weight: z.string()
      });
      const input = bodySchema.parse(req.body);
      const load = await storage.createLoad(input);
      res.status(201).json(load);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.patch(api.loads.update.path, async (req, res) => {
    try {
      const input = api.loads.update.input.parse(req.body);
      const load = await storage.updateLoad(Number(req.params.id), input);
      res.json(load);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.get(api.wallet.get.path, async (req: any, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Unauthorized" });
    const profile = await storage.getDriverProfile(req.user.claims.sub);
    if (!profile) return res.status(404).json({ message: "Driver not found" });
    const wallet = await storage.getWallet(profile.id);
    if (!wallet) return res.status(404).json({ message: "Wallet not found" });
    res.json(wallet);
  });

  // Websocket setup for tracking
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  wss.on('connection', (ws) => {
    ws.on('message', (message) => {
      // broadcast to others
      wss.clients.forEach(client => {
        if (client !== ws && client.readyState === WebSocket.OPEN) {
          client.send(message);
        }
      });
    });
  });

  // Seed Data Call
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const loadsList = await storage.getLoads();
  if (loadsList.length === 0) {
    // Insert mock data for drivers
    await storage.upsertDriverProfile("mock-driver-1", {
      license: "MH123456",
      truckType: "Tata Ace",
      capacity: "1000",
      verified: true,
      availability: true,
      currentLat: 28.6139,
      currentLng: 77.2090
    });
    
    await storage.upsertCompanyProfile("mock-company-1", {
      companyName: "Reliance Logistics",
      gst: "22AAAAA0000A1Z5",
      address: "Mumbai, India"
    });

    await storage.createLoad({
      companyId: 1,
      pickupAddress: "Delhi",
      dropAddress: "Mumbai",
      pickupLat: 28.6139,
      pickupLng: 77.2090,
      dropLat: 19.0760,
      dropLng: 72.8777,
      weight: "1000",
      material: "Electronics",
      price: 5000,
      status: "pending"
    });
  }
}
