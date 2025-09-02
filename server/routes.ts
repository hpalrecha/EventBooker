import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRegistrationSchema } from "@shared/schema";
import { ZodError } from "zod";
import { nanoid } from "nanoid";
import crypto from "crypto";
import QRCode from "qrcode";
import PDFDocument from "pdfkit";
import { createPaymentOrder, verifyPaymentSignature, getRazorpayPublicKey, isRazorpayConfigured } from "./services/payment";

const PRICE_INR = 299;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "change-me";
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || "rzp_test_xxx";
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "xxx";
const APP_URL = process.env.APP_URL || "http://localhost:5000";
const TEST_MODE = process.env.NODE_ENV === "development"; // Skip payment in development

// Session type declaration for TypeScript
declare module 'express-session' {
  interface SessionData {
    adminAuthenticated?: boolean;
    loginTime?: Date;
  }
}

function generateTicketCode(): string {
  return `IGN25-${nanoid(4).toUpperCase()}`;
}

function generateQrToken(): string {
  return crypto.randomUUID();
}

async function calculateDiscountAmount(couponCode: string, finalAmount: number): Promise<number> {
  try {
    const coupon = await storage.getCouponByCode(couponCode);
    if (!coupon) return 0;

    const pricing = await storage.getPricingSettings();
    const basePrice = pricing.earlyBirdEnabled ? pricing.earlyBirdPrice : pricing.regularPrice;
    
    if (coupon.discountType === 'percentage') {
      let discount = Math.round((basePrice * coupon.discountValue) / 100);
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
      return discount;
    } else {
      return Math.min(coupon.discountValue, basePrice);
    }
  } catch (error) {
    console.error('Error calculating discount:', error);
    return 0;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Get Razorpay configuration
  app.get("/api/razorpay/config", (req, res) => {
    const keyId = getRazorpayPublicKey();
    const isConfigured = isRazorpayConfigured();
    
    res.json({
      keyId,
      isConfigured,
      testMode: process.env.NODE_ENV === "development"
    });
  });

  // Create payment order
  app.post("/api/create-payment-order", async (req, res) => {
    try {
      const { registrationId, amount, couponCode } = req.body;
      
      if (!registrationId || amount === undefined || amount === null) {
        return res.status(400).json({ message: "Registration ID and amount are required" });
      }

      // Handle free registrations (when total is ₹0 due to coupon)
      if (amount === 0) {
        // Calculate discount amount for free registration
        let discountAmount = 0;
        if (couponCode) {
          const pricing = await storage.getPricingSettings();
          const basePrice = pricing.earlyBirdEnabled ? pricing.earlyBirdPrice : pricing.regularPrice;
          discountAmount = basePrice; // Full discount for free registration
        }

        // Mark registration as paid and complete
        await storage.updateRegistrationPayment(registrationId, {
          paymentStatus: 'paid',
          paymentAmount: 0,
          paidAt: new Date(),
          paymentOrderId: `FREE_${registrationId.slice(0, 8)}_${Date.now()}`,
          paymentSignature: 'FREE_REGISTRATION_COUPON',
          couponCode: couponCode || null,
          discountAmount
        });

        console.log(`🎉 Free registration completed with coupon: ${registrationId}`);

        // Send confirmation notifications for free registration
        try {
          const updatedRegistration = await storage.getRegistration(registrationId);
          if (updatedRegistration) {
            const { sendRegistrationConfirmation } = await import('./notifications');
            const notificationResults = await sendRegistrationConfirmation(updatedRegistration);
            console.log('✅ Free registration notifications sent:', notificationResults);
          }
        } catch (notificationError) {
          console.error('❌ Free registration notification sending failed:', notificationError);
          // Don't fail the registration if notifications fail
        }

        return res.json({
          success: true,
          freeRegistration: true,
          orderId: null,
          amount: 0,
          message: "Registration completed successfully with coupon discount!"
        });
      }

      // Check if registration exists
      const registration = await storage.getRegistration(registrationId);
      if (!registration) {
        return res.status(404).json({ message: "Registration not found" });
      }

      // Create Razorpay order (receipt max 40 chars)
      const timestamp = Date.now().toString().slice(-6); // Last 6 digits
      const shortId = registrationId.slice(0, 8); // First 8 chars of registration ID
      const receipt = `IGN25_${shortId}_${timestamp}`;
      const paymentOrder = await createPaymentOrder(amount, receipt);
      
      // Store order details with registration
      await storage.updateRegistrationPayment(registrationId, {
        paymentOrderId: paymentOrder.id,
        paymentAmount: amount,
        couponCode: couponCode || null,
        discountAmount: couponCode ? await calculateDiscountAmount(couponCode, amount) : 0
      });

      console.log(`💰 Payment order created: ${paymentOrder.id} for registration: ${registrationId}`);

      res.json({
        success: true,
        orderId: paymentOrder.id,
        amount: paymentOrder.amount,
        currency: paymentOrder.currency,
        keyId: getRazorpayPublicKey()
      });
    } catch (error) {
      console.error("❌ Payment order creation failed:", error);
      res.status(500).json({ 
        message: "Failed to create payment order",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Registration endpoint
  app.post("/api/register", async (req, res) => {
    try {
      const validatedData = insertRegistrationSchema.parse(req.body);
      
      // Format phone number for storage (add +91 prefix)
      const formattedData = {
        ...validatedData,
        whatsapp: `+91${validatedData.whatsapp}`
      };

      // Create registration
      const registration = await storage.createRegistration(formattedData);

      // Create registration with pending payment status
      await storage.updateRegistrationPayment(registration.id, {
        paymentStatus: "pending",
        ticketCode: generateTicketCode(),
        qrToken: generateQrToken(),
      });

      // Get the updated registration
      const updatedRegistration = await storage.getRegistration(registration.id);

      res.json({
        registrationId: registration.id,
        success: true,
        message: "Registration created! Please complete payment to confirm.",
        ticketCode: updatedRegistration!.ticketCode,
        paymentStatus: "pending",
        redirectToPayment: true
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          message: "Validation error",
          errors: error.errors
        });
      }
      console.error("Registration error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Payment webhook (Razorpay)
  app.post("/api/webhooks/razorpay", async (req, res) => {
    try {
      // In real implementation, verify Razorpay signature here
      const { order_id, payment_id, status } = req.body;
      
      if (status === "captured") {
        // Find registration by order ID (you'd store this during order creation)
        // For demo, we'll use a mock approach
        const registrationId = req.body.notes?.registrationId;
        
        if (registrationId) {
          const ticketCode = generateTicketCode();
          const qrToken = generateQrToken();
          
          await storage.updateRegistrationPayment(registrationId, {
            paymentStatus: "paid",
            paymentGateway: "razorpay",
            paymentRef: payment_id,
            ticketCode,
            qrToken,
            paidAt: new Date(),
          });
        }
      }
      
      res.json({ status: "ok" });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(500).json({ message: "Webhook processing failed" });
    }
  });

  // Mock payment success (for testing without actual Razorpay)
  // Confirm payment after successful Razorpay transaction
  app.post("/api/confirm-payment", async (req, res) => {
    try {
      console.log("🔄 Payment confirmation called at", new Date().toISOString());
      
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, registrationId } = req.body;
      
      // Validate required fields
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ message: "Missing payment verification data" });
      }

      // Verify payment signature (critical for security)
      const isValidPayment = await verifyPaymentSignature(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      );
      
      if (!isValidPayment) {
        console.error("❌ Invalid payment signature detected");
        return res.status(400).json({ message: "Invalid payment signature" });
      }

      // Find registration by order ID or registration ID
      let registration;
      if (registrationId) {
        registration = await storage.getRegistration(registrationId);
      } else {
        // Find by order ID if registration ID not provided
        const registrations = await storage.getAllRegistrations();
        registration = registrations.find(r => r.paymentOrderId === razorpay_order_id);
      }
      
      if (!registration) {
        return res.status(404).json({ message: "Registration not found" });
      }

      // Check if payment already processed
      if (registration.paymentStatus === "paid") {
        return res.status(400).json({ message: "Payment already processed" });
      }

      // Update registration with payment details
      await storage.updateRegistrationPayment(registration.id, {
        paymentStatus: "paid",
        paymentGateway: "razorpay",
        paymentRef: razorpay_payment_id,
        paidAt: new Date(),
      });
      
      // Send confirmation notifications
      try {
        const updatedRegistration = await storage.getRegistration(registration.id);
        if (updatedRegistration) {
          const { sendRegistrationConfirmation } = await import('./notifications');
          const notificationResults = await sendRegistrationConfirmation(updatedRegistration);
          console.log('✅ Payment confirmation notifications sent:', notificationResults);
        }
      } catch (notificationError) {
        console.error('❌ Payment notification sending failed:', notificationError);
        // Don't fail the payment if notifications fail
      }
      
      res.json({ 
        success: true, 
        message: "Payment confirmed successfully",
        paymentStatus: "paid",
        registrationId: registration.id
      });
      
    } catch (error) {
      console.error("❌ Payment confirmation error:", error);
      res.status(500).json({ 
        message: "Payment confirmation failed",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Mock payment success for testing (only in development)
  if (process.env.NODE_ENV === "development") {
    app.post("/api/mock-payment-success/:registrationId", async (req, res) => {
      try {
        const { registrationId } = req.params;
        
        await storage.updateRegistrationPayment(registrationId, {
          paymentStatus: "paid",
          paymentGateway: "razorpay",
          paymentRef: `pay_mock_${nanoid()}`,
          paidAt: new Date(),
        });
        
        // Send notifications after payment confirmation
        try {
          const updatedRegistration = await storage.getRegistration(registrationId);
          if (updatedRegistration) {
            const { sendRegistrationConfirmation } = await import('./notifications');
            const notificationResults = await sendRegistrationConfirmation(updatedRegistration);
            console.log('Mock payment confirmation notifications sent:', notificationResults);
          }
        } catch (notificationError) {
          console.error('Mock payment notification sending failed:', notificationError);
        }
        
        res.json({ success: true, paymentStatus: "paid" });
      } catch (error) {
        console.error("Mock payment error:", error);
        res.status(500).json({ message: "Internal server error" });
      }
    });
  }

  // Get registration details
  app.get("/api/registration/:id", async (req, res) => {
    try {
      const registration = await storage.getRegistration(req.params.id);
      if (!registration) {
        return res.status(404).json({ message: "Registration not found" });
      }
      res.json(registration);
    } catch (error) {
      console.error("Get registration error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // QR code validation
  app.get("/api/validate", async (req, res) => {
    try {
      const { token } = req.query;
      if (!token) {
        return res.status(400).json({ message: "Token required" });
      }
      
      const registration = await storage.getRegistrationByQrToken(token as string);
      if (!registration) {
        return res.status(404).json({ message: "Invalid token" });
      }
      
      res.json({
        valid: true,
        name: registration.fullName,
        ticketCode: registration.ticketCode,
        checkedIn: !!registration.checkedInAt,
      });
    } catch (error) {
      console.error("QR validation error:", error);
      res.status(500).json({ message: "Validation failed" });
    }
  });

  // Admin login
  app.post("/api/admin/login", async (req: any, res) => {
    try {
      const { password } = req.body;
      if (password !== ADMIN_PASSWORD) {
        return res.status(401).json({ message: "Invalid password" });
      }
      
      // Set session flag
      req.session.adminAuthenticated = true;
      req.session.loginTime = new Date();
      
      res.json({ success: true });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  // Admin logout
  app.post("/api/admin/logout", (req: any, res) => {
    try {
      req.session.destroy((err: any) => {
        if (err) {
          console.error("Session destruction error:", err);
          return res.status(500).json({ message: "Logout failed" });
        }
        res.clearCookie('connect.sid'); // Default session cookie name
        res.json({ success: true });
      });
    } catch (error) {
      console.error("Admin logout error:", error);
      res.status(500).json({ message: "Logout failed" });
    }
  });

  // Admin middleware
  const requireAdmin = (req: any, res: any, next: any) => {
    console.log("Admin auth check:", { 
      sessionId: req.sessionID, 
      hasSession: !!req.session?.adminAuthenticated,
      sessionData: req.session
    });
    if (!req.session?.adminAuthenticated) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // Admin dashboard data with pagination
  app.get("/api/admin/dashboard", requireAdmin, async (req, res) => {
    try {
      const stats = await storage.getRegistrationStats();
      
      // Pagination parameters
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 25;
      const offset = (page - 1) * limit;
      
      const registrations = await storage.getAllRegistrations({
        paymentStatus: req.query.paymentStatus as string,
        checkedIn: req.query.checkedIn === "true" ? true : req.query.checkedIn === "false" ? false : undefined,
        search: req.query.search as string,
        limit,
        offset
      });
      
      // Get total count for pagination
      const totalRegistrations = await storage.getRegistrationCount({
        paymentStatus: req.query.paymentStatus as string,
        checkedIn: req.query.checkedIn === "true" ? true : req.query.checkedIn === "false" ? false : undefined,
        search: req.query.search as string,
      });
      
      const totalPages = Math.ceil(totalRegistrations / limit);
      
      res.json({ 
        stats, 
        registrations,
        pagination: {
          currentPage: page,
          totalPages,
          totalRegistrations,
          limit,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      });
    } catch (error) {
      console.error("Admin dashboard error:", error);
      res.status(500).json({ message: "Dashboard data fetch failed" });
    }
  });

  // Admin check-in endpoint  
  app.post("/api/admin/checkin", requireAdmin, async (req, res) => {
    try {
      const { token } = req.query;
      if (!token) {
        return res.status(400).json({ message: "Token required" });
      }
      
      const registration = await storage.checkInRegistration(token as string);
      if (!registration) {
        return res.status(404).json({ message: "Registration not found" });
      }
      
      res.json({
        success: true,
        name: registration.fullName,
        ticketCode: registration.ticketCode,
      });
    } catch (error: any) {
      console.error("Check-in error:", error);
      
      // Handle duplicate check-in specifically
      if (error.message && error.message.includes("already been checked in")) {
        return res.status(409).json({ message: error.message });
      }
      
      res.status(500).json({ message: "Check-in failed" });
    }
  });

  // Legacy check-in endpoint for backwards compatibility
  app.post("/api/checkin", requireAdmin, async (req, res) => {
    try {
      const { token } = req.query;
      if (!token) {
        return res.status(400).json({ message: "Token required" });
      }
      
      const registration = await storage.checkInRegistration(token as string);
      if (!registration) {
        return res.status(404).json({ message: "Registration not found" });
      }
      
      res.json({
        success: true,
        name: registration.fullName,
        ticketCode: registration.ticketCode,
      });
    } catch (error) {
      console.error("Check-in error:", error);
      res.status(500).json({ message: "Check-in failed" });
    }
  });

  // Individual badge PDF
  app.get("/api/badge/:id", async (req, res) => {
    try {
      const registration = await storage.getRegistration(req.params.id);
      if (!registration || registration.paymentStatus !== "paid") {
        return res.status(404).json({ message: "Registration not found or not paid" });
      }

      // Generate QR code
      const qrCodeUrl = `${APP_URL}/api/validate?token=${registration.qrToken}`;
      const qrCodeDataUrl = await QRCode.toDataURL(qrCodeUrl);

      // Create PDF
      const doc = new PDFDocument({ size: [252, 396] }); // 3.5" x 5.5" at 72 DPI
      
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="badge-${registration.ticketCode}.pdf"`);
      
      doc.pipe(res);

      // Badge design
      doc.roundedRect(10, 10, 232, 376, 10).stroke();
      
      // Event title
      doc.fontSize(20).font("Helvetica-Bold").text("IGNITE", 20, 30, { align: "center" });
      doc.fontSize(14).text("Youth Conclave", 20, 55, { align: "center" });
      
      // Participant name
      doc.fontSize(18).font("Helvetica-Bold").text(registration.fullName, 20, 100, { align: "center" });
      
      // JITO info
      doc.fontSize(12).font("Helvetica").text("JITO Bangalore North", 20, 140, { align: "center" });
      doc.text(registration.jitoMemberStatus, 20, 160, { align: "center" });
      
      // QR Code (bottom right)
      const qrCodeBuffer = Buffer.from(qrCodeDataUrl.split(",")[1], "base64");
      doc.image(qrCodeBuffer, 162, 280, { width: 80, height: 80 });
      
      // Ticket code
      doc.fontSize(10).text(registration.ticketCode || "", 20, 370, { align: "center" });
      
      doc.end();
    } catch (error) {
      console.error("Badge generation error:", error);
      res.status(500).json({ message: "Badge generation failed" });
    }
  });

  // Bulk badges PDF
  app.get("/api/badges.pdf", requireAdmin, async (req, res) => {
    try {
      const registrations = await storage.getAllRegistrations({ paymentStatus: "paid" });
      
      if (registrations.length === 0) {
        return res.status(404).json({ message: "No paid registrations found" });
      }

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", "attachment; filename=\"all-badges.pdf\"");

      const doc = new PDFDocument({ size: [252, 396] });
      doc.pipe(res);

      for (let i = 0; i < registrations.length; i++) {
        const registration = registrations[i];
        
        if (i > 0) doc.addPage();

        // Generate QR code for each registration
        const qrCodeUrl = `${APP_URL}/api/validate?token=${registration.qrToken}`;
        const qrCodeDataUrl = await QRCode.toDataURL(qrCodeUrl);

        // Badge design (same as individual)
        doc.roundedRect(10, 10, 232, 376, 10).stroke();
        doc.fontSize(20).font("Helvetica-Bold").text("IGNITE", 20, 30, { align: "center" });
        doc.fontSize(14).text("Youth Conclave", 20, 55, { align: "center" });
        doc.fontSize(18).font("Helvetica-Bold").text(registration.fullName, 20, 100, { align: "center" });
        doc.fontSize(12).font("Helvetica").text("JITO Bangalore North", 20, 140, { align: "center" });
        doc.text(registration.jitoMemberStatus, 20, 160, { align: "center" });
        
        const qrCodeBuffer = Buffer.from(qrCodeDataUrl.split(",")[1], "base64");
        doc.image(qrCodeBuffer, 162, 280, { width: 80, height: 80 });
        doc.fontSize(10).text(registration.ticketCode || "", 20, 370, { align: "center" });
      }

      doc.end();
    } catch (error) {
      console.error("Bulk badge generation error:", error);
      res.status(500).json({ message: "Bulk badge generation failed" });
    }
  });

  // CSV export
  app.get("/api/export/csv", requireAdmin, async (req, res) => {
    try {
      const registrations = await storage.getAllRegistrations();
      
      const csvHeader = "Name,Age,Gender,WhatsApp,Email,JITO Status,JITO Chapter,Occupation,Occupation Other,Motivations,Accommodation,Accommodation Details,Payment Status,Payment Gateway,Payment Ref,Paid At,Checked In At,Ticket Code,QR Token,Created At\n";
      const csvRows = registrations.map(reg => {
        return [
          reg.fullName,
          reg.age,
          reg.gender,
          reg.whatsapp,
          reg.email,
          reg.jitoMemberStatus,
          reg.jitoChapter || "",
          reg.occupation,
          reg.occupationOther || "",
          Array.isArray(reg.motivations) ? reg.motivations.join("; ") : "",
          reg.accommodation ? "Yes" : "No",
          reg.accommodationDetails || "",
          reg.paymentStatus,
          reg.paymentGateway || "",
          reg.paymentRef || "",
          reg.paidAt?.toISOString() || "",
          reg.checkedInAt?.toISOString() || "",
          reg.ticketCode || "",
          reg.qrToken || "",
          reg.createdAt?.toISOString() || ""
        ].map(field => `"${field}"`).join(",");
      }).join("\n");

      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", "attachment; filename=\"registrations.csv\"");
      res.send(csvHeader + csvRows);
    } catch (error) {
      console.error("CSV export error:", error);
      res.status(500).json({ message: "CSV export failed" });
    }
  });

  // Get booking status (public endpoint)
  app.get("/api/booking-status", async (req, res) => {
    try {
      const bookingEnabled = await storage.getBookingStatus();
      res.json({ enabled: bookingEnabled });
    } catch (error) {
      console.error("Get booking status error:", error);
      res.status(500).json({ message: "Failed to get booking status" });
    }
  });

  // Toggle booking status (admin only)
  app.post("/api/toggle-booking", requireAdmin, async (req, res) => {
    try {
      const { enabled } = req.body;
      await storage.updateBookingStatus(enabled);
      res.json({ success: true, enabled });
    } catch (error) {
      console.error("Toggle booking error:", error);
      res.status(500).json({ message: "Failed to toggle booking status" });
    }
  });

  // Get pricing settings (public endpoint)
  app.get("/api/pricing", async (req, res) => {
    try {
      const pricing = await storage.getPricingSettings();
      const couponsEnabled = await storage.getCouponsEnabled();
      res.json({ ...pricing, couponsEnabled });
    } catch (error) {
      console.error("Get pricing error:", error);
      res.status(500).json({ message: "Failed to get pricing settings" });
    }
  });

  // Update pricing settings (admin only)
  app.post("/api/pricing", requireAdmin, async (req, res) => {
    try {
      const { earlyBirdEnabled, earlyBirdPrice, regularPrice, couponsEnabled } = req.body;
      await storage.updatePricingSettings({
        earlyBirdEnabled,
        earlyBirdPrice,
        regularPrice
      });
      
      if (couponsEnabled !== undefined) {
        await storage.updateCouponsEnabled(couponsEnabled);
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Update pricing error:", error);
      res.status(500).json({ message: "Failed to update pricing settings" });
    }
  });

  // Validate coupon code (public endpoint)
  app.post("/api/validate-coupon", async (req, res) => {
    try {
      const { code } = req.body;
      
      if (!code) {
        return res.status(400).json({ message: "Coupon code is required" });
      }

      const validation = await storage.validateCoupon(code);
      
      if (!validation.valid) {
        return res.status(400).json({ message: validation.error });
      }

      // Calculate discount
      const pricing = await storage.getPricingSettings();
      const basePrice = pricing.earlyBirdEnabled ? pricing.earlyBirdPrice : pricing.regularPrice;
      
      let discountAmount = 0;
      if (validation.coupon) {
        if (validation.coupon.discountType === 'percentage') {
          discountAmount = Math.round((basePrice * validation.coupon.discountValue) / 100);
          if (validation.coupon.maxDiscount && discountAmount > validation.coupon.maxDiscount) {
            discountAmount = validation.coupon.maxDiscount;
          }
        } else {
          discountAmount = Math.min(validation.coupon.discountValue, basePrice);
        }
      }

      const finalPrice = Math.max(0, basePrice - discountAmount);

      res.json({
        valid: true,
        coupon: validation.coupon,
        discountAmount,
        originalPrice: basePrice,
        finalPrice
      });
    } catch (error) {
      console.error("Validate coupon error:", error);
      res.status(500).json({ message: "Failed to validate coupon" });
    }
  });

  // Admin coupon management routes
  app.get("/api/admin/coupons", requireAdmin, async (req, res) => {
    try {
      const coupons = await storage.getAllCoupons();
      res.json(coupons);
    } catch (error) {
      console.error("Get coupons error:", error);
      res.status(500).json({ message: "Failed to get coupons" });
    }
  });

  app.post("/api/admin/coupons", requireAdmin, async (req, res) => {
    try {
      const { insertCouponSchema } = await import("@shared/schema");
      const validatedData = insertCouponSchema.parse(req.body);
      
      const coupon = await storage.createCoupon(validatedData);
      res.json(coupon);
    } catch (error: any) {
      console.error("Create coupon error:", error);
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid coupon data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create coupon" });
    }
  });

  app.put("/api/admin/coupons/:id", requireAdmin, async (req, res) => {
    try {
      const coupon = await storage.updateCoupon(req.params.id, req.body);
      res.json(coupon);
    } catch (error) {
      console.error("Update coupon error:", error);
      res.status(500).json({ message: "Failed to update coupon" });
    }
  });

  app.patch("/api/admin/coupons/:id/toggle", requireAdmin, async (req, res) => {
    try {
      const couponId = req.params.id;
      
      // First get the current coupon to toggle its status
      const coupons = await storage.getAllCoupons();
      const currentCoupon = coupons.find(c => c.id === couponId);
      
      if (!currentCoupon) {
        return res.status(404).json({ message: "Coupon not found" });
      }
      
      // Toggle the isActive status
      const updatedCoupon = await storage.updateCoupon(couponId, {
        isActive: !currentCoupon.isActive
      });
      
      console.log(`✅ Coupon ${currentCoupon.code} toggled: ${currentCoupon.isActive} → ${!currentCoupon.isActive}`);
      res.json(updatedCoupon);
    } catch (error) {
      console.error("Toggle coupon error:", error);
      res.status(500).json({ message: "Failed to toggle coupon status" });
    }
  });

  app.delete("/api/admin/coupons/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteCoupon(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete coupon error:", error);
      res.status(500).json({ message: "Failed to delete coupon" });
    }
  });

  // Toggle early bird pricing (admin only)
  app.post("/api/toggle-early-bird", requireAdmin, async (req, res) => {
    try {
      const { enabled } = req.body;
      await storage.updatePricingSettings({ earlyBirdEnabled: enabled });
      res.json({ success: true, enabled });
    } catch (error) {
      console.error("Toggle early bird error:", error);
      res.status(500).json({ message: "Failed to toggle early bird status" });
    }
  });

  // Allocate accommodation
  app.post("/api/allocate-accommodation", requireAdmin, async (req, res) => {
    try {
      const { registrationId, details } = req.body;
      
      if (!registrationId || !details) {
        return res.status(400).json({ message: "Registration ID and details are required" });
      }

      const registration = await storage.allocateAccommodation(registrationId, details);
      if (!registration) {
        return res.status(404).json({ message: "Registration not found" });
      }

      // Send accommodation allocation notifications
      try {
        const { sendAccommodationAllocationNotification } = await import('./notifications');
        const notificationResults = await sendAccommodationAllocationNotification(registration);
        console.log(`Accommodation allocated for ${registration.fullName}: ${details}`);
        console.log(`Accommodation notifications sent:`, notificationResults);
      } catch (error) {
        console.error('Failed to send accommodation notifications:', error);
        // Don't fail the allocation if notifications fail
      }

      res.json({
        success: true,
        message: "Accommodation allocated successfully",
        registration
      });
    } catch (error) {
      console.error("Accommodation allocation error:", error);
      res.status(500).json({ message: "Allocation failed" });
    }
  });

  // Email configuration status endpoint
  app.get("/api/email-status", async (req, res) => {
    try {
      const host = process.env.AWS_SES_SMTP_HOST?.trim();
      const user = process.env.AWS_SES_SMTP_USER?.trim();
      const pass = process.env.AWS_SES_SMTP_PASSWORD?.trim();
      const fromEmail = process.env.AWS_SES_FROM_EMAIL?.trim();

      const configured = !!(host && user && pass && fromEmail);
      
      let issues = [];
      if (!host) issues.push("SMTP host not configured");
      if (!user) issues.push("SMTP user not configured");
      if (!pass) issues.push("SMTP password not configured");
      if (!fromEmail) issues.push("From email not configured");
      
      // Check for leading/trailing spaces
      if (user && (process.env.AWS_SES_SMTP_USER !== user)) {
        issues.push("SMTP username has leading/trailing spaces");
      }
      
      // Check if using IAM Access Key - this is actually correct for AWS SDK approach
      if (user && user.startsWith('AKIA')) {
        // This is expected when using AWS SDK approach like P91 project
        const expectedSecretLength = 44; // Standard AWS secret key length
        const actualSecretLength = pass ? pass.length : 0;
        
        if (actualSecretLength !== expectedSecretLength) {
          issues.push(`Secret key length mismatch: expected ${expectedSecretLength} chars, got ${actualSecretLength} chars - update Replit secret manually`);
        } else {
          issues.push("IAM Access Key detected (correct for SDK approach) - credentials appear properly formatted");
        }
      }
      
      res.json({
        configured,
        message: configured 
          ? "Email configuration is complete" 
          : `Email configuration issues: ${issues.join(', ')}`,
        issues: configured ? [] : issues
      });
    } catch (error) {
      console.error("Email status check error:", error);
      res.status(500).json({ message: "Failed to check email status" });
    }
  });

  // Test email endpoint
  app.post("/api/test-email", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ message: "Email address required" });
      }

      const { sendEmail } = await import('./emailService');
      
      const testSubject = "IGNITE Test Email - Registration System Working!";
      const testContent = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #00f5ff, #ff0080); padding: 30px; text-align: center; color: white; }
    .content { padding: 30px; background: #f9f9f9; }
    .success-box { background: #d4edda; padding: 20px; border-left: 5px solid #28a745; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>IGNITE</h1>
      <h2>Email System Test</h2>
    </div>
    
    <div class="content">
      <div class="success-box">
        <h3>Email System Working!</h3>
        <p>This is a test email to confirm that the IGNITE event registration system is successfully sending emails using AWS SES.</p>
      </div>
      
      <p><strong>Test Details:</strong></p>
      <ul>
        <li>AWS SES SMTP integration: Active</li>
        <li>HTML email formatting: Working</li>
        <li>Registration notifications: Ready</li>
        <li>Event reminders: Configured</li>
      </ul>
      
      <p>The email notification system for IGNITE – Youth Conclave is now fully operational!</p>
    </div>
    
    <div style="padding: 20px; text-align: center; color: #666;">
      <p><strong>Team JITO Bangalore North</strong></p>
      <p>IGNITE – Youth Conclave 2025</p>
    </div>
  </div>
</body>
</html>`;

      console.log('Attempting to send test email to:', email);
      const success = await sendEmail(email, testSubject, testContent);
      
      if (success) {
        res.json({ 
          success: true, 
          message: "Test email sent successfully to " + email,
          recipient: email
        });
      } else {
        res.status(500).json({ 
          success: false, 
          message: "Failed to send test email - check AWS SES configuration" 
        });
      }
    } catch (error) {
      console.error("Test email error:", error);
      res.status(500).json({ message: "Test email failed: " + (error as Error).message });
    }
  });

  // Update payment status manually (admin only)
  app.put("/api/admin/registrations/:id/payment-status", requireAdmin, async (req: any, res) => {

    try {
      const { id } = req.params;
      const { paymentStatus } = req.body;

      if (!["payment_confirmation_pending", "pending", "paid", "failed", "refunded"].includes(paymentStatus)) {
        return res.status(400).json({ message: "Invalid payment status" });
      }

      const updateData: any = { paymentStatus };
      
      if (paymentStatus === "paid") {
        updateData.paidAt = new Date();
        if (!req.body.paymentRef) {
          updateData.paymentRef = `manual_${nanoid()}`;
        }
      }

      await storage.updateRegistrationPayment(id, updateData);
      
      // If payment is confirmed as paid, send notifications
      if (paymentStatus === "paid") {
        const registration = await storage.getRegistration(id);
        if (registration) {
          try {
            const { sendRegistrationConfirmation } = await import('./notifications');
            await sendRegistrationConfirmation(registration);
            console.log(`Notifications sent for registration ${id} after payment confirmation`);
          } catch (error) {
            console.error('Failed to send confirmation notifications:', error);
          }
        }
      }

      res.json({ message: "Payment status updated successfully" });
    } catch (error) {
      console.error("Payment status update error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Seed dummy data endpoint (development only)
  app.post("/api/seed-dummy-data", async (req, res) => {
    if (process.env.NODE_ENV !== 'development') {
      return res.status(403).json({ message: "Only available in development" });
    }

    try {
      const names = [
        "Aarav Sharma", "Vivaan Patel", "Aditya Kumar", "Vihaan Singh", "Arjun Gupta",
        "Reyansh Mehta", "Ayaan Shah", "Krishna Agarwal", "Ishaan Jain", "Shaurya Verma",
        "Atharv Reddy", "Rudra Yadav", "Aadhya Sharma", "Ananya Patel", "Aarohi Kumar",
        "Kavya Singh", "Diya Gupta", "Pihu Mehta", "Saanvi Shah", "Myra Agarwal",
        "Kiara Jain", "Riya Verma", "Isha Reddy", "Zara Yadav", "Avni Sharma",
        "Nisha Patel", "Priya Kumar", "Shreya Singh", "Anjali Gupta", "Pooja Mehta",
        "Raj Shah", "Amit Agarwal", "Rohit Jain", "Vikram Verma", "Suraj Reddy",
        "Karan Yadav", "Nikhil Sharma", "Rahul Patel", "Aryan Kumar", "Dev Singh",
        "Harsh Gupta", "Yash Mehta", "Ravi Shah", "Siddharth Agarwal", "Varun Jain",
        "Akash Verma", "Deepak Reddy", "Manish Yadav", "Gaurav Sharma", "Rishabh Patel"
      ];

      const occupations = ["Student", "Entrepreneur", "Professional", "Business Owner", "Freelancer"];
      const motivations = [["Networking", "Learning"], ["Career Growth", "Skill Development"], ["Business Ideas", "Networking"]];
      const jitoStatuses = ["Member of JITO Bengaluru North", "Member of JITO Bengaluru South", "Not a member"];

      const getRandomElement = (array: any[]) => array[Math.floor(Math.random() * array.length)];

      let created = 0;
      for (let i = 0; i < 120; i++) {
        const name = getRandomElement(names);
        const registration = await storage.createRegistration({
          fullName: name,
          age: Math.floor(Math.random() * 19) + 18,
          gender: Math.random() > 0.5 ? 'Male' : 'Female',
          whatsapp: `+91${Math.floor(Math.random() * 9000000000) + 1000000000}`,
          email: `${name.toLowerCase().replace(' ', '.')}${i}@gmail.com`,
          jitoMemberStatus: getRandomElement(jitoStatuses),
          occupation: getRandomElement(occupations),
          motivations: getRandomElement(motivations),
          accommodation: Math.random() > 0.7,
          interestedEvents: [4]
        });

        const statusRand = Math.random();
        let paymentStatus = statusRand < 0.6 ? "paid" : statusRand < 0.8 ? "payment_confirmation_pending" : "pending";
        
        const updateData: any = {
          paymentStatus,
          ticketCode: generateTicketCode(),
          qrToken: generateQrToken()
        };

        if (paymentStatus === "paid") {
          updateData.paidAt = new Date();
          updateData.paymentRef = `pay_${nanoid()}`;
          updateData.paymentGateway = "razorpay";
        }

        await storage.updateRegistrationPayment(registration.id, updateData);
        created++;
      }

      const stats = await storage.getRegistrationStats();
      res.json({ 
        message: `Created ${created} dummy registrations`, 
        stats 
      });
    } catch (error) {
      console.error("Seed data error:", error);
      res.status(500).json({ message: "Failed to seed data" });
    }
  });

  // Test reminder email endpoint
  app.post("/api/test-reminder-email", async (req, res) => {
    try {
      const { email, fullName, type } = req.body;
      if (!email || !fullName || !type) {
        return res.status(400).json({ message: "Email, fullName, and type are required" });
      }

      if (!['dayBefore', 'sameDay'].includes(type)) {
        return res.status(400).json({ message: "Type must be 'dayBefore' or 'sameDay'" });
      }

      console.log(`Sending ${type} reminder email to: ${email} for ${fullName}`);
      
      const { sendEventReminderEmail } = await import('./emailService');
      const emailSent = await sendEventReminderEmail(email, fullName, type as 'dayBefore' | 'sameDay');
      
      if (emailSent) {
        res.json({ 
          success: true, 
          message: `${type} reminder email sent successfully to ${email}`,
          recipient: email,
          reminderType: type
        });
      } else {
        res.status(500).json({ 
          success: false, 
          message: "Failed to send reminder email" 
        });
      }
    } catch (error) {
      console.error("Test reminder email error:", error);
      res.status(500).json({ 
        success: false, 
        message: "Failed to send reminder email" 
      });
    }
  });

  // Events management routes
  app.get("/api/events", async (req, res) => {
    try {
      const events = await storage.getActiveEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.get("/api/admin/events", requireAdmin, async (req, res) => {
    try {
      const events = await storage.getAllEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching admin events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.post("/api/admin/events", requireAdmin, async (req, res) => {
    try {
      const { title, description } = req.body;
      
      if (!title || !description) {
        return res.status(400).json({ message: "Title and description are required" });
      }

      const event = await storage.createEvent({ title, description });
      res.json({ success: true, event });
    } catch (error) {
      console.error("Error creating event:", error);
      res.status(500).json({ message: "Failed to create event" });
    }
  });

  app.patch("/api/admin/events/:id", requireAdmin, async (req, res) => {
    try {
      const eventId = parseInt(req.params.id);
      const { title, description, isActive } = req.body;

      const event = await storage.updateEvent(eventId, { title, description, isActive });
      res.json({ success: true, event });
    } catch (error) {
      console.error("Error updating event:", error);
      res.status(500).json({ message: "Failed to update event" });
    }
  });

  app.delete("/api/admin/events/:id", requireAdmin, async (req, res) => {
    try {
      const eventId = parseInt(req.params.id);
      await storage.deleteEvent(eventId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting event:", error);
      res.status(500).json({ message: "Failed to delete event" });
    }
  });

  // Admin logout
  app.post("/api/admin/logout", (req, res) => {
    if (req.session) {
      req.session.destroy((err) => {
        if (err) {
          console.error('Session destruction error:', err);
        }
      });
    }
    res.json({ success: true });
  });

  // Razorpay Webhook endpoint - for real-time payment notifications
  app.post("/api/webhooks/razorpay", async (req, res) => {
    try {
      console.log("🔔 Razorpay webhook received:", JSON.stringify(req.body, null, 2));
      
      // Verify webhook signature for security
      const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
      if (webhookSecret) {
        const receivedSignature = req.headers['x-razorpay-signature'] as string;
        if (!receivedSignature) {
          console.error("❌ Webhook signature missing");
          return res.status(400).json({ error: "Signature missing" });
        }

        // Verify webhook signature
        const body = JSON.stringify(req.body);
        const expectedSignature = crypto
          .createHmac('sha256', webhookSecret)
          .update(body)
          .digest('hex');

        if (receivedSignature !== expectedSignature) {
          console.error("❌ Invalid webhook signature");
          return res.status(400).json({ error: "Invalid signature" });
        }
      }

      // Process webhook event
      const { event, payload } = req.body;
      
      if (event === 'payment.captured') {
        const payment = payload.payment.entity;
        const orderId = payment.order_id;
        const paymentId = payment.id;
        const amount = payment.amount / 100; // Convert from paise to rupees

        console.log(`💰 Payment captured: ${paymentId} for order: ${orderId}`);

        // Find registration by order ID
        const registrations = await storage.getAllRegistrations();
        const registration = registrations.find(r => r.paymentOrderId === orderId);
        
        if (registration) {
          // Update registration status
          await storage.updateRegistrationPayment(registration.id, {
            paymentStatus: "paid",
            paymentGateway: "razorpay",
            paymentRef: paymentId,
            paidAt: new Date(),
          });

          // Send notifications
          try {
            const { sendRegistrationConfirmation } = await import('./notifications');
            const notificationResults = await sendRegistrationConfirmation(registration);
            console.log('✅ Webhook notification sent:', notificationResults);
          } catch (notificationError) {
            console.error('❌ Webhook notification failed:', notificationError);
          }

          console.log(`✅ Registration ${registration.id} updated via webhook`);
        } else {
          console.warn(`⚠️ Registration not found for order: ${orderId}`);
        }
      } else if (event === 'payment.failed') {
        const payment = payload.payment.entity;
        const orderId = payment.order_id;
        
        console.log(`❌ Payment failed for order: ${orderId}`);
        
        // Find and update registration to failed status
        const registrations = await storage.getAllRegistrations();
        const registration = registrations.find(r => r.paymentOrderId === orderId);
        
        if (registration) {
          await storage.updateRegistrationPayment(registration.id, {
            paymentStatus: "failed",
          });
        }
      }
      
      res.json({ status: "ok" });
    } catch (error) {
      console.error("❌ Webhook processing error:", error);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
