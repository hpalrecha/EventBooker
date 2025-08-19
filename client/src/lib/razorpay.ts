// Razorpay frontend integration utilities
declare global {
  interface Window {
    Razorpay: any;
  }
}

/**
 * Dynamically load Razorpay script
 * @returns Promise<any> Razorpay constructor
 */
export const loadRazorpay = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    // Return existing instance if already loaded
    if (window.Razorpay) {
      resolve(window.Razorpay);
      return;
    }
    
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      console.log("✅ Razorpay script loaded successfully");
      resolve(window.Razorpay);
    };
    script.onerror = () => {
      console.error("❌ Failed to load Razorpay script");
      reject(new Error("Failed to load Razorpay"));
    };
    document.head.appendChild(script);
  });
};

/**
 * Remove restrictive CSP headers that might block Razorpay
 * Call this before opening Razorpay checkout
 */
export const prepareForRazorpay = () => {
  try {
    // Remove any CSP meta tags that might block external scripts
    const cspMetas = document.querySelectorAll('meta[http-equiv="Content-Security-Policy"]');
    cspMetas.forEach(meta => {
      console.log("🔓 Removing restrictive CSP meta tag for Razorpay");
      meta.remove();
    });
  } catch (error) {
    console.warn("⚠️ Could not remove CSP headers:", error);
  }
};

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: any) => void;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, any>;
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
}

/**
 * Initialize and open Razorpay checkout
 * @param options Razorpay options
 * @returns Promise<void>
 */
export const initializeRazorpayCheckout = async (options: RazorpayOptions): Promise<void> => {
  try {
    // Prepare environment for Razorpay
    prepareForRazorpay();
    
    // Load Razorpay script
    const Razorpay = await loadRazorpay();
    
    // Create and open checkout
    const rzp = new Razorpay(options);
    rzp.open();
    
    console.log("🚀 Razorpay checkout opened");
  } catch (error) {
    console.error("❌ Razorpay initialization failed:", error);
    throw error;
  }
};