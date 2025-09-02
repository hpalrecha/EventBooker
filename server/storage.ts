import { registrations, settings, events, coupons, type Registration, type InsertRegistration, type Settings, type InsertSettings, type Event, type InsertEvent, type Coupon, type InsertCoupon } from "@shared/schema";
import { db } from "./db";
import { eq, desc, or, ilike, sql, and } from "drizzle-orm";

export interface IStorage {
  createRegistration(registration: InsertRegistration): Promise<Registration>;
  getRegistration(id: string): Promise<Registration | undefined>;
  getRegistrationByQrToken(token: string): Promise<Registration | undefined>;
  getRegistrationByEmailAndPhone(email: string, phone: string): Promise<Registration | undefined>;
  updateRegistrationPayment(id: string, updates: {
    paymentStatus?: string;
    paymentGateway?: string;
    paymentRef?: string;
    paymentOrderId?: string;
    paymentAmount?: number;
    ticketCode?: string;
    qrToken?: string;
    paidAt?: Date;
    couponCode?: string | null;
    discountAmount?: number;
    paymentSignature?: string;
  }): Promise<void>;
  checkInRegistration(token: string): Promise<Registration | undefined>;
  getAllRegistrations(filters?: {
    paymentStatus?: string;
    checkedIn?: boolean;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<Registration[]>;
  getRegistrationCount(filters?: {
    paymentStatus?: string;
    checkedIn?: boolean;
    search?: string;
  }): Promise<number>;
  getBookingStatus(): Promise<boolean>;
  updateBookingStatus(enabled: boolean): Promise<void>;
  getPricingSettings(): Promise<{
    earlyBirdEnabled: boolean;
    earlyBirdPrice: number;
    regularPrice: number;
    couponsEnabled: boolean;
  }>;
  updatePricingSettings(pricing: {
    earlyBirdEnabled?: boolean;
    earlyBirdPrice?: number;
    regularPrice?: number;
    couponsEnabled?: boolean;
  }): Promise<void>;
  getRegistrationStats(): Promise<{
    totalRegistrations: number;
    paidRegistrations: number;
    checkedIn: number;
    revenue: number;
  }>;
  getActiveEvents(): Promise<Event[]>;
  getAllEvents(): Promise<Event[]>;
  createEvent(event: Pick<InsertEvent, 'title' | 'description'>): Promise<Event>;
  updateEvent(id: number, updates: Partial<Pick<Event, 'title' | 'description' | 'isActive'>>): Promise<Event>;
  deleteEvent(id: number): Promise<void>;
  
  // Coupon management
  getCouponByCode(code: string): Promise<Coupon | undefined>;
  validateCoupon(code: string): Promise<{ valid: boolean; coupon?: Coupon; error?: string }>;
  applyCoupon(couponCode: string): Promise<void>;
  createCoupon(coupon: InsertCoupon): Promise<Coupon>;
  getAllCoupons(): Promise<Coupon[]>;
  updateCoupon(id: string, updates: Partial<Coupon>): Promise<Coupon>;
  deleteCoupon(id: string): Promise<void>;
  getCouponsEnabled(): Promise<boolean>;
  updateCouponsEnabled(enabled: boolean): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async createRegistration(insertRegistration: InsertRegistration): Promise<Registration> {
    const [registration] = await db
      .insert(registrations)
      .values(insertRegistration)
      .returning();
    return registration;
  }

  async getRegistration(id: string): Promise<Registration | undefined> {
    const [registration] = await db
      .select()
      .from(registrations)
      .where(eq(registrations.id, id));
    return registration || undefined;
  }

  async getRegistrationByQrToken(token: string): Promise<Registration | undefined> {
    const [registration] = await db
      .select()
      .from(registrations)
      .where(eq(registrations.qrToken, token));
    return registration || undefined;
  }

  async getRegistrationByEmailAndPhone(email: string, phone: string): Promise<Registration | undefined> {
    const [registration] = await db
      .select()
      .from(registrations)
      .where(or(
        eq(registrations.email, email),
        eq(registrations.whatsapp, phone)
      ));
    return registration || undefined;
  }

  async updateRegistrationPayment(id: string, updates: {
    paymentStatus?: string;
    paymentGateway?: string;
    paymentRef?: string;
    paymentOrderId?: string;
    paymentAmount?: number;
    ticketCode?: string;
    qrToken?: string;
    paidAt?: Date;
    couponCode?: string | null;
    discountAmount?: number;
    paymentSignature?: string;
  }): Promise<void> {
    await db
      .update(registrations)
      .set(updates)
      .where(eq(registrations.id, id));
  }

  async checkInRegistration(token: string): Promise<Registration | undefined> {
    // First check if registration exists and if already checked in
    const [existingRegistration] = await db
      .select()
      .from(registrations)
      .where(eq(registrations.qrToken, token));

    if (!existingRegistration) {
      return undefined; // Registration not found
    }

    if (existingRegistration.checkedInAt) {
      // Already checked in, throw error to prevent duplicate
      throw new Error(`${existingRegistration.fullName} has already been checked in`);
    }

    // Perform check-in
    const [registration] = await db
      .update(registrations)
      .set({ checkedInAt: new Date() })
      .where(eq(registrations.qrToken, token))
      .returning();
    return registration || undefined;
  }

  async allocateAccommodation(registrationId: string, details: string): Promise<Registration | undefined> {
    const [registration] = await db
      .update(registrations)
      .set({ 
        accommodationAllocated: true,
        accommodationDetails: details,
        accommodationAllocationDate: new Date()
      })
      .where(eq(registrations.id, registrationId))
      .returning();
    return registration || undefined;
  }

  async getAllRegistrations(filters?: {
    paymentStatus?: string;
    checkedIn?: boolean;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<Registration[]> {
    let whereConditions: any[] = [];
    
    if (filters?.paymentStatus) {
      whereConditions.push(eq(registrations.paymentStatus, filters.paymentStatus));
    }
    
    if (filters?.checkedIn !== undefined) {
      if (filters.checkedIn) {
        whereConditions.push(sql`${registrations.checkedInAt} IS NOT NULL`);
      } else {
        whereConditions.push(sql`${registrations.checkedInAt} IS NULL`);
      }
    }
    
    if (filters?.search) {
      const searchTerm = `%${filters.search}%`;
      whereConditions.push(or(
        ilike(registrations.fullName, searchTerm),
        ilike(registrations.email, searchTerm),
        ilike(registrations.whatsapp, searchTerm)
      ));
    }

    let query = db.select().from(registrations);
    
    if (whereConditions.length > 0) {
      if (whereConditions.length === 1) {
        query = query.where(whereConditions[0]);
      } else {
        query = query.where(and(...whereConditions));
      }
    }

    query = query.orderBy(desc(registrations.createdAt));
    
    // Add pagination if specified
    if (filters?.limit) {
      query = query.limit(filters.limit);
    }
    if (filters?.offset) {
      query = query.offset(filters.offset);
    }

    const results = await query;
    return results;
  }

  async getRegistrationStats(): Promise<{
    totalRegistrations: number;
    paidRegistrations: number;
    checkedIn: number;
    revenue: number;
  }> {
    const [totalResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(registrations);

    const [paidResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(registrations)
      .where(eq(registrations.paymentStatus, 'paid'));

    const [checkedInResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(registrations)
      .where(sql`${registrations.checkedInAt} IS NOT NULL`);

    return {
      totalRegistrations: totalResult.count,
      paidRegistrations: paidResult.count,
      checkedIn: checkedInResult.count,
      revenue: paidResult.count * 299, // ₹299 per registration
    };
  }

  async getRegistrationCount(filters?: {
    paymentStatus?: string;
    checkedIn?: boolean;
    search?: string;
  }): Promise<number> {
    let whereConditions: any[] = [];
    
    if (filters?.paymentStatus) {
      whereConditions.push(eq(registrations.paymentStatus, filters.paymentStatus));
    }
    
    if (filters?.checkedIn !== undefined) {
      if (filters.checkedIn) {
        whereConditions.push(sql`${registrations.checkedInAt} IS NOT NULL`);
      } else {
        whereConditions.push(sql`${registrations.checkedInAt} IS NULL`);
      }
    }
    
    if (filters?.search) {
      const searchTerm = `%${filters.search}%`;
      whereConditions.push(or(
        ilike(registrations.fullName, searchTerm),
        ilike(registrations.email, searchTerm),
        ilike(registrations.whatsapp, searchTerm)
      ));
    }

    let baseQuery = db.select({ count: sql<number>`count(*)` }).from(registrations);
    
    if (whereConditions.length > 0) {
      if (whereConditions.length === 1) {
        baseQuery = baseQuery.where(whereConditions[0]);
      } else {
        baseQuery = baseQuery.where(and(...whereConditions));
      }
    }

    const [result] = await baseQuery;
    return result.count;
  }

  async getBookingStatus(): Promise<boolean> {
    const [setting] = await db
      .select()
      .from(settings)
      .where(eq(settings.id, "app_settings"));
    
    if (!setting) {
      // Create default settings if not exists
      await db.insert(settings).values({
        id: "app_settings",
        bookingEnabled: true,
        updatedAt: new Date()
      });
      return true;
    }
    
    return setting.bookingEnabled;
  }

  async updateBookingStatus(enabled: boolean): Promise<void> {
    await db
      .insert(settings)
      .values({
        id: "app_settings",
        bookingEnabled: enabled,
        updatedAt: new Date()
      })
      .onConflictDoUpdate({
        target: settings.id,
        set: {
          bookingEnabled: enabled,
          updatedAt: new Date()
        }
      });
  }

  async getPricingSettings(): Promise<{
    earlyBirdEnabled: boolean;
    earlyBirdPrice: number;
    regularPrice: number;
  }> {
    const [setting] = await db
      .select()
      .from(settings)
      .where(eq(settings.id, "app_settings"));
    
    if (!setting) {
      // Create default settings if not exists
      await db.insert(settings).values({
        id: "app_settings",
        bookingEnabled: true,
        earlyBirdEnabled: false,
        earlyBirdPrice: 1500,
        regularPrice: 2000,
        updatedAt: new Date()
      });
      return {
        earlyBirdEnabled: false,
        earlyBirdPrice: 1500,
        regularPrice: 2000
      };
    }
    
    return {
      earlyBirdEnabled: setting.earlyBirdEnabled,
      earlyBirdPrice: setting.earlyBirdPrice,
      regularPrice: setting.regularPrice
    };
  }

  async updatePricingSettings(pricing: {
    earlyBirdEnabled?: boolean;
    earlyBirdPrice?: number;
    regularPrice?: number;
  }): Promise<void> {
    const updateData: any = {
      updatedAt: new Date()
    };
    
    if (pricing.earlyBirdEnabled !== undefined) {
      updateData.earlyBirdEnabled = pricing.earlyBirdEnabled;
    }
    if (pricing.earlyBirdPrice !== undefined) {
      updateData.earlyBirdPrice = pricing.earlyBirdPrice;
    }
    if (pricing.regularPrice !== undefined) {
      updateData.regularPrice = pricing.regularPrice;
    }

    await db
      .insert(settings)
      .values({
        id: "app_settings",
        bookingEnabled: true,
        earlyBirdEnabled: pricing.earlyBirdEnabled ?? false,
        earlyBirdPrice: pricing.earlyBirdPrice ?? 1500,
        regularPrice: pricing.regularPrice ?? 2000,
        updatedAt: new Date()
      })
      .onConflictDoUpdate({
        target: settings.id,
        set: updateData
      });
  }

  async getActiveEvents(): Promise<Event[]> {
    return db
      .select()
      .from(events)
      .where(eq(events.isActive, true))
      .orderBy(desc(events.createdAt));
  }

  async getAllEvents(): Promise<Event[]> {
    return db
      .select()
      .from(events)
      .orderBy(desc(events.createdAt));
  }

  async createEvent(event: Pick<InsertEvent, 'title' | 'description'>): Promise<Event> {
    const [newEvent] = await db
      .insert(events)
      .values({
        title: event.title,
        description: event.description,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
    return newEvent;
  }

  async updateEvent(id: number, updates: Partial<Pick<Event, 'title' | 'description' | 'isActive'>>): Promise<Event> {
    const updateData: any = {
      ...updates,
      updatedAt: new Date()
    };

    const [updatedEvent] = await db
      .update(events)
      .set(updateData)
      .where(eq(events.id, id))
      .returning();
    
    return updatedEvent;
  }

  async deleteEvent(id: number): Promise<void> {
    await db.delete(events).where(eq(events.id, id));
  }

  // Coupon management methods
  async getCouponByCode(code: string): Promise<Coupon | undefined> {
    const [coupon] = await db
      .select()
      .from(coupons)
      .where(eq(coupons.code, code.toUpperCase()));
    return coupon || undefined;
  }

  async validateCoupon(code: string): Promise<{ valid: boolean; coupon?: Coupon; error?: string }> {
    const coupon = await this.getCouponByCode(code);
    
    if (!coupon) {
      return { valid: false, error: "Coupon code not found" };
    }

    if (!coupon.isActive) {
      return { valid: false, error: "Coupon is no longer active" };
    }

    // Check if coupon has expired
    if (coupon.validUntil && new Date() > coupon.validUntil) {
      return { valid: false, error: "Coupon has expired" };
    }

    // Check if coupon is not yet valid
    if (coupon.validFrom && new Date() < coupon.validFrom) {
      return { valid: false, error: "Coupon is not yet valid" };
    }

    // Check usage limit
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return { valid: false, error: "Coupon usage limit reached" };
    }

    return { valid: true, coupon };
  }

  async applyCoupon(couponCode: string): Promise<void> {
    await db
      .update(coupons)
      .set({ 
        usedCount: sql`${coupons.usedCount} + 1`,
        updatedAt: new Date()
      })
      .where(eq(coupons.code, couponCode.toUpperCase()));
  }

  async createCoupon(coupon: InsertCoupon): Promise<Coupon> {
    const [newCoupon] = await db
      .insert(coupons)
      .values({
        ...coupon,
        code: coupon.code.toUpperCase(),
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
    return newCoupon;
  }

  async getAllCoupons(): Promise<Coupon[]> {
    return await db
      .select()
      .from(coupons)
      .orderBy(desc(coupons.createdAt));
  }

  async updateCoupon(id: string, updates: Partial<Coupon>): Promise<Coupon> {
    const [updatedCoupon] = await db
      .update(coupons)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(coupons.id, id))
      .returning();
    return updatedCoupon;
  }

  async deleteCoupon(id: string): Promise<void> {
    await db.delete(coupons).where(eq(coupons.id, id));
  }

  async getCouponsEnabled(): Promise<boolean> {
    const [result] = await db
      .select({ couponsEnabled: settings.couponsEnabled })
      .from(settings)
      .where(eq(settings.id, "app_settings"));
    return result?.couponsEnabled ?? true;
  }

  async updateCouponsEnabled(enabled: boolean): Promise<void> {
    await db
      .update(settings)
      .set({ 
        couponsEnabled: enabled,
        updatedAt: new Date()
      })
      .where(eq(settings.id, "app_settings"));
  }
}

export const storage = new DatabaseStorage();
