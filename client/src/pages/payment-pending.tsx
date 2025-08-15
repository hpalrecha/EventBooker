import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, ExternalLink, CheckCircle, AlertCircle } from "lucide-react";

export default function PaymentPending() {
  const [, setLocation] = useLocation();
  const [urlParams] = useState(() => new URLSearchParams(window.location.search));
  const registrationId = urlParams.get('reg');
  const ticketCode = urlParams.get('ticket');

  const handlePaymentRedirect = () => {
    // TODO: Replace with actual payment gateway URL provided by user
    const paymentUrl = "https://your-payment-gateway.com/pay"; // PLACEHOLDER
    window.open(paymentUrl, '_blank');
  };

  useEffect(() => {
    // Auto-redirect to payment after a short delay
    const timer = setTimeout(() => {
      handlePaymentRedirect();
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardContent className="p-8 text-center">
          <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="h-10 w-10 text-yellow-600" />
          </div>
          
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            Registration Saved!
          </h1>
          
          <p className="text-gray-600 mb-6">
            Your registration has been saved successfully. Please complete the payment to confirm your spot at Ignite – Youth Conclave.
          </p>

          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="text-sm text-gray-600 mb-2">Registration Details</div>
            <div className="text-lg font-bold text-gray-800">
              Registration ID: <span className="text-blue-600">{ticketCode}</span>
            </div>
          </div>

          <div className="space-y-4">
            <Button 
              onClick={handlePaymentRedirect}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3"
              data-testid="button-proceed-payment"
            >
              <ExternalLink className="mr-2 h-5 w-5" />
              Proceed to Payment
            </Button>

            <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                <span>Payment confirmation may take 1-2 business days</span>
              </div>
            </div>

            <div className="border-t pt-4">
              <p className="text-xs text-gray-500 mb-4">
                After payment, our team will manually verify and confirm your registration. 
                You will receive email and WhatsApp notifications once confirmed.
              </p>
              
              <Button 
                variant="outline" 
                onClick={() => setLocation("/")}
                data-testid="button-back-home"
              >
                Back to Home
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}