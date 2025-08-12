import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
  ArrowLeft
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Registration } from "@shared/schema";

interface DashboardData {
  stats: {
    totalRegistrations: number;
    paidRegistrations: number;
    checkedIn: number;
    revenue: number;
  };
  registrations: Registration[];
}

export default function Admin() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [checkinFilter, setCheckinFilter] = useState("all");
  const { toast } = useToast();

  const { data, isLoading, refetch } = useQuery<DashboardData>({
    queryKey: ['admin-dashboard', searchTerm, paymentFilter, checkinFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (paymentFilter !== 'all') params.append('paymentStatus', paymentFilter);
      if (checkinFilter !== 'all') params.append('checkedIn', checkinFilter === 'true' ? 'true' : 'false');
      
      const url = `/api/admin/dashboard${params.toString() ? '?' + params.toString() : ''}`;
      const response = await apiRequest('GET', url);
      return response.json();
    },
  });

  const logoutMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/admin/logout", {}),
    onSuccess: () => {
      toast({
        title: "Logged out successfully",
        description: "You have been logged out of the admin dashboard",
      });
      setLocation("/admin");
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
      case 'failed':
        return <div className="px-3 py-1 bg-hot-pink text-white text-mono text-xs font-bold uppercase" data-testid={`status-failed`}>FAILED</div>;
      default:
        return <div className="px-3 py-1 bg-gray-200 text-black text-mono text-xs font-bold uppercase" data-testid={`status-unknown`}>{status}</div>;
    }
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
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-6">
              <Button 
                onClick={() => setLocation('/')} 
                className="brutal-button-secondary"
                data-testid="button-back-home-admin-dashboard"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                HOME
              </Button>
              <h1 className="text-4xl text-display text-black" data-testid="heading-admin-dashboard">ADMIN DASHBOARD</h1>
              <div className="w-2 h-8 bg-electric-blue"></div>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={() => setLocation("/admin/scan")}
                className="brutal-button"
                data-testid="button-scan-checkin"
              >
                <QrCode className="mr-2 h-4 w-4" />
                SCAN & CHECK-IN
              </Button>
              <Button 
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
                className="brutal-button-secondary"
                data-testid="button-admin-logout"
              >
                <LogOut className="mr-2 h-4 w-4" />
                LOGOUT
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Stats Cards - Brutalist */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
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
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 w-64 h-12 border-4 border-black rounded-none text-mono font-bold"
                  data-testid="input-search-registrations"
                />
              </div>
              
              <Select value={paymentFilter} onValueChange={setPaymentFilter}>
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

              <Select value={checkinFilter} onValueChange={setCheckinFilter}>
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

            <div className="flex gap-4">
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
                    <TableHead className="text-mono font-bold text-black uppercase tracking-wider">Age</TableHead>
                    <TableHead className="text-mono font-bold text-black uppercase tracking-wider">Contact</TableHead>
                    <TableHead className="text-mono font-bold text-black uppercase tracking-wider">JITO Status</TableHead>
                    <TableHead className="text-mono font-bold text-black uppercase tracking-wider">Payment</TableHead>
                    <TableHead className="text-mono font-bold text-black uppercase tracking-wider">Check-in</TableHead>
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
                      <TableCell className="py-4 text-mono font-bold text-black" data-testid={`age-${registration.id}`}>{registration.age}</TableCell>
                      <TableCell className="py-4 text-mono font-bold text-black" data-testid={`phone-${registration.id}`}>{registration.whatsapp}</TableCell>
                      <TableCell className="py-4">
                        <div className="text-mono font-bold text-black" data-testid={`jito-status-${registration.id}`}>
                          {registration.jitoMemberStatus}
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        {getPaymentStatusBadge(registration.paymentStatus)}
                        {registration.paidAt && (
                          <div className="text-mono text-xs text-black/60 mt-1" data-testid={`paid-date-${registration.id}`}>
                            {formatDate(registration.paidAt?.toString() || null)}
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
                        <div className="flex space-x-2">
                          {registration.paymentStatus === 'paid' && (
                            <Button 
                              size="sm" 
                              className="brutal-button-small"
                              onClick={() => window.open(`/api/badge/${registration.id}`, '_blank')}
                              data-testid={`button-download-badge-${registration.id}`}
                            >
                              BADGE
                            </Button>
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
          </div>
        </div>
      </div>
    </div>
  );
}
