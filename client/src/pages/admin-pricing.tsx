import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Save, Tag, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface PricingSettings {
  earlyBirdEnabled: boolean;
  earlyBirdPrice: number;
  regularPrice: number;
  couponsEnabled: boolean;
}

export default function AdminPricing() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [earlyBirdPrice, setEarlyBirdPrice] = useState<number>(1500);
  const [regularPrice, setRegularPrice] = useState<number>(2000);
  const [earlyBirdEnabled, setEarlyBirdEnabled] = useState<boolean>(false);
  const [couponsEnabled, setCouponsEnabled] = useState<boolean>(true);

  // Get current pricing settings
  const { data: pricingSettings, refetch } = useQuery<PricingSettings>({
    queryKey: ['pricing-settings'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/pricing');
      return response.json();
    }
  });

  // Update local state when data is fetched
  useEffect(() => {
    if (pricingSettings) {
      setEarlyBirdPrice(pricingSettings.earlyBirdPrice);
      setRegularPrice(pricingSettings.regularPrice);
      setEarlyBirdEnabled(pricingSettings.earlyBirdEnabled);
      setCouponsEnabled(pricingSettings.couponsEnabled);
    }
  }, [pricingSettings]);

  const updatePricingMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/pricing", {
        earlyBirdEnabled,
        earlyBirdPrice,
        regularPrice,
        couponsEnabled
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Pricing Updated",
        description: "Pricing settings have been successfully updated",
      });
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update pricing settings",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    updatePricingMutation.mutate();
  };

  const currentPrice = earlyBirdEnabled ? earlyBirdPrice : regularPrice;
  const savings = regularPrice - earlyBirdPrice;
  const savingsPercentage = Math.round((savings / regularPrice) * 100);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b-4 border-black px-6 py-4">
        <div className="flex items-center gap-4">
          <Button
            onClick={() => setLocation("/admin")}
            className="brutal-button-secondary"
            data-testid="button-back-to-admin"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            BACK TO ADMIN
          </Button>
          <h1 className="text-4xl text-display text-black" data-testid="heading-pricing-settings">
            PRICING SETTINGS
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6 space-y-8">
        {/* Current Price Display */}
        <div className="brutal-card p-8 text-center">
          <h2 className="text-3xl text-display text-black mb-4">CURRENT PRICING</h2>
          <div className="text-6xl text-bold text-black mb-4" data-testid="display-current-price">
            ₹{currentPrice.toLocaleString('en-IN')}
          </div>
          <div className="text-mono text-black/60 uppercase tracking-wide">
            {earlyBirdEnabled ? 'Early Bird Active' : 'Regular Pricing'}
          </div>
          {earlyBirdEnabled && (
            <div className="mt-4 text-hot-pink font-bold">
              Save ₹{savings} ({savingsPercentage}% OFF)
            </div>
          )}
        </div>

        {/* System Settings */}
        <Card className="brutal-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-display text-black">
              <Tag className="h-6 w-6 text-purple-500" />
              SYSTEM SETTINGS
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="coupons-toggle" className="text-mono font-bold text-black">
                  Enable Coupon Codes
                </Label>
                <p className="text-sm text-black/60">
                  Allow users to apply discount coupons during registration
                </p>
              </div>
              <Switch
                id="coupons-toggle"
                checked={couponsEnabled}
                onCheckedChange={setCouponsEnabled}
                data-testid="switch-coupons"
              />
            </div>
            
            <div className="bg-purple-50 border-4 border-purple-200 p-4 rounded-none">
              <div className="text-mono text-sm text-purple-800">
                <strong>Note:</strong> When enabled, users will see a coupon code field during registration. 
                Create and manage coupons using the "MANAGE COUPONS" button in the admin dashboard.
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pricing Controls */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Early Bird Settings */}
          <Card className="brutal-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-display text-black">
                <Tag className="h-6 w-6 text-orange-500" />
                EARLY BIRD PRICING
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <Label htmlFor="early-bird-toggle" className="text-mono font-bold text-black">
                  Enable Early Bird
                </Label>
                <Switch
                  id="early-bird-toggle"
                  checked={earlyBirdEnabled}
                  onCheckedChange={setEarlyBirdEnabled}
                  data-testid="switch-early-bird"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="early-bird-price" className="text-mono font-bold text-black">
                  Early Bird Price (₹)
                </Label>
                <Input
                  id="early-bird-price"
                  type="number"
                  value={earlyBirdPrice}
                  onChange={(e) => setEarlyBirdPrice(Number(e.target.value))}
                  className="h-12 border-4 border-black rounded-none text-mono font-bold text-lg"
                  data-testid="input-early-bird-price"
                />
              </div>

              <div className="bg-orange-50 border-4 border-orange-200 p-4 rounded-none">
                <div className="text-mono text-sm text-orange-800">
                  <strong>Preview:</strong> When enabled, users will see this discounted price with the regular price crossed out.
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Regular Price Settings */}
          <Card className="brutal-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-display text-black">
                <Zap className="h-6 w-6 text-blue-500" />
                REGULAR PRICING
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="regular-price" className="text-mono font-bold text-black">
                  Regular Price (₹)
                </Label>
                <Input
                  id="regular-price"
                  type="number"
                  value={regularPrice}
                  onChange={(e) => setRegularPrice(Number(e.target.value))}
                  className="h-12 border-4 border-black rounded-none text-mono font-bold text-lg"
                  data-testid="input-regular-price"
                />
              </div>

              <div className="bg-blue-50 border-4 border-blue-200 p-4 rounded-none">
                <div className="text-mono text-sm text-blue-800">
                  <strong>Note:</strong> This is the standard event registration fee. When early bird is disabled, only this price will be shown.
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-mono text-sm text-black/60 uppercase tracking-wide">Pricing Comparison</div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span className="text-mono text-black">Regular Price:</span>
                    <span className="font-bold">₹{regularPrice}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-mono text-black">Early Bird Price:</span>
                    <span className="font-bold text-orange-600">₹{earlyBirdPrice}</span>
                  </div>
                  <div className="flex justify-between border-t-2 border-black pt-1">
                    <span className="text-mono text-black font-bold">Savings:</span>
                    <span className="font-bold text-green-600">₹{savings} ({savingsPercentage}%)</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Preview Section */}
        <Card className="brutal-card">
          <CardHeader>
            <CardTitle className="text-display text-black">PREVIEW - HOW USERS WILL SEE PRICING</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 border-4 border-gray-200 p-8 rounded-none text-center">
              <div className="text-2xl font-bold mb-4">
                {earlyBirdEnabled ? (
                  <>
                    REGISTER NOW - ₹{earlyBirdPrice} 
                    <span className="text-lg line-through opacity-60 ml-2">₹{regularPrice}</span>
                  </>
                ) : (
                  <>REGISTER NOW - ₹{regularPrice}</>
                )}
              </div>
              <div className="text-mono text-black/60 uppercase tracking-wide">
                Limited Seats • {earlyBirdEnabled ? 'Early Bird Offer' : 'Regular Pricing'}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-center">
          <Button
            onClick={handleSave}
            disabled={updatePricingMutation.isPending}
            className="brutal-button px-16 py-4 text-xl"
            data-testid="button-save-pricing"
          >
            <Save className="mr-2 h-5 w-5" />
            {updatePricingMutation.isPending ? 'SAVING...' : 'SAVE PRICING SETTINGS'}
          </Button>
        </div>
      </div>
    </div>
  );
}