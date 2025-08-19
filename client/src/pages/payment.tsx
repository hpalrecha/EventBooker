import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, ArrowLeft, ExternalLink } from "lucide-react";
import PaymentIntegration from "@/components/payment-integration";

interface PaymentPageProps {
  registrationId?: string;
  amount?: number;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
}

export default function PaymentPage() {
  const [, setLocation] = useLocation();
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'success' | 'error'>('pending');
  const [registrationData, setRegistrationData] = useState<PaymentPageProps | null>(null);

  useEffect(() => {
    // Get registration data from localStorage or URL params
    const savedData = localStorage.getItem('registrationData');
    if (savedData) {
      setRegistrationData(JSON.parse(savedData));
    }
  }, []);

  const handlePaymentSuccess = () => {
    setPaymentStatus('success');
    // Clear saved registration data
    localStorage.removeItem('registrationData');
  };

  const handlePaymentError = (error: string) => {
    console.error('Payment failed:', error);
    setPaymentStatus('error');
  };

  if (paymentStatus === 'success') {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
            <CardTitle className="text-2xl text-green-700">Payment Successful!</CardTitle>
            <CardDescription>
              Your registration for Ignite - Youth Conclave is confirmed
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className="border-green-200 bg-green-50">
              <AlertDescription className="text-green-800">
                Registration confirmation and QR ticket have been sent to your email and WhatsApp.
              </AlertDescription>
            </Alert>
            
            <div className="space-y-2">
              <Button 
                onClick={() => setLocation('/')}
                className="w-full"
                data-testid="button-back-home"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
              
              <Button 
                variant="outline"
                onClick={() => window.open('https://rzp.io/rzp/WWJa3kO', '_blank')}
                className="w-full"
                data-testid="button-view-receipt"
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                View Payment Receipt
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!registrationData) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>No Registration Data</CardTitle>
            <CardDescription>
              Please complete registration first
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => setLocation('/')}
              className="w-full"
              data-testid="button-start-registration"
            >
              Start Registration
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-black mb-2">Complete Payment</h1>
          <p className="text-gray-600">Secure your spot at Ignite - Youth Conclave</p>
        </div>

        {/* Payment Component */}
        {registrationData.registrationId && (
          <PaymentIntegration
            registrationId={registrationData.registrationId}
            amount={registrationData.amount || 299}
            customerName={registrationData.customerName || ""}
            customerEmail={registrationData.customerEmail || ""}
            customerPhone={registrationData.customerPhone || ""}
            onSuccess={handlePaymentSuccess}
            onError={handlePaymentError}
          />
        )}

        {/* Back to Registration */}
        <div className="text-center">
          <Button
            variant="outline"
            onClick={() => setLocation('/')}
            data-testid="button-back-registration"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Registration
          </Button>
        </div>

        {/* Payment Error */}
        {paymentStatus === 'error' && (
          <Alert variant="destructive">
            <AlertDescription>
              Payment failed. Please try again or contact support if the issue persists.
            </AlertDescription>
          </Alert>
        )}

        {/* Security Notice */}
        <div className="text-center text-xs text-gray-500">
          <p>🔒 Payments are processed securely by Razorpay</p>
          <p>Your payment information is encrypted and protected</p>
        </div>
      </div>
    </div>
  );
}