import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const registrations = pgTable("registrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fullName: text("full_name").notNull(),
  age: integer("age").notNull(),
  gender: text("gender").notNull(), // "Male" | "Female" | "Other"
  whatsapp: text("whatsapp").notNull(), // Stored as +91xxxxxxxxxx format
  email: text("email").notNull(),
  jitoMemberStatus: text("jito_member_status").notNull(),
  jitoChapter: text("jito_chapter"),
  occupation: text("occupation").notNull(),
  occupationOther: text("occupation_other"),
  motivations: jsonb("motivations").$type<string[]>().notNull(),
  interestedEvents: jsonb("interested_events").$type<number[]>().notNull().default(sql`'[]'::jsonb`),
  accommodation: boolean("accommodation").notNull(),
  accommodationAllocated: boolean("accommodation_allocated").default(false),
  accommodationDetails: text("accommodation_details"), // Hotel name, room number, etc.
  accommodationAllocationDate: timestamp("accommodation_allocation_date"),
  paymentStatus: text("payment_status").notNull().default("payment_confirmation_pending"), // "payment_confirmation_pending" | "pending" | "paid" | "failed" | "refunded"
  paymentGateway: text("payment_gateway"), // "razorpay" | "stripe"
  paymentRef: text("payment_ref"), // payment id
  paymentOrderId: text("payment_order_id"), // razorpay order id
  paymentAmount: integer("payment_amount"), // amount in rupees
  couponCode: text("coupon_code"), // applied coupon code
  discountAmount: integer("discount_amount").default(0), // discount applied in rupees
  ticketCode: text("ticket_code").unique(), // short human code e.g., IGN25-7DF4
  qrToken: text("qr_token").unique(), // opaque UUID used in QR
  createdAt: timestamp("created_at").defaultNow().notNull(),
  paidAt: timestamp("paid_at"),
  checkedInAt: timestamp("checked_in_at"),
});

export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default("app_settings"),
  bookingEnabled: boolean("booking_enabled").notNull().default(true),
  earlyBirdEnabled: boolean("early_bird_enabled").notNull().default(false),
  earlyBirdPrice: integer("early_bird_price").notNull().default(1500), // in rupees
  regularPrice: integer("regular_price").notNull().default(2000), // in rupees
  couponsEnabled: boolean("coupons_enabled").notNull().default(true),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const coupons = pgTable("coupons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  discountType: text("discount_type").notNull(), // "percentage" | "fixed"
  discountValue: integer("discount_value").notNull(), // percentage (1-100) or fixed amount in rupees
  maxDiscount: integer("max_discount"), // max discount in rupees for percentage type
  isActive: boolean("is_active").notNull().default(true),
  usageLimit: integer("usage_limit"), // null = unlimited
  usedCount: integer("used_count").notNull().default(0),
  validFrom: timestamp("valid_from").defaultNow().notNull(),
  validUntil: timestamp("valid_until"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertRegistrationSchema = createInsertSchema(registrations, {
  age: z.number().min(18).max(36),
  email: z.string().email(),
  whatsapp: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  motivations: z.array(z.string()).min(1, "Select at least one motivation"),
  interestedEvents: z.array(z.number()).optional(),
}).pick({
  fullName: true,
  age: true,
  gender: true,
  whatsapp: true,
  email: true,
  jitoMemberStatus: true,
  jitoChapter: true,
  occupation: true,
  occupationOther: true,
  motivations: true,
  accommodation: true,
  interestedEvents: true,
});

// Coupon schemas
export const insertCouponSchema = createInsertSchema(coupons, {
  code: z.string().min(1).max(20).regex(/^[A-Z0-9_-]+$/, "Use only uppercase letters, numbers, underscore, and dash"),
  discountType: z.enum(["percentage", "fixed"]),
  discountValue: z.number().min(1),
  maxDiscount: z.number().optional(),
  usageLimit: z.number().min(1).optional(),
}).pick({
  code: true,
  discountType: true,
  discountValue: true,
  maxDiscount: true,
  isActive: true,
  usageLimit: true,
  validFrom: true,
  validUntil: true,
});

export type InsertRegistration = z.infer<typeof insertRegistrationSchema>;
export type Registration = typeof registrations.$inferSelect;
export type InsertCoupon = z.infer<typeof insertCouponSchema>;
export type Coupon = typeof coupons.$inferSelect;

export const insertSettingsSchema = createInsertSchema(settings);
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settings.$inferSelect;

export const insertEventSchema = createInsertSchema(events, {
  title: z.string().min(1, "Event title is required"),
  description: z.string().min(1, "Event description is required"),
});

export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
