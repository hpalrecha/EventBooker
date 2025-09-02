import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  QrCode, 
  Download, 
  FileText, 
  Users, 
  CreditCard, 
  UserCheck, 
  IndianRupee,
  Search,
  LogOut,
  ArrowLeft,
  Hotel,
  Mail,
  MessageSquare,
  Settings,
  ChevronLeft,
  ChevronRight,
  Power,
  PowerOff,
  Tag,
  Zap,
  Calendar
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Registration } from "@shared/schema";

interface DashboardData {
  stats: {
    totalRegistrations: number;
    paidRegistrations: number;
    checkedIn: number;
    revenue: number;
  };
  registrations: Registration[];
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalRegistrations: number;
    limit: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

interface BookingStatus {
  enabled: boolean;
}

interface PricingSettings {
  earlyBirdEnabled: boolean;
  earlyBirdPrice: number;
  regularPrice: number;
}

export default function Admin() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [checkinFilter, setCheckinFilter] = useState("all");
  const [accommodationDialog, setAccommodationDialog] = useState<{open: boolean, registration: Registration | null}>({open: false, registration: null});
  const [accommodationDetails, setAccommodationDetails] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(25);
  const { toast } = useToast();

  // Booking status query
  const { data: bookingStatus, refetch: refetchBookingStatus } = useQuery<BookingStatus>({
    queryKey: ['booking-status'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/booking-status');
      return response.json();
    }
  });

  // Pricing settings query
  const { data: pricingSettings, refetch: refetchPricing } = useQuery<PricingSettings>({
    queryKey: ['pricing-settings'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/pricing');
      return response.json();
    }
  });

  const { data, isLoading, refetch } = useQuery<DashboardData>({
    queryKey: ['admin-dashboard', searchTerm, paymentFilter, checkinFilter, currentPage, pageSize],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (paymentFilter !== 'all') params.append('paymentStatus', paymentFilter);
      if (checkinFilter !== 'all') params.append('checkedIn', checkinFilter === 'true' ? 'true' : 'false');
      params.append('page', currentPage.toString());
      params.append('limit', pageSize.toString());
      
      const url = `/api/admin/dashboard${params.toString() ? '?' + params.toString() : ''}`;
      try {
        const response = await apiRequest('GET', url);
        return response.json();
      } catch (error: any) {
        if (error.message === "Unauthorized") {
          setLocation('/admin/login');
          throw new Error("Session expired");
        }
        throw error;
      }
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/admin/logout", {}),
    onSuccess: () => {
      toast({
        title: "Logged out successfully",
        description: "You have been logged out of the admin dashboard",
      });
      setLocation("/admin/login");
    },
  });

  const downloadCSV = () => {
    window.open('/api/export/csv', '_blank');
    toast({
      title: "CSV Export",
      description: "Your CSV file is being downloaded",
    });
  };

  const downloadAllBadges = () => {
    window.open('/api/badges.pdf', '_blank');
    toast({
      title: "Badges Download",
      description: "All badges PDF is being generated and downloaded",
    });
  };

  const allocateAccommodationMutation = useMutation({
    mutationFn: (data: {registrationId: string, details: string}) => 
      apiRequest("POST", "/api/allocate-accommodation", data),
    onSuccess: () => {
      toast({
        title: "Accommodation Allocated",
        description: "Participant has been notified via email and WhatsApp",
      });
      setAccommodationDialog({open: false, registration: null});
      setAccommodationDetails("");
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "Allocation Failed",
        description: error.message || "Failed to allocate accommodation",
        variant: "destructive",
      });
    },
  });

  const toggleBookingMutation = useMutation({
    mutationFn: (enabled: boolean) => 
      apiRequest("POST", "/api/toggle-booking", { enabled }),
    onSuccess: async (response: any) => {
      const data = await response.json();
      toast({
        title: data.enabled ? "Booking Opened" : "Booking Closed",
        description: data.enabled 
          ? "Registration form is now accepting new bookings" 
          : "Registration form is now closed for new bookings",
      });
      refetchBookingStatus();
    },
    onError: (error: any) => {
      toast({
        title: "Toggle Failed",
        description: error.message || "Failed to toggle booking status",
        variant: "destructive",
      });
    },
  });

  const toggleEarlyBirdMutation = useMutation({
    mutationFn: (enabled: boolean) => 
      apiRequest("POST", "/api/toggle-early-bird", { enabled }),
    onSuccess: async (response: any) => {
      const data = await response.json();
      toast({
        title: data.enabled ? "Early Bird Enabled" : "Early Bird Disabled",
        description: data.enabled 
          ? "Users will now see discounted early bird pricing" 
          : "Users will now see regular pricing",
      });
      refetchPricing();
    },
    onError: (error: any) => {
      toast({
        title: "Toggle Failed",
        description: error.message || "Failed to toggle early bird pricing",
        variant: "destructive",
      });
    },
  });

  const handleAllocateAccommodation = () => {
    if (accommodationDialog.registration && accommodationDetails.trim()) {
      allocateAccommodationMutation.mutate({
        registrationId: accommodationDialog.registration.id,
        details: accommodationDetails.trim()
      });
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "—";
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <div className="px-3 py-1 bg-neon-green text-black text-mono text-xs font-bold uppercase" data-testid={`status-paid`}>PAID</div>;
      case 'pending':
        return <div className="px-3 py-1 bg-cyber-yellow text-black text-mono text-xs font-bold uppercase" data-testid={`status-pending`}>PENDING</div>;
      case 'payment_confirmation_pending':
        return <div className="px-3 py-1 bg-orange-400 text-black text-mono text-xs font-bold uppercase" data-testid={`status-payment-confirmation-pending`}>PAYMENT CONFIRMATION PENDING</div>;
      case 'failed':
        return <div className="px-3 py-1 bg-hot-pink text-white text-mono text-xs font-bold uppercase" data-testid={`status-failed`}>FAILED</div>;
      case 'refunded':
        return <div className="px-3 py-1 bg-purple-500 text-white text-mono text-xs font-bold uppercase" data-testid={`status-refunded`}>REFUNDED</div>;
      default:
        return <div className="px-3 py-1 bg-gray-200 text-black text-mono text-xs font-bold uppercase" data-testid={`status-unknown`}>{status}</div>;
    }
  };

  // Payment status update mutation
  const updatePaymentStatusMutation = useMutation({
    mutationFn: async ({ id, paymentStatus }: { id: string; paymentStatus: string }) => {
      const response = await apiRequest("PUT", `/api/admin/registrations/${id}/payment-status`, { paymentStatus });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Payment Status Updated",
        description: "Payment status has been updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['admin', 'registrations'] });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update payment status",
        variant: "destructive",
      });
    },
  });

  const handlePaymentStatusUpdate = (id: string, newStatus: string) => {
    updatePaymentStatusMutation.mutate({ id, paymentStatus: newStatus });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center noise-texture" data-testid="loading-admin">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-electric-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-mono text-black/80 uppercase tracking-wider">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 noise-texture">
      {/* Brutalist Header */}
      <div className="bg-white border-b-4 border-black">
        <div className="accent-bar"></div>
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0">
            <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-6">
              <Button 
                onClick={() => setLocation('/')} 
                className="brutal-button-secondary w-full md:w-auto"
                data-testid="button-back-home-admin-dashboard"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                HOME
              </Button>
              <div className="flex items-center space-x-4">
                <h1 className="text-2xl md:text-4xl text-display text-black" data-testid="heading-admin-dashboard">ADMIN DASHBOARD</h1>
                <div className="w-2 h-8 bg-electric-blue"></div>
              </div>
            </div>
            <div className="flex flex-col md:flex-row items-stretch md:items-center space-y-2 md:space-y-0 md:space-x-4">
              <Button 
                onClick={() => setLocation("/admin/scan")}
                className="brutal-button w-full md:w-auto"
                data-testid="button-scan-checkin"
              >
                <QrCode className="mr-2 h-4 w-4" />
                SCAN & CHECK-IN
              </Button>
              <Button 
                onClick={() => setLocation("/admin/settings")}
                className="brutal-button-secondary w-full md:w-auto"
                data-testid="button-admin-settings"
              >
                <Settings className="mr-2 h-4 w-4" />
                SETTINGS
              </Button>
              <Button 
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
                className="brutal-button-secondary w-full md:w-auto"
                data-testid="button-admin-logout"
              >
                <LogOut className="mr-2 h-4 w-4" />
                LOGOUT
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 md:p-6">
        {/* Stats Cards - Brutalist */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
          <div className="brutal-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-mono text-sm text-black/60 uppercase tracking-wide mb-2">Total Registrations</p>
                <p className="text-4xl text-bold text-black" data-testid="stat-total-registrations">
                  {data?.stats.totalRegistrations || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-electric-blue flex items-center justify-center">
                <Users className="text-white text-xl" />
              </div>
            </div>
          </div>

          <div className="brutal-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-mono text-sm text-black/60 uppercase tracking-wide mb-2">Paid</p>
                <p className="text-4xl text-bold text-black" data-testid="stat-paid-registrations">
                  {data?.stats.paidRegistrations || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-neon-green flex items-center justify-center">
                <CreditCard className="text-black text-xl" />
              </div>
            </div>
          </div>

          <div className="brutal-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-mono text-sm text-black/60 uppercase tracking-wide mb-2">Checked In</p>
                <p className="text-4xl text-bold text-black" data-testid="stat-checked-in">
                  {data?.stats.checkedIn || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-hot-pink flex items-center justify-center">
                <UserCheck className="text-white text-xl" />
              </div>
            </div>
          </div>

          <div className="brutal-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-mono text-sm text-black/60 uppercase tracking-wide mb-2">Revenue</p>
                <p className="text-4xl text-bold text-black" data-testid="stat-revenue">
                  ₹{data?.stats.revenue?.toLocaleString('en-IN') || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-cyber-yellow flex items-center justify-center">
                <IndianRupee className="text-black text-xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Actions - Brutalist */}
        <div className="brutal-card p-6 mb-8">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
            <div className="flex flex-wrap gap-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-black/60 h-5 w-5" />
                <Input
                  placeholder="Search by name, email, phone..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-12 w-64 h-12 border-4 border-black rounded-none text-mono font-bold"
                  data-testid="input-search-registrations"
                />
              </div>
              
              <Select value={paymentFilter} onValueChange={(value) => {
                setPaymentFilter(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="w-48 h-12 border-4 border-black rounded-none text-mono font-bold" data-testid="select-payment-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ALL PAYMENT STATUS</SelectItem>
                  <SelectItem value="paid">PAID</SelectItem>
                  <SelectItem value="pending">PENDING</SelectItem>
                  <SelectItem value="failed">FAILED</SelectItem>
                </SelectContent>
              </Select>

              <Select value={checkinFilter} onValueChange={(value) => {
                setCheckinFilter(value);
                setCurrentPage(1);
              }}>
                <SelectTrigger className="w-48 h-12 border-4 border-black rounded-none text-mono font-bold" data-testid="select-checkin-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">ALL CHECK-IN STATUS</SelectItem>
                  <SelectItem value="true">CHECKED IN</SelectItem>
                  <SelectItem value="false">NOT CHECKED IN</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-4 flex-wrap">
              <Button 
                onClick={() => toggleBookingMutation.mutate(!bookingStatus?.enabled)}
                disabled={toggleBookingMutation.isPending}
                className={bookingStatus?.enabled ? "brutal-button bg-green-500 hover:bg-green-600 text-white" : "brutal-button bg-red-500 hover:bg-red-600 text-white"}
                data-testid="button-toggle-booking"
              >
                {bookingStatus?.enabled ? (
                  <>
                    <PowerOff className="mr-2 h-4 w-4" />
                    CLOSE BOOKING
                  </>
                ) : (
                  <>
                    <Power className="mr-2 h-4 w-4" />
                    OPEN BOOKING
                  </>
                )}
              </Button>
              
              <Button 
                onClick={() => toggleEarlyBirdMutation.mutate(!pricingSettings?.earlyBirdEnabled)}
                disabled={toggleEarlyBirdMutation.isPending}
                className={pricingSettings?.earlyBirdEnabled ? "brutal-button bg-orange-500 hover:bg-orange-600 text-white" : "brutal-button bg-gray-500 hover:bg-gray-600 text-white"}
                data-testid="button-toggle-early-bird"
              >
                {pricingSettings?.earlyBirdEnabled ? (
                  <>
                    <Zap className="mr-2 h-4 w-4" />
                    DISABLE EARLY BIRD
                  </>
                ) : (
                  <>
                    <Tag className="mr-2 h-4 w-4" />
                    ENABLE EARLY BIRD
                  </>
                )}
              </Button>

              <Button 
                onClick={() => setLocation("/admin/pricing")}
                className="brutal-button-secondary"
                data-testid="button-manage-pricing"
              >
                <Tag className="mr-2 h-4 w-4" />
                MANAGE PRICING
              </Button>

              <Button 
                onClick={() => setLocation("/admin/events")}
                className="brutal-button-secondary"
                data-testid="button-manage-events"
              >
                <Calendar className="mr-2 h-4 w-4" />
                MANAGE EVENTS
              </Button>

              <Button 
                onClick={() => setLocation("/admin/coupons")}
                className="brutal-button h-12 bg-orange-500 hover:bg-orange-600 border-4 border-black"
                data-testid="button-manage-coupons"
              >
                <Tag className="mr-2 h-4 w-4" />
                MANAGE COUPONS
              </Button>

              <div className="text-mono text-sm bg-white border-4 border-black px-4 py-2 rounded-none">
                {pricingSettings?.earlyBirdEnabled ? (
                  <span className="text-orange-600 font-bold">
                    EARLY BIRD: ₹{pricingSettings.earlyBirdPrice}
                  </span>
                ) : (
                  <span className="text-black font-bold">
                    REGULAR: ₹{pricingSettings?.regularPrice}
                  </span>
                )}
              </div>
              
              <Button 
                onClick={downloadCSV}
                className="brutal-button"
                data-testid="button-export-csv"
              >
                <FileText className="mr-2 h-4 w-4" />
                EXPORT CSV
              </Button>
              <Button 
                onClick={downloadAllBadges}
                className="brutal-button-secondary"
                data-testid="button-download-all-badges"
              >
                <Download className="mr-2 h-4 w-4" />
                DOWNLOAD BADGES
              </Button>
            </div>
          </div>
        </div>

        {/* Registrations Table - Brutalist */}
        <div className="brutal-card">
          <div className="p-6 border-b-4 border-black">
            <h2 className="text-3xl text-display text-black" data-testid="heading-registrations-table">REGISTRATIONS</h2>
          </div>
          <div className="p-6">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-b-4 border-black">
                    <TableHead className="text-mono font-bold text-black uppercase tracking-wider">Name</TableHead>
                    <TableHead className="text-mono font-bold text-black uppercase tracking-wider">Age/Gender</TableHead>
                    <TableHead className="text-mono font-bold text-black uppercase tracking-wider">Contact</TableHead>
                    <TableHead className="text-mono font-bold text-black uppercase tracking-wider">JITO Status</TableHead>
                    <TableHead className="text-mono font-bold text-black uppercase tracking-wider">Occupation</TableHead>
                    <TableHead className="text-mono font-bold text-black uppercase tracking-wider">Motivations</TableHead>
                    <TableHead className="text-mono font-bold text-black uppercase tracking-wider">Payment</TableHead>
                    <TableHead className="text-mono font-bold text-black uppercase tracking-wider">Coupon</TableHead>
                    <TableHead className="text-mono font-bold text-black uppercase tracking-wider">Check-in</TableHead>
                    <TableHead className="text-mono font-bold text-black uppercase tracking-wider">Accommodation</TableHead>
                    <TableHead className="text-mono font-bold text-black uppercase tracking-wider">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.registrations.map((registration) => (
                    <TableRow key={registration.id} className="border-b-2 border-gray-200 hover:bg-gray-50" data-testid={`row-registration-${registration.id}`}>
                      <TableCell className="py-4">
                        <div>
                          <div className="text-mono font-bold text-black" data-testid={`name-${registration.id}`}>
                            {registration.fullName}
                          </div>
                          <div className="text-mono text-sm text-black/60" data-testid={`email-${registration.id}`}>
                            {registration.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="text-mono font-bold text-black" data-testid={`age-${registration.id}`}>{registration.age}</div>
                        <div className="text-mono text-sm text-black/60" data-testid={`gender-${registration.id}`}>{registration.gender}</div>
                      </TableCell>
                      <TableCell className="py-4 text-mono font-bold text-black" data-testid={`phone-${registration.id}`}>{registration.whatsapp}</TableCell>
                      <TableCell className="py-4">
                        <div className="text-mono font-bold text-black" data-testid={`jito-status-${registration.id}`}>
                          {registration.jitoMemberStatus}
                        </div>
                        {registration.jitoChapter && (
                          <div className="text-mono text-xs text-black/60" data-testid={`jito-chapter-${registration.id}`}>
                            {registration.jitoChapter}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="text-mono font-bold text-black" data-testid={`occupation-${registration.id}`}>
                          {registration.occupation}
                        </div>
                        {registration.occupationOther && (
                          <div className="text-mono text-xs text-black/60" data-testid={`occupation-other-${registration.id}`}>
                            {registration.occupationOther}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="text-mono text-sm text-black" data-testid={`motivations-${registration.id}`}>
                          {Array.isArray(registration.motivations) ? registration.motivations.join(", ") : registration.motivations}
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="space-y-2">
                          <Select 
                            value={registration.paymentStatus} 
                            onValueChange={(newStatus) => handlePaymentStatusUpdate(registration.id, newStatus)}
                            disabled={updatePaymentStatusMutation.isPending}
                          >
                            <SelectTrigger className={`w-full h-8 text-xs font-bold ${
                              registration.paymentStatus === 'paid' 
                                ? 'bg-neon-green text-black border-neon-green' 
                                : registration.paymentStatus === 'payment_confirmation_pending'
                                ? 'bg-orange-400 text-black border-orange-400'
                                : registration.paymentStatus === 'pending'
                                ? 'bg-cyber-yellow text-black border-cyber-yellow'
                                : registration.paymentStatus === 'failed'
                                ? 'bg-hot-pink text-white border-hot-pink'
                                : 'bg-gray-200 text-black border-gray-200'
                            }`} data-testid={`payment-status-select-${registration.id}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="payment_confirmation_pending">PAYMENT CONFIRMATION PENDING</SelectItem>
                              <SelectItem value="pending">PENDING</SelectItem>
                              <SelectItem value="paid">PAID</SelectItem>
                              <SelectItem value="failed">FAILED</SelectItem>
                              <SelectItem value="refunded">REFUNDED</SelectItem>
                            </SelectContent>
                          </Select>
                          {registration.paymentStatus === 'paid' && registration.paidAt && (
                            <div className="text-mono text-xs text-black/60" data-testid={`payment-date-${registration.id}`}>
                              {formatDate(registration.paidAt?.toString() || null)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        {registration.couponCode ? (
                          <div className="space-y-1">
                            <div className="px-2 py-1 bg-orange-100 border border-orange-300 rounded-md">
                              <div className="text-mono text-xs font-bold text-orange-800" data-testid={`coupon-code-${registration.id}`}>
                                {registration.couponCode}
                              </div>
                            </div>
                            {registration.discountAmount && registration.discountAmount > 0 && (
                              <div className="text-mono text-xs text-green-600" data-testid={`discount-amount-${registration.id}`}>
                                -₹{registration.discountAmount}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-mono text-xs text-gray-400" data-testid={`no-coupon-${registration.id}`}>
                            No coupon
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="py-4">
                        {registration.checkedInAt ? (
                          <div>
                            <div className="px-3 py-1 bg-electric-blue text-white text-mono text-xs font-bold uppercase" data-testid={`checkin-status-${registration.id}`}>
                              CHECKED IN
                            </div>
                            <div className="text-mono text-xs text-black/60 mt-1" data-testid={`checkin-date-${registration.id}`}>
                              {formatDate(registration.checkedInAt?.toString() || null)}
                            </div>
                          </div>
                        ) : (
                          <div className="px-3 py-1 bg-gray-200 text-black text-mono text-xs font-bold uppercase" data-testid={`checkin-status-${registration.id}`}>
                            NOT CHECKED IN
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="py-4">
                        {registration.accommodation ? (
                          registration.accommodationAllocated ? (
                            <div>
                              <div className="px-3 py-1 bg-green-500 text-white text-mono text-xs font-bold uppercase">
                                ALLOCATED
                              </div>
                              <div className="text-mono text-xs text-black/60 mt-1">
                                {registration.accommodationDetails}
                              </div>
                            </div>
                          ) : (
                            <div className="px-3 py-1 bg-orange-400 text-white text-mono text-xs font-bold uppercase">
                              NEEDS ALLOCATION
                            </div>
                          )
                        ) : (
                          <div className="px-3 py-1 bg-gray-200 text-black text-mono text-xs font-bold uppercase">
                            NOT REQUIRED
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col md:flex-row space-y-1 md:space-y-0 md:space-x-2">
                          {registration.paymentStatus === 'paid' && (
                            <Button 
                              size="sm" 
                              className="brutal-button-small text-xs"
                              onClick={() => window.open(`/api/badge/${registration.id}`, '_blank')}
                              data-testid={`button-download-badge-${registration.id}`}
                            >
                              BADGE
                            </Button>
                          )}
                          {registration.accommodation && !registration.accommodationAllocated && (
                            <Button 
                              size="sm" 
                              className="brutal-button-small text-xs bg-orange-500 hover:bg-orange-600 text-white"
                              onClick={() => {
                                setAccommodationDialog({open: true, registration});
                                setAccommodationDetails("");
                              }}
                              data-testid={`button-allocate-accommodation-${registration.id}`}
                            >
                              <Hotel className="mr-1 h-3 w-3" />
                              ALLOCATE
                            </Button>
                          )}
                          {registration.accommodationAllocated && (
                            <div className="flex items-center space-x-1">
                              <div className="px-2 py-1 bg-green-500 text-white text-xs font-bold rounded">
                                ALLOCATED
                              </div>
                              <div className="text-xs text-gray-600">
                                {registration.accommodationDetails}
                              </div>
                            </div>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {(!data?.registrations || data.registrations.length === 0) && (
                <div className="text-center py-16 border-4 border-black bg-gray-50" data-testid="empty-registrations">
                  <div className="w-16 h-16 bg-electric-blue flex items-center justify-center mx-auto mb-6">
                    <Users className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl text-display text-black mb-4">NO REGISTRATIONS FOUND</h3>
                  <p className="text-mono text-black/70 uppercase tracking-wide">
                    {searchTerm || paymentFilter !== 'all' || checkinFilter !== 'all' 
                      ? "TRY ADJUSTING YOUR FILTERS TO SEE MORE RESULTS." 
                      : "NO REGISTRATIONS HAVE BEEN SUBMITTED YET."}
                  </p>
                </div>
              )}
            </div>

            {/* Pagination Controls */}
            {data?.pagination && data.pagination.totalPages > 1 && (
              <div className="p-6 border-t-4 border-black bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="text-mono text-black text-sm">
                    Showing {((currentPage - 1) * pageSize) + 1} - {Math.min(currentPage * pageSize, data.pagination.totalRegistrations)} of {data.pagination.totalRegistrations} registrations
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={!data.pagination.hasPrevPage}
                      className="brutal-button-secondary"
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                    <div className="flex space-x-1">
                      {Array.from({length: data.pagination.totalPages}, (_, i) => i + 1)
                        .filter(page => 
                          page === 1 || 
                          page === data.pagination!.totalPages || 
                          Math.abs(page - currentPage) <= 2
                        )
                        .map((page, index, array) => (
                          <div key={page} className="flex items-center">
                            {index > 0 && array[index - 1] !== page - 1 && (
                              <span className="px-2 text-mono text-black">...</span>
                            )}
                            <Button
                              variant={page === currentPage ? "default" : "outline"}
                              size="sm"
                              onClick={() => setCurrentPage(page)}
                              className={page === currentPage ? "brutal-button" : "brutal-button-secondary"}
                            >
                              {page}
                            </Button>
                          </div>
                        ))
                      }
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={!data.pagination.hasNextPage}
                      className="brutal-button-secondary"
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Accommodation Allocation Dialog */}
        <Dialog open={accommodationDialog.open} onOpenChange={(open) => setAccommodationDialog({open, registration: null})}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">
                Allocate Accommodation
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">
                  Participant: <strong>{accommodationDialog.registration?.fullName}</strong>
                </p>
                <p className="text-sm text-gray-600 mb-4">
                  Email: {accommodationDialog.registration?.email} | WhatsApp: {accommodationDialog.registration?.whatsapp}
                </p>
              </div>
              <div>
                <Label htmlFor="accommodation-details" className="text-sm font-medium">
                  Accommodation Details
                </Label>
                <Textarea
                  id="accommodation-details"
                  placeholder="Enter hotel name, room number, check-in instructions, etc."
                  value={accommodationDetails}
                  onChange={(e) => setAccommodationDetails(e.target.value)}
                  rows={3}
                  className="mt-1"
                />
              </div>
              <div className="flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setAccommodationDialog({open: false, registration: null})}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAllocateAccommodation}
                  disabled={!accommodationDetails.trim() || allocateAccommodationMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {allocateAccommodationMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Allocating...
                    </>
                  ) : (
                    <>
                      <Mail className="mr-2 h-4 w-4" />
                      Allocate & Notify
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
