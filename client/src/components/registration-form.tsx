import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertRegistrationSchema, type InsertRegistration, type Event } from "@shared/schema";
import { z } from "zod";
import PaymentSuccessModal from "./payment-success-modal";

// Extend the schema for form-specific validation
const formSchema = insertRegistrationSchema.extend({
  jitoChapter: z.string().optional(),
  occupationOther: z.string().optional(),
  couponCode: z.string().optional(),
}).refine((data) => {
  // Require jitoChapter if "Any other chapter" is selected
  if (data.jitoMemberStatus === "Any other chapter" && !data.jitoChapter?.trim()) {
    return false;
  }
  return true;
}, {
  message: "Chapter name is required when selecting 'Any other chapter'",
  path: ["jitoChapter"]
}).refine((data) => {
  // Require occupationOther if "Others" is selected
  if (data.occupation === "Others" && !data.occupationOther?.trim()) {
    return false;
  }
  return true;
}, {
  message: "Please specify your occupation",
  path: ["occupationOther"]
});

type FormData = z.infer<typeof formSchema>;

interface RegistrationFormProps {
  onSuccess?: () => void;
}

interface BookingStatus {
  enabled: boolean;
}

export default function RegistrationForm({ onSuccess }: RegistrationFormProps) {
  const [, setLocation] = useLocation();
  const [showChapterInput, setShowChapterInput] = useState(false);
  const [showOccupationOther, setShowOccupationOther] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successData, setSuccessData] = useState<{
    ticketCode?: string;
    customerName?: string;
    customerEmail?: string;
  }>({});
  const [couponValidation, setCouponValidation] = useState<{
    valid: boolean;
    loading: boolean;
    error?: string;
    discountAmount?: number;
    originalPrice?: number;
    finalPrice?: number;
    coupon?: any;
  }>({ valid: false, loading: false });
  const { toast } = useToast();
  
  // Get current pricing
  const { data: pricing } = useQuery({
    queryKey: ['/api/pricing'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/pricing');
      return response.json();
    }
  });

  // Check booking status
  const { data: bookingStatus, isLoading: isLoadingStatus } = useQuery<BookingStatus>({
    queryKey: ['booking-status'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/booking-status');
      return response.json();
    }
  });

  // Get active events for selection
  const { data: events, isLoading: isLoadingEvents } = useQuery<Event[]>({
    queryKey: ['events'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/events');
      return response.json();
    }
  });

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      age: 18,
      gender: "",
      whatsapp: "",
      email: "",
      jitoMemberStatus: "",
      jitoChapter: "",
      occupation: "",
      occupationOther: "",
      motivations: [],
      accommodation: false,
      interestedEvents: [4],
      couponCode: ""
    },
  });

  // Coupon validation mutation
  const validateCouponMutation = useMutation({
    mutationFn: async (code: string) => {
      const response = await apiRequest("POST", "/api/validate-coupon", { code });
      return response.json();
    },
    onSuccess: (data) => {
      setCouponValidation({
        valid: true,
        loading: false,
        discountAmount: data.discountAmount,
        originalPrice: data.originalPrice,
        finalPrice: data.finalPrice,
        coupon: data.coupon
      });
      toast({
        title: "Coupon Applied!",
        description: `You saved ₹${data.discountAmount}. New price: ₹${data.finalPrice}`,
      });
    },
    onError: (error: any) => {
      setCouponValidation({
        valid: false,
        loading: false,
        error: error.message || "Invalid coupon code"
      });
      toast({
        title: "Invalid Coupon",
        description: error.message || "Please check your coupon code",
        variant: "destructive",
      });
    }
  });

  // Handle coupon code validation
  const handleValidateCoupon = () => {
    const couponCode = form.getValues('couponCode');
    if (!couponCode?.trim()) {
      setCouponValidation({ valid: false, loading: false, error: "Enter a coupon code" });
      return;
    }

    setCouponValidation({ valid: false, loading: true });
    validateCouponMutation.mutate(couponCode.trim());
  };

  // Calculate final payment amount
  const getFinalPaymentAmount = () => {
    const basePrice = pricing?.earlyBirdEnabled ? pricing?.earlyBirdPrice : pricing?.regularPrice || 299;
    if (couponValidation.valid && couponValidation.finalPrice !== undefined) {
      return couponValidation.finalPrice;
    }
    return basePrice;
  };

  const registerMutation = useMutation({
    mutationFn: async (data: FormData) => {
      // Clean up the data before sending
      const cleanData: InsertRegistration = {
        fullName: data.fullName,
        age: data.age,
        gender: data.gender,
        whatsapp: data.whatsapp,
        email: data.email,
        jitoMemberStatus: data.jitoMemberStatus,
        jitoChapter: data.jitoMemberStatus === "Any other chapter" ? data.jitoChapter : undefined,
        occupation: data.occupation,
        occupationOther: data.occupation === "Others" ? data.occupationOther : undefined,
        motivations: data.motivations,
        accommodation: data.accommodation,
        interestedEvents: [],
      };

      const response = await apiRequest("POST", "/api/register", cleanData);
      return response.json();
    },
    onSuccess: async (data) => {
      if (data.redirectToPayment) {
        // Registration saved, open Razorpay checkout directly
        toast({
          title: "Registration Saved",
          description: `Registration ID: ${data.ticketCode}. Opening payment...`,
        });
        
        // Import and trigger payment component directly
        const { openRazorpayCheckout } = await import('@/lib/razorpay-utils');
        
        try {
          await openRazorpayCheckout({
            registrationId: data.registrationId,
            amount: getFinalPaymentAmount(),
            customerName: form.getValues('fullName'),
            customerEmail: form.getValues('email'),
            customerPhone: form.getValues('whatsapp'),
            couponCode: couponValidation.valid ? form.getValues('couponCode') : undefined,
            onSuccess: () => {
              // Show big success modal instead of small toast
              setSuccessData({
                ticketCode: data.ticketCode,
                customerName: form.getValues('fullName'),
                customerEmail: form.getValues('email')
              });
              setShowSuccessModal(true);
              onSuccess?.();
            },
            onError: (error: string) => {
              toast({
                title: "Payment Failed",
                description: error,
                variant: "destructive",
              });
            }
          });
        } catch (error) {
          console.error('Direct payment failed:', error);
          toast({
            title: "Payment Error",
            description: "Unable to open payment gateway. Please try again.",
            variant: "destructive",
          });
        }
      } else {
        // Fallback for any other response
        toast({
          title: "Registration Completed",
          description: data.message,
        });
        onSuccess?.();
        setLocation(`/success?reg=${data.registrationId}`);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Registration Failed",
        description: error.message || "Please check your details and try again",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    registerMutation.mutate(data);
  };

  const jitoMemberStatuses = [
    "Member of JITO Bangalore North",
    "Member of JITO Bangalore South", 
    "Any other chapter",
    "Not a JITO member - want to become one!"
  ];

  const occupations = [
    "Student",
    "Entrepreneur", 
    "Professional",
    "Home Maker",
    "Others"
  ];

  const motivationOptions = [
    "Networking",
    "Entrepreneurship",
    "Personal Growth", 
    "Community Service",
    "Mentorship"
  ];

  // Show loading or booking closed message
  if (isLoadingStatus) {
    return (
      <Card className="bg-white rounded-3xl shadow-2xl border-2 border-transparent bg-gradient-to-br from-white to-gray-50">
        <CardContent className="p-8 md:p-12 text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Checking booking status...</p>
        </CardContent>
      </Card>
    );
  }

  if (bookingStatus && !bookingStatus.enabled) {
    return (
      <Card className="bg-white rounded-3xl shadow-2xl border-2 border-red-200 bg-gradient-to-br from-white to-red-50">
        <CardContent className="p-8 md:p-12 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CreditCard className="h-8 w-8 text-red-500" />
          </div>
          <h3 className="text-2xl font-bold text-red-600 mb-4" data-testid="heading-booking-closed">
            BOOKING CLOSED
          </h3>
          <p className="text-red-700 mb-6">
            Registration for Ignite – Youth Conclave is currently closed. Please check back later or contact the organizers for more information.
          </p>
          <Alert className="bg-red-50 border-red-200">
            <AlertDescription className="text-red-700">
              <strong>Event Date:</strong> September 7, 2025 at TRIPURA VASINI, PALACE GROUNDS<br/>
              <strong>For inquiries:</strong> Contact JITO Bangalore North
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white rounded-3xl shadow-2xl border-2 border-transparent bg-gradient-to-br from-white to-gray-50">
      <CardContent className="p-8 md:p-12">
        <h3 className="text-2xl font-bold text-gray-800 mb-8 text-center" data-testid="heading-registration-form">
          Registration Form — Personal Details
        </h3>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Full Name */}
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold text-gray-700">
                    Full Name <span className="text-neon-pink">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter your full name"
                      className="h-12 border-2 border-gray-200 rounded-xl focus:border-neon-blue"
                      data-testid="input-full-name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Age and Gender */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-gray-700">
                      Age <span className="text-neon-pink">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="18"
                        max="36"
                        placeholder="18-36 years"
                        className="h-12 border-2 border-gray-200 rounded-xl focus:border-neon-blue"
                        data-testid="input-age"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-gray-700">
                      Gender <span className="text-neon-pink">*</span>
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="h-12 border-2 border-gray-200 rounded-xl focus:border-neon-blue" data-testid="select-gender">
                          <SelectValue placeholder="Select Gender" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Contact and Email */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="whatsapp"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-gray-700">
                      Contact Number (WhatsApp) <span className="text-neon-pink">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="tel"
                        placeholder="9xxxxxxxxx"
                        className="h-12 border-2 border-gray-200 rounded-xl focus:border-neon-blue"
                        data-testid="input-whatsapp"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold text-gray-700">
                      Email Address <span className="text-neon-pink">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="your.email@example.com"
                        className="h-12 border-2 border-gray-200 rounded-xl focus:border-neon-blue"
                        data-testid="input-email"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* JITO Membership Status */}
            <FormField
              control={form.control}
              name="jitoMemberStatus"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel className="text-sm font-semibold text-gray-700">
                    Are you a JITO member? <span className="text-neon-pink">*</span>
                  </FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={(value) => {
                        field.onChange(value);
                        setShowChapterInput(value === "Any other chapter");
                      }}
                      defaultValue={field.value}
                      className="space-y-3"
                    >
                      {jitoMemberStatuses.map((status) => (
                        <div key={status} className="flex items-center space-x-2">
                          <RadioGroupItem 
                            value={status} 
                            id={status}
                            className="text-neon-blue"
                            data-testid={`radio-jito-${status.replace(/\s+/g, '-').toLowerCase()}`}
                          />
                          <Label htmlFor={status} className="cursor-pointer">
                            {status}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Chapter Input (conditional) */}
            {showChapterInput && (
              <FormField
                control={form.control}
                name="jitoChapter"
                render={({ field }) => (
                  <FormItem className="ml-6">
                    <FormControl>
                      <Input
                        placeholder="Chapter Name"
                        className="h-12 border-2 border-gray-200 rounded-xl focus:border-neon-blue"
                        data-testid="input-jito-chapter"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Current Occupation */}
            <FormField
              control={form.control}
              name="occupation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold text-gray-700">
                    Current Occupation <span className="text-neon-pink">*</span>
                  </FormLabel>
                  <Select 
                    onValueChange={(value) => {
                      field.onChange(value);
                      setShowOccupationOther(value === "Others");
                    }} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="h-12 border-2 border-gray-200 rounded-xl focus:border-neon-blue" data-testid="select-occupation">
                        <SelectValue placeholder="Select Occupation" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {occupations.map((occupation) => (
                        <SelectItem key={occupation} value={occupation}>
                          {occupation === "Others" ? "Others (Please specify)" : occupation}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Occupation Other (conditional) */}
            {showOccupationOther && (
              <FormField
                control={form.control}
                name="occupationOther"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="Please specify your occupation"
                        className="h-12 border-2 border-gray-200 rounded-xl focus:border-neon-blue"
                        data-testid="input-occupation-other"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {/* Motivations */}
            <FormField
              control={form.control}
              name="motivations"
              render={() => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel className="text-sm font-semibold text-gray-700">
                      Why are you keen to attend the Youth Conclave? <span className="text-neon-pink">*</span>
                    </FormLabel>
                    <p className="text-sm text-gray-500 mt-1">(Choose at least one)</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {motivationOptions.map((motivation) => (
                      <FormField
                        key={motivation}
                        control={form.control}
                        name="motivations"
                        render={({ field }) => {
                          return (
                            <FormItem
                              key={motivation}
                              className="flex flex-row items-start space-x-3 space-y-0"
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(motivation)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...field.value, motivation])
                                      : field.onChange(
                                          field.value?.filter(
                                            (value) => value !== motivation
                                          )
                                        );
                                  }}
                                  className="text-neon-blue"
                                  data-testid={`checkbox-motivation-${motivation.toLowerCase().replace(/\s+/g, '-')}`}
                                />
                              </FormControl>
                              <FormLabel className="text-sm font-normal cursor-pointer">
                                {motivation}
                              </FormLabel>
                            </FormItem>
                          );
                        }}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />



            {/* Accommodation */}
            <FormField
              control={form.control}
              name="accommodation"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel className="text-sm font-semibold text-gray-700">
                    Do you require accommodation? <span className="text-neon-pink">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="space-y-3">
                      <RadioGroup
                        onValueChange={(value) => field.onChange(value === "true")}
                        defaultValue={field.value ? "true" : "false"}
                        className="flex space-x-6"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem 
                            value="true" 
                            id="accommodation-yes"
                            className="text-neon-blue"
                            data-testid="radio-accommodation-yes"
                          />
                          <Label htmlFor="accommodation-yes" className="cursor-pointer">Yes</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem 
                            value="false" 
                            id="accommodation-no"
                            className="text-neon-blue"
                            data-testid="radio-accommodation-no"
                          />
                          <Label htmlFor="accommodation-no" className="cursor-pointer">No</Label>
                        </div>
                      </RadioGroup>
                      {field.value && (
                        <p className="text-sm text-orange-600 font-medium">
                          Accommodation at your own cost
                        </p>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Coupon Code Section */}
            {pricing?.couponsEnabled && (
              <div className="space-y-4 p-4 rounded-lg bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-orange-200">
                <h3 className="text-lg font-bold text-gray-800">Have a Coupon Code?</h3>
                <div className="flex gap-2">
                  <FormField
                    control={form.control}
                    name="couponCode"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <Input
                            placeholder="Enter coupon code"
                            className="h-12 border-2 border-orange-300 rounded-xl focus:border-orange-500 uppercase"
                            data-testid="input-coupon-code"
                            {...field}
                            onChange={(e) => {
                              field.onChange(e.target.value.toUpperCase());
                              setCouponValidation({ valid: false, loading: false });
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="button"
                    onClick={handleValidateCoupon}
                    disabled={couponValidation.loading}
                    className="h-12 px-6 bg-orange-500 hover:bg-orange-600 text-white rounded-xl"
                    data-testid="button-validate-coupon"
                  >
                    {couponValidation.loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Apply"
                    )}
                  </Button>
                </div>
                
                {/* Coupon validation feedback */}
                {couponValidation.valid && (
                  <Alert className="bg-green-50 border-green-200">
                    <AlertDescription className="text-green-800">
                      ✅ Coupon applied! You saved ₹{couponValidation.discountAmount}
                    </AlertDescription>
                  </Alert>
                )}
                
                {couponValidation.error && (
                  <Alert className="bg-red-50 border-red-200">
                    <AlertDescription className="text-red-800">
                      ❌ {couponValidation.error}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}

            {/* Price Summary */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-lg p-4">
              <h3 className="text-lg font-bold text-gray-800 mb-2">Price Summary</h3>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Event Ticket:</span>
                  <span>₹{pricing?.earlyBirdEnabled ? pricing?.earlyBirdPrice : pricing?.regularPrice || 299}</span>
                </div>
                {couponValidation.valid && couponValidation.discountAmount && couponValidation.discountAmount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Coupon Discount:</span>
                    <span>-₹{couponValidation.discountAmount}</span>
                  </div>
                )}
                <div className="border-t pt-1 flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span className="text-blue-600">₹{getFinalPaymentAmount()}</span>
                </div>
              </div>
            </div>

            {/* Error Display */}
            {registerMutation.error && (
              <Alert variant="destructive" data-testid="alert-registration-error">
                <AlertDescription>
                  {registerMutation.error?.message || "Registration failed. Please try again."}
                </AlertDescription>
              </Alert>
            )}

            {/* Submit Button */}
            <div className="text-center pt-8 pb-4">
              <Button
                type="submit"
                disabled={registerMutation.isPending}
                className="brutal-button w-full md:w-auto"
                data-testid="button-register-submit"
              >
                {registerMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="mr-2 h-5 w-5" />
                    REGISTER NOW
                  </>
                )}
              </Button>

            </div>
          </form>
        </Form>
      </CardContent>
      
      {/* Payment Success Modal */}
      <PaymentSuccessModal
        isOpen={showSuccessModal}
        onClose={() => {
          setShowSuccessModal(false);
          setLocation("/success");
        }}
        ticketCode={successData.ticketCode}
        customerName={successData.customerName}
        customerEmail={successData.customerEmail}
      />
    </Card>
  );
}
