// Razorpay direct checkout utility

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface RazorpayCheckoutOptions {
  registrationId: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  couponCode?: string;
  onSuccess: () => void;
  onError: (error: string) => void;
}

// Load Razorpay script dynamically
function loadRazorpayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Razorpay script'));
    document.head.appendChild(script);
  });
}

export async function openRazorpayCheckout(options: RazorpayCheckoutOptions) {
  const { registrationId, amount, customerName, customerEmail, customerPhone, couponCode, onSuccess, onError } = options;

  try {
    // Load Razorpay script
    await loadRazorpayScript();

    // Create payment order
    const orderResponse = await fetch('/api/create-payment-order', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ registrationId, amount, couponCode }),
    });

    if (!orderResponse.ok) {
      throw new Error(`Failed to create payment order: ${orderResponse.status}`);
    }

    const orderData = await orderResponse.json();

    if (!orderData.success) {
      throw new Error('Failed to create payment order');
    }

    // Handle free registration (₹0 total due to coupon)
    if (orderData.freeRegistration) {
      console.log('🎉 Free registration completed with coupon');
      onSuccess();
      return;
    }

    // Configure Razorpay checkout
    const razorpayOptions = {
      key: orderData.keyId,
      amount: orderData.amount,
      currency: orderData.currency,
      order_id: orderData.orderId,
      name: 'Ignite - Youth Conclave',
      description: 'Registration for JITO Youth Conclave',
      image: '/favicon.ico',
      prefill: {
        name: customerName,
        email: customerEmail,
        contact: customerPhone,
      },
      theme: {
        color: '#3B82F6', // Blue theme matching the website
      },
      handler: async function (response: any) {
        // Show success modal immediately when payment is successful
        onSuccess();
        
        // Verify payment in background (non-blocking)
        fetch('/api/confirm-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            registrationId: registrationId,
          }),
        }).then(verifyResponse => {
          if (!verifyResponse.ok) {
            console.error('Payment verification failed:', verifyResponse.status);
          }
        }).catch(error => {
          console.error('Payment verification error:', error);
        });
      },
      modal: {
        ondismiss: function () {
          onError('Payment cancelled by user');
        }
      }
    };

    // Open Razorpay checkout
    const razorpay = new window.Razorpay(razorpayOptions);
    razorpay.open();

  } catch (error) {
    console.error('Razorpay checkout error:', error);
    onError(error instanceof Error ? error.message : 'Payment initialization failed');
  }
}