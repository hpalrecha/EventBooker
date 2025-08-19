import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, CreditCard } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { initializeRazorpayCheckout } from "@/lib/razorpay";

interface PaymentIntegrationProps {
  registrationId: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  onSuccess: () => void;
  onError?: (error: string) => void;
}

export default function PaymentIntegration({
  registrationId,
  amount,
  customerName,
  customerEmail,
  customerPhone,
  onSuccess,
  onError
}: PaymentIntegrationProps) {
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Create payment order mutation
  const createOrderMutation = useMutation({
    mutationFn: async (): Promise<any> => {
      const response = await fetch('/api/create-payment-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ registrationId, amount }),
      });
      
      if (!response.ok) {
        throw new Error(`Failed to create payment order: ${response.status}`);
      }
      
      return response.json();
    },
    onError: (error: any) => {
      const errorMessage = error?.message || "Failed to create payment order";
      setPaymentError(errorMessage);
      onError?.(errorMessage);
    }
  });

  // Confirm payment mutation
  const confirmPaymentMutation = useMutation({
    mutationFn: async (paymentData: {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
      registrationId: string;
    }): Promise<any> => {
      const response = await fetch('/api/confirm-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentData),
      });
      
      if (!response.ok) {
        throw new Error(`Payment confirmation failed: ${response.status}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/dashboard'] });
      onSuccess();
    },
    onError: (error: any) => {
      const errorMessage = error?.message || "Payment verification failed";
      setPaymentError(errorMessage);
      onError?.(errorMessage);
    }
  });

  const handlePayment = async () => {
    try {
      setPaymentError(null);
      
      // Create payment order
      const orderData = await createOrderMutation.mutateAsync();
      
      if (!orderData.success) {
        throw new Error("Failed to create payment order");
      }

      // Load Razorpay script and initialize payment
      await initializeRazorpayCheckout({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Ignite - Youth Conclave",
        description: `Registration for ${customerName}`,
        order_id: orderData.orderId,
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          // Payment successful - verify with backend
          await confirmPaymentMutation.mutateAsync({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            registrationId
          });
        },
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone
        },
        theme: {
          color: "#00D9FF" // Electric blue theme
        },
        modal: {
          ondismiss: () => {
            console.log("Payment modal dismissed");
          }
        }
      });
      
    } catch (error: any) {
      const errorMessage = error?.message || "Payment initialization failed";
      setPaymentError(errorMessage);
      onError?.(errorMessage);
    }
  };

  const isLoading = createOrderMutation.isPending || confirmPaymentMutation.isPending;

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="text-center">Complete Payment</CardTitle>
        <CardDescription className="text-center">
          Amount: ₹{amount}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {paymentError && (
          <Alert variant="destructive">
            <AlertDescription>{paymentError}</AlertDescription>
          </Alert>
        )}
        
        <div className="text-center">
          <Button
            onClick={handlePayment}
            disabled={isLoading}
            className="w-full brutal-button"
            data-testid="button-pay-now"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <CreditCard className="mr-2 h-4 w-4" />
                Pay ₹{amount}
              </>
            )}
          </Button>
        </div>

        <div className="text-xs text-gray-500 text-center">
          <p>Secure payment powered by Razorpay</p>
          <p>Your payment information is encrypted and secure</p>
        </div>
      </CardContent>
    </Card>
  );
}