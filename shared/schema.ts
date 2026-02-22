import { pgTable, text, serial, integer, boolean, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Re-export auth models as required by Replit Auth blueprint
export * from "./models/auth";

export const userSettings = pgTable("user_settings", {
  userId: text("user_id").primaryKey(), // matches users.id from auth
  role: text("role").notNull().default("company"), // 'company', 'driver', 'admin'
  phone: text("phone"),
  language: text("language").notNull().default("hi"), // 'hi' or 'en'
});

export const companyProfiles = pgTable("company_profiles", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  companyName: text("company_name").notNull(),
  gst: text("gst"),
  address: text("address"),
});

export const driverProfiles = pgTable("driver_profiles", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  license: text("license"),
  truckType: text("truck_type"), // 'Tata Ace', 'Pickup 1 Ton', etc.
  capacity: text("capacity"),
  verified: boolean("verified").default(false),
  availability: boolean("availability").default(false),
  currentLat: doublePrecision("current_lat"),
  currentLng: doublePrecision("current_lng"),
  bankDetails: text("bank_details"),
});

export const trucks = pgTable("trucks", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").notNull(), // points to driverProfiles.id
  number: text("number").notNull(),
  type: text("type").notNull(),
  capacity: text("capacity"),
});

export const loads = pgTable("loads", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").notNull(), // points to companyProfiles.id
  pickupAddress: text("pickup_address").notNull(),
  dropAddress: text("drop_address").notNull(),
  pickupLat: doublePrecision("pickup_lat"),
  pickupLng: doublePrecision("pickup_lng"),
  dropLat: doublePrecision("drop_lat"),
  dropLng: doublePrecision("drop_lng"),
  weight: text("weight").notNull(),
  material: text("material"),
  price: integer("price").notNull(),
  status: text("status").notNull().default("pending"), // pending, accepted, in transit, delivered, paid
  driverId: integer("driver_id"), // points to driverProfiles.id
  advancePaid: integer("advance_paid").default(0),
  totalPaid: integer("total_paid").default(0),
  eta: text("eta"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const trackings = pgTable("trackings", {
  id: serial("id").primaryKey(),
  loadId: integer("load_id").notNull(),
  driverId: integer("driver_id").notNull(),
  lat: doublePrecision("lat").notNull(),
  lng: doublePrecision("lng").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const wallets = pgTable("wallets", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").notNull(),
  balance: integer("balance").notNull().default(0),
});

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  loadId: integer("load_id"),
  companyId: integer("company_id"),
  driverId: integer("driver_id"),
  amount: integer("amount").notNull(),
  type: text("type").notNull(), // 'advance', 'full', 'withdrawal'
  status: text("status").notNull().default("completed"),
  paymentId: text("payment_id"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Zod schemas
export const insertUserSettingsSchema = createInsertSchema(userSettings);
export const insertCompanyProfileSchema = createInsertSchema(companyProfiles).omit({ id: true });
export const insertDriverProfileSchema = createInsertSchema(driverProfiles).omit({ id: true });
export const insertTruckSchema = createInsertSchema(trucks).omit({ id: true });
export const insertLoadSchema = createInsertSchema(loads).omit({ id: true, createdAt: true });

// Types
export type UserSettings = typeof userSettings.$inferSelect;
export type InsertUserSettings = z.infer<typeof insertUserSettingsSchema>;

export type CompanyProfile = typeof companyProfiles.$inferSelect;
export type InsertCompanyProfile = z.infer<typeof insertCompanyProfileSchema>;

export type DriverProfile = typeof driverProfiles.$inferSelect;
export type InsertDriverProfile = z.infer<typeof insertDriverProfileSchema>;

export type Truck = typeof trucks.$inferSelect;
export type InsertTruck = z.infer<typeof insertTruckSchema>;

export type Load = typeof loads.$inferSelect;
export type InsertLoad = z.infer<typeof insertLoadSchema>;

export type Tracking = typeof trackings.$inferSelect;
export type Wallet = typeof wallets.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
