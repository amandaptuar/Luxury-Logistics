import { db } from "./db";
import {
  userSettings, companyProfiles, driverProfiles, trucks, loads, trackings, wallets, transactions,
  type UserSettings, type InsertUserSettings,
  type CompanyProfile, type InsertCompanyProfile,
  type DriverProfile, type InsertDriverProfile,
  type Truck, type InsertTruck,
  type Load, type InsertLoad,
  type Tracking, type Wallet, type Transaction
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  // User Settings
  getUserSettings(userId: string): Promise<UserSettings | undefined>;
  upsertUserSettings(userId: string, settings: Partial<InsertUserSettings>): Promise<UserSettings>;

  // Company Profile
  getCompanyProfile(userId: string): Promise<CompanyProfile | undefined>;
  upsertCompanyProfile(userId: string, profile: Partial<InsertCompanyProfile>): Promise<CompanyProfile>;

  // Driver Profile
  getDriverProfile(userId: string): Promise<DriverProfile | undefined>;
  upsertDriverProfile(userId: string, profile: Partial<InsertDriverProfile>): Promise<DriverProfile>;
  getNearbyDrivers(lat?: number, lng?: number): Promise<DriverProfile[]>;

  // Loads
  getLoads(filters?: { role?: string, status?: string }, userId?: string): Promise<Load[]>;
  getLoad(id: number): Promise<Load | undefined>;
  createLoad(load: InsertLoad): Promise<Load>;
  updateLoad(id: number, updates: Partial<InsertLoad>): Promise<Load>;

  // Wallets
  getWallet(driverId: number): Promise<Wallet | undefined>;
  getTransactions(driverId: number): Promise<Transaction[]>;
  createTransaction(txn: any): Promise<Transaction>;
}

export class DatabaseStorage implements IStorage {
  async getUserSettings(userId: string): Promise<UserSettings | undefined> {
    const [settings] = await db.select().from(userSettings).where(eq(userSettings.userId, userId));
    return settings;
  }

  async upsertUserSettings(userId: string, settings: Partial<InsertUserSettings>): Promise<UserSettings> {
    const [existing] = await db.select().from(userSettings).where(eq(userSettings.userId, userId));
    if (existing) {
      const [updated] = await db.update(userSettings).set(settings).where(eq(userSettings.userId, userId)).returning();
      return updated;
    } else {
      const [inserted] = await db.insert(userSettings).values({ userId, role: settings.role || 'company', language: settings.language || 'en', phone: settings.phone }).returning();
      return inserted;
    }
  }

  async getCompanyProfile(userId: string): Promise<CompanyProfile | undefined> {
    const [profile] = await db.select().from(companyProfiles).where(eq(companyProfiles.userId, userId));
    return profile;
  }

  async upsertCompanyProfile(userId: string, profile: Partial<InsertCompanyProfile>): Promise<CompanyProfile> {
    const [existing] = await db.select().from(companyProfiles).where(eq(companyProfiles.userId, userId));
    if (existing) {
      const [updated] = await db.update(companyProfiles).set(profile).where(eq(companyProfiles.userId, userId)).returning();
      return updated;
    } else {
      const [inserted] = await db.insert(companyProfiles).values({ userId, companyName: profile.companyName || 'New Company', ...profile }).returning();
      return inserted;
    }
  }

  async getDriverProfile(userId: string): Promise<DriverProfile | undefined> {
    const [profile] = await db.select().from(driverProfiles).where(eq(driverProfiles.userId, userId));
    return profile;
  }

  async upsertDriverProfile(userId: string, profile: Partial<InsertDriverProfile>): Promise<DriverProfile> {
    const [existing] = await db.select().from(driverProfiles).where(eq(driverProfiles.userId, userId));
    if (existing) {
      const [updated] = await db.update(driverProfiles).set(profile).where(eq(driverProfiles.userId, userId)).returning();
      return updated;
    } else {
      const [inserted] = await db.insert(driverProfiles).values({ userId, ...profile }).returning();
      return inserted;
    }
  }

  async getNearbyDrivers(lat?: number, lng?: number): Promise<DriverProfile[]> {
    // Mock nearby drivers logic
    return await db.select().from(driverProfiles).where(eq(driverProfiles.availability, true));
  }

  async getLoads(filters?: { role?: string, status?: string }, userId?: string): Promise<Load[]> {
    let query = db.select().from(loads);
    return await query;
  }

  async getLoad(id: number): Promise<Load | undefined> {
    const [load] = await db.select().from(loads).where(eq(loads.id, id));
    return load;
  }

  async createLoad(load: InsertLoad): Promise<Load> {
    const [inserted] = await db.insert(loads).values(load).returning();
    return inserted;
  }

  async updateLoad(id: number, updates: Partial<InsertLoad>): Promise<Load> {
    const [updated] = await db.update(loads).set(updates).where(eq(loads.id, id)).returning();
    return updated;
  }

  async getWallet(driverId: number): Promise<Wallet | undefined> {
    const [wallet] = await db.select().from(wallets).where(eq(wallets.driverId, driverId));
    return wallet;
  }

  async getTransactions(driverId: number): Promise<Transaction[]> {
    return await db.select().from(transactions).where(eq(transactions.driverId, driverId));
  }

  async createTransaction(txn: any): Promise<Transaction> {
    const [inserted] = await db.insert(transactions).values(txn).returning();
    return inserted;
  }
}

export const storage = new DatabaseStorage();
