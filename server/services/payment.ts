import Razorpay from "razorpay";
import crypto from "crypto";

// Payment interfaces
export interface PaymentOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
}

export interface PaymentVerificationData {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

// Initialize Razorpay instance
let razorpay: Razorpay | null = null;

try {
  // Support both production and test keys
  const keyId = process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_TEST_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_TEST_KEY_SECRET;
  
  if (keyId && keySecret) {
    razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
    console.log("✅ Razorpay initialized successfully");
  } else {
    console.warn("⚠️ Razorpay credentials not found. Payment functionality will be disabled.");
  }
} catch (error) {
  console.error("❌ Failed to initialize Razorpay:", error);
}

/**
 * Create a Razorpay payment order
 * @param amount Amount in INR (will be converted to paise)
 * @param receipt Receipt/reference ID for the order
 * @returns Promise<PaymentOrder>
 */
export async function createPaymentOrder(amount: number, receipt: string): Promise<PaymentOrder> {
  if (!razorpay) {
    throw new Error("Payment service not configured. Please set up Razorpay credentials.");
  }

  try {
    console.log(`💰 Creating Razorpay order: ₹${amount} for receipt: ${receipt}`);
    
    const orderData = {
      amount: Math.round(Number(amount) * 100), // Convert to paise (INR smallest unit)
      currency: "INR",
      receipt,
      payment_capture: 1, // Auto-capture payments (1 = true)
    };

    const order = await razorpay.orders.create(orderData);

    console.log(`✅ Razorpay order created: ${order.id}`);
    
    return {
      id: order.id as string,
      amount: order.amount as number,
      currency: order.currency as string,
      receipt: (order.receipt as string) || receipt,
    };
  } catch (error) {
    console.error("❌ Razorpay order creation error:", error);
    throw new Error("Failed to create payment order");
  }
}

/**
 * Verify Razorpay payment signature
 * Critical for security - prevents payment fraud
 * @param orderId Razorpay order ID
 * @param paymentId Razorpay payment ID
 * @param signature Razorpay signature to verify
 * @returns Promise<boolean>
 */
export async function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string
): Promise<boolean> {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_TEST_KEY_SECRET;
    
    if (!keySecret) {
      console.error("❌ RAZORPAY_KEY_SECRET not found for signature verification");
      return false;
    }

    // Create verification body as per Razorpay documentation
    const body = orderId + "|" + paymentId;
    
    // Generate expected signature using HMAC SHA256
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(body.toString())
      .digest("hex");

    const isValid = expectedSignature === signature;
    
    console.log(`🔒 Payment signature verification: ${isValid ? 'VALID' : 'INVALID'}`);
    console.log(`   Order ID: ${orderId}`);
    console.log(`   Payment ID: ${paymentId}`);
    
    return isValid;
  } catch (error) {
    console.error("❌ Payment verification error:", error);
    return false;
  }
}

/**
 * Get Razorpay public key for frontend integration
 * @returns string | null
 */
export function getRazorpayPublicKey(): string | null {
  return process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_TEST_KEY_ID || null;
}

/**
 * Check if Razorpay is properly configured
 * @returns boolean
 */
export function isRazorpayConfigured(): boolean {
  return razorpay !== null;
}

/**
 * Fetch payment details from Razorpay
 * @param paymentId Razorpay payment ID
 * @returns Promise<any>
 */
export async function getPaymentDetails(paymentId: string): Promise<any> {
  if (!razorpay) {
    throw new Error("Payment service not configured");
  }

  try {
    const payment = await razorpay.payments.fetch(paymentId);
    return payment;
  } catch (error) {
    console.error("❌ Failed to fetch payment details:", error);
    throw new Error("Failed to fetch payment details");
  }
}