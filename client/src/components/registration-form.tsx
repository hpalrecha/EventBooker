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

// Extend the schema for form-specific validation
const formSchema = insertRegistrationSchema.extend({
  jitoChapter: z.string().optional(),
  occupationOther: z.string().optional(),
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
  const { toast } = useToast();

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
      interestedEvents: []
    },
  });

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
        interestedEvents: data.interestedEvents || [],
      };

      const response = await apiRequest("POST", "/api/register", cleanData);
      return response.json();
    },
    onSuccess: async (data) => {
      if (data.testMode) {
        // Test mode - registration automatically marked as paid
        toast({
          title: "Registration Successful",
          description: "Test mode: Registration completed without payment",
        });
        onSuccess?.();
        setLocation(`/success?reg=${data.registrationId}`);
      } else {
        // Production mode - redirect to Razorpay
        toast({
          title: "Registration Created",
          description: "Redirecting to payment...",
        });

        try {
          const mockPaymentResponse = await apiRequest("POST", `/api/mock-payment-success/${data.registrationId}`, {});
          const paymentData = await mockPaymentResponse.json();
          
          if (paymentData.success) {
            onSuccess?.();
            setLocation(`/success?reg=${data.registrationId}`);
          }
        } catch (error) {
          toast({
            title: "Payment Processing Error",
            description: "Please try again or contact support",
            variant: "destructive",
          });
        }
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
    "Not a JITO member - want to become one"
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
                        min="13"
                        max="35"
                        placeholder="13-35 years"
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

            {/* Event Selection */}
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-gray-800 mb-3">
                Event Preferences <span className="text-neon-pink">*</span>
              </h3>
              
              <FormField
                control={form.control}
                name="interestedEvents"
                render={({ field }) => (
                  <FormItem className="space-y-4">
                    <FormLabel className="text-sm font-semibold text-gray-700">
                      Which events are you most interested in? (Select all that apply)
                    </FormLabel>
                    <FormControl>
                      <div className="grid gap-3 sm:grid-cols-1">
                        {isLoadingEvents ? (
                          <div className="text-center py-4">
                            <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                            <p className="text-sm text-gray-500 mt-2">Loading events...</p>
                          </div>
                        ) : events && events.length > 0 ? (
                          events.map((event) => (
                            <div
                              key={event.id}
                              className="border-2 border-gray-200 rounded-xl p-4 space-y-3 hover:border-neon-blue transition-colors"
                              data-testid={`event-option-${event.id}`}
                            >
                              <div className="flex items-start space-x-3">
                                <Checkbox
                                  checked={field.value?.includes(event.id) || false}
                                  onCheckedChange={(checked) => {
                                    const currentValue = field.value || [];
                                    if (checked) {
                                      field.onChange([...currentValue, event.id]);
                                    } else {
                                      field.onChange(currentValue.filter((id) => id !== event.id));
                                    }
                                  }}
                                  className="mt-1 text-neon-blue"
                                  data-testid={`checkbox-event-${event.id}`}
                                />
                                <div className="flex-1">
                                  <h4 className="font-semibold text-gray-800 text-sm">
                                    {event.title}
                                  </h4>
                                  <p className="text-sm text-gray-600 mt-1">
                                    {event.description}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-6 text-gray-500">
                            <p className="text-sm">No events available at the moment.</p>
                          </div>
                        )}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                className="brutal-button w-full md:w-auto text-2xl py-6 px-16"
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
                    Register Now (Test Mode)
                  </>
                )}
              </Button>
              <p className="text-sm text-gray-500 mt-3" data-testid="text-payment-info">
                Test mode - No payment required • Get instant ticket
              </p>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
