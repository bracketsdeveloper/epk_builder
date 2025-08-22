import { 
  type EPK, type InsertEPK, type MediaFile, type InsertMediaFile, 
  type EPKView, type InsertEPKView, type User, type InsertUser,
  type OTPVerification, type InsertOTP,
  users, epks, mediaFiles, epkViews, otpVerifications
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, gte } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByPhone(phoneNumber: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  
  // OTP operations
  createOTP(otp: InsertOTP): Promise<OTPVerification>;
  getValidOTP(phoneNumber: string, code: string): Promise<OTPVerification | undefined>;
  markOTPAsUsed(id: string): Promise<void>;
  
  // EPK operations
  // EPK operations
  getEPK(id: string): Promise<EPK | undefined>;
  getEPKBySlug(slug: string): Promise<EPK | undefined>;
  getUserEPKs(userId: string): Promise<EPK[]>;
  createEPK(epk: InsertEPK): Promise<EPK>;
  updateEPK(id: string, updates: Partial<InsertEPK>): Promise<EPK | undefined>;
  deleteEPK(id: string): Promise<boolean>;
  publishEPK(id: string): Promise<EPK | undefined>;
  
  // Media operations
  getMediaFile(id: string): Promise<MediaFile | undefined>;
  getEPKMediaFiles(epkId: string): Promise<MediaFile[]>;
  createMediaFile(mediaFile: InsertMediaFile): Promise<MediaFile>;
  deleteMediaFile(id: string): Promise<boolean>;
  
  // Analytics
  recordEPKView(view: InsertEPKView): Promise<EPKView>;
  getEPKViews(epkId: string): Promise<EPKView[]>;
  getEPKAnalytics(epkId: string): Promise<{
    totalViews: number;
    uniqueViews: number;
    viewsByDate: Record<string, number>;
    topReferrers: Record<string, number>;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByPhone(phoneNumber: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.phoneNumber, phoneNumber));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  // OTP operations
  async createOTP(insertOTP: InsertOTP): Promise<OTPVerification> {
    const [otp] = await db.insert(otpVerifications).values(insertOTP).returning();
    return otp;
  }

  async getValidOTP(phoneNumber: string, code: string): Promise<OTPVerification | undefined> {
    const [otp] = await db
      .select()
      .from(otpVerifications)
      .where(
        and(
          eq(otpVerifications.phoneNumber, phoneNumber),
          eq(otpVerifications.code, code),
          eq(otpVerifications.isUsed, false),
          gte(otpVerifications.expiresAt, new Date())
        )
      );
    return otp || undefined;
  }

  async markOTPAsUsed(id: string): Promise<void> {
    await db
      .update(otpVerifications)
      .set({ isUsed: true })
      .where(eq(otpVerifications.id, id));
  }

  // EPK operations
  async getEPK(id: string): Promise<EPK | undefined> {
    const [epk] = await db.select().from(epks).where(eq(epks.id, id));
    return epk || undefined;
  }

  async getEPKBySlug(slug: string): Promise<EPK | undefined> {
    const [epk] = await db.select().from(epks).where(eq(epks.slug, slug));
    return epk || undefined;
  }

  async getUserEPKs(userId: string): Promise<EPK[]> {
    return await db.select().from(epks).where(eq(epks.userId, userId)).orderBy(desc(epks.updatedAt));
  }

  async createEPK(insertEPK: InsertEPK): Promise<EPK> {
    const [epk] = await db.insert(epks).values({
      ...insertEPK,
      theme: insertEPK.theme as any,
      sections: insertEPK.sections as any
    }).returning();
    return epk;
  }

  async updateEPK(id: string, updates: Partial<InsertEPK>): Promise<EPK | undefined> {
    const [epk] = await db
      .update(epks)
      .set({ 
        ...updates, 
        updatedAt: new Date(),
        ...(updates.theme && { theme: updates.theme as any }),
        ...(updates.sections && { sections: updates.sections as any })
      })
      .where(eq(epks.id, id))
      .returning();
    return epk || undefined;
  }

  async deleteEPK(id: string): Promise<boolean> {
    const result = await db.delete(epks).where(eq(epks.id, id));
    return (result.rowCount || 0) > 0;
  }

  async publishEPK(id: string): Promise<EPK | undefined> {
    const [epk] = await db
      .update(epks)
      .set({ 
        isPublished: true, 
        publishedAt: new Date(),
        updatedAt: new Date() 
      })
      .where(eq(epks.id, id))
      .returning();
    return epk || undefined;
  }

  // Media operations
  async getMediaFile(id: string): Promise<MediaFile | undefined> {
    const [file] = await db.select().from(mediaFiles).where(eq(mediaFiles.id, id));
    return file || undefined;
  }

  async getEPKMediaFiles(epkId: string): Promise<MediaFile[]> {
    return await db.select().from(mediaFiles).where(eq(mediaFiles.epkId, epkId));
  }

  async createMediaFile(insertMediaFile: InsertMediaFile): Promise<MediaFile> {
    const [file] = await db.insert(mediaFiles).values(insertMediaFile).returning();
    return file;
  }

  async deleteMediaFile(id: string): Promise<boolean> {
    const result = await db.delete(mediaFiles).where(eq(mediaFiles.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Analytics operations
  async recordEPKView(insertView: InsertEPKView): Promise<EPKView> {
    const [view] = await db.insert(epkViews).values(insertView).returning();
    return view;
  }

  async getEPKViews(epkId: string): Promise<EPKView[]> {
    return await db.select().from(epkViews).where(eq(epkViews.epkId, epkId));
  }

  async getEPKAnalytics(epkId: string): Promise<{
    totalViews: number;
    uniqueViews: number;
    viewsByDate: Record<string, number>;
    topReferrers: Record<string, number>;
  }> {
    const views = await this.getEPKViews(epkId);
    
    const uniqueIPs = new Set(views.map(v => v.viewerIP).filter(Boolean));
    
    const viewsByDate: Record<string, number> = {};
    const topReferrers: Record<string, number> = {};
    
    views.forEach(view => {
      const date = view.viewedAt?.toISOString().split('T')[0] || 'unknown';
      viewsByDate[date] = (viewsByDate[date] || 0) + 1;
      
      const referrer = view.referrer || 'Direct';
      topReferrers[referrer] = (topReferrers[referrer] || 0) + 1;
    });

    return {
      totalViews: views.length,
      uniqueViews: uniqueIPs.size,
      viewsByDate,
      topReferrers,
    };
  }
}

export const storage = new DatabaseStorage();
