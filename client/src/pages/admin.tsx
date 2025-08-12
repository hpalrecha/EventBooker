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
    queryKey: ['/api/admin/dashboard', { 
      search: searchTerm, 
      paymentStatus: paymentFilter === 'all' ? undefined : paymentFilter,
      checkedIn: checkinFilter === 'all' ? undefined : checkinFilter === 'true'
    }],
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
        return <Badge className="bg-green-100 text-green-800" data-testid={`status-paid`}>Paid</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800" data-testid={`status-pending`}>Pending</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800" data-testid={`status-failed`}>Failed</Badge>;
      default:
        return <Badge variant="secondary" data-testid={`status-unknown`}>{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" data-testid="loading-admin">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-neon-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-neon-blue to-neon-pink p-6 shadow-lg">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Button 
              variant="ghost" 
              onClick={() => setLocation('/')} 
              className="text-white hover:bg-white/20"
              data-testid="button-back-home-admin-dashboard"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Home
            </Button>
            <h1 className="text-3xl font-black text-white" data-testid="heading-admin-dashboard">Admin Dashboard</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Button 
              onClick={() => setLocation("/admin/scan")}
              className="bg-white/20 text-white hover:bg-white/30 transition-colors"
              data-testid="button-scan-checkin"
            >
              <QrCode className="mr-2 h-4 w-4" />
              Scan & Check-in
            </Button>
            <Button 
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              className="bg-white/20 text-white hover:bg-white/30 transition-colors"
              data-testid="button-admin-logout"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-l-4 border-neon-blue">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 uppercase tracking-wide">Total Registrations</p>
                  <p className="text-3xl font-bold text-gray-800" data-testid="stat-total-registrations">
                    {data?.stats.totalRegistrations || 0}
                  </p>
                </div>
                <Users className="text-neon-blue text-2xl" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-neon-green">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 uppercase tracking-wide">Paid</p>
                  <p className="text-3xl font-bold text-gray-800" data-testid="stat-paid-registrations">
                    {data?.stats.paidRegistrations || 0}
                  </p>
                </div>
                <CreditCard className="text-neon-green text-2xl" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-neon-pink">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 uppercase tracking-wide">Checked In</p>
                  <p className="text-3xl font-bold text-gray-800" data-testid="stat-checked-in">
                    {data?.stats.checkedIn || 0}
                  </p>
                </div>
                <UserCheck className="text-neon-pink text-2xl" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-neon-orange">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 uppercase tracking-wide">Revenue</p>
                  <p className="text-3xl font-bold text-gray-800" data-testid="stat-revenue">
                    ₹{data?.stats.revenue?.toLocaleString('en-IN') || 0}
                  </p>
                </div>
                <IndianRupee className="text-neon-orange text-2xl" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Actions */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
              <div className="flex flex-wrap gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search by name, email, phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                    data-testid="input-search-registrations"
                  />
                </div>
                
                <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                  <SelectTrigger className="w-48" data-testid="select-payment-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Payment Status</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={checkinFilter} onValueChange={setCheckinFilter}>
                  <SelectTrigger className="w-48" data-testid="select-checkin-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Check-in Status</SelectItem>
                    <SelectItem value="true">Checked In</SelectItem>
                    <SelectItem value="false">Not Checked In</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={downloadCSV}
                  className="bg-neon-blue hover:bg-neon-blue/80 text-white"
                  data-testid="button-export-csv"
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
                <Button 
                  onClick={downloadAllBadges}
                  className="bg-neon-pink hover:bg-neon-pink/80 text-white"
                  data-testid="button-download-all-badges"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download All Badges
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Registrations Table */}
        <Card>
          <CardHeader>
            <CardTitle data-testid="heading-registrations-table">Registrations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Age</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>JITO Status</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Check-in</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data?.registrations.map((registration) => (
                    <TableRow key={registration.id} data-testid={`row-registration-${registration.id}`}>
                      <TableCell>
                        <div>
                          <div className="font-medium text-gray-900" data-testid={`name-${registration.id}`}>
                            {registration.fullName}
                          </div>
                          <div className="text-sm text-gray-500" data-testid={`email-${registration.id}`}>
                            {registration.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell data-testid={`age-${registration.id}`}>{registration.age}</TableCell>
                      <TableCell data-testid={`phone-${registration.id}`}>{registration.whatsapp}</TableCell>
                      <TableCell>
                        <div className="text-sm" data-testid={`jito-status-${registration.id}`}>
                          {registration.jitoMemberStatus}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getPaymentStatusBadge(registration.paymentStatus)}
                        {registration.paidAt && (
                          <div className="text-xs text-gray-500 mt-1" data-testid={`paid-date-${registration.id}`}>
                            {formatDate(registration.paidAt?.toString() || null)}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {registration.checkedInAt ? (
                          <div>
                            <Badge className="bg-blue-100 text-blue-800" data-testid={`checkin-status-${registration.id}`}>
                              Checked In
                            </Badge>
                            <div className="text-xs text-gray-500 mt-1" data-testid={`checkin-date-${registration.id}`}>
                              {formatDate(registration.checkedInAt?.toString() || null)}
                            </div>
                          </div>
                        ) : (
                          <Badge variant="secondary" data-testid={`checkin-status-${registration.id}`}>
                            Not Checked In
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          {registration.paymentStatus === 'paid' && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => window.open(`/api/badge/${registration.id}`, '_blank')}
                              data-testid={`button-download-badge-${registration.id}`}
                            >
                              Badge
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {(!data?.registrations || data.registrations.length === 0) && (
                <div className="text-center py-12" data-testid="empty-registrations">
                  <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No registrations found</h3>
                  <p className="text-gray-600">
                    {searchTerm || paymentFilter !== 'all' || checkinFilter !== 'all' 
                      ? "Try adjusting your filters to see more results." 
                      : "No registrations have been submitted yet."}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
