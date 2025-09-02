import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, Plus, Edit, Trash2, Tag, Percent, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  maxDiscount: number | null;
  isActive: boolean;
  usageLimit: number | null;
  usageCount: number;
  expiresAt: string | null;
  createdAt: string;
}

export default function AdminCoupons() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Authentication check
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/admin/dashboard');
        if (!response.ok) {
          toast({
            title: "Login Required",
            description: "Please login to access coupon management",
            variant: "destructive",
          });
          setLocation('/admin/login');
        }
      } catch (error) {
        console.error("Auth check error:", error);
        setLocation('/admin/login');
      }
    };
    
    checkAuth();
  }, [setLocation, toast]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    discountValue: 0,
    maxDiscount: '',
    usageLimit: '',
    expiresAt: ''
  });

  // Get all coupons
  const { data: coupons = [], refetch } = useQuery<Coupon[]>({
    queryKey: ['admin-coupons'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/admin/coupons');
      return response.json();
    },
    retry: false
  });

  // Create coupon mutation
  const createCouponMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/admin/coupons", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Coupon Created",
        description: "New coupon code has been created successfully",
      });
      resetForm();
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "Creation Failed",
        description: error.message || "Failed to create coupon",
        variant: "destructive",
      });
    },
  });

  // Update coupon mutation
  const updateCouponMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest("PUT", `/api/admin/coupons/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Coupon Updated",
        description: "Coupon has been updated successfully",
      });
      resetForm();
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update coupon",
        variant: "destructive",
      });
    },
  });

  // Delete coupon mutation
  const deleteCouponMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/admin/coupons/${id}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Coupon Deleted",
        description: "Coupon has been deleted successfully",
      });
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "Deletion Failed",
        description: error.message || "Failed to delete coupon",
        variant: "destructive",
      });
    },
  });

  // Toggle coupon status mutation
  const toggleCouponMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const response = await apiRequest("PATCH", `/api/admin/coupons/${id}/toggle`, { isActive });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Coupon Status Updated",
        description: "Coupon status has been changed successfully",
      });
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update coupon status",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      code: '',
      discountType: 'percentage',
      discountValue: 0,
      maxDiscount: '',
      usageLimit: '',
      expiresAt: ''
    });
    setShowAddForm(false);
    setEditingCoupon(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      code: formData.code.toUpperCase(),
      discountType: formData.discountType,
      discountValue: formData.discountValue,
      maxDiscount: formData.maxDiscount ? Number(formData.maxDiscount) : null,
      usageLimit: formData.usageLimit ? Number(formData.usageLimit) : null,
      expiresAt: formData.expiresAt || null
    };

    if (editingCoupon) {
      updateCouponMutation.mutate({ id: editingCoupon.id, data: submitData });
    } else {
      createCouponMutation.mutate(submitData);
    }
  };

  const handleEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      maxDiscount: coupon.maxDiscount?.toString() || '',
      usageLimit: coupon.usageLimit?.toString() || '',
      expiresAt: coupon.expiresAt ? coupon.expiresAt.split('T')[0] : ''
    });
    setShowAddForm(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-50">
      {/* Header */}
      <div className="bg-black text-white p-6">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => setLocation("/admin")}
            className="text-white hover:bg-white/20"
            data-testid="button-back-to-admin"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-4xl text-display text-white" data-testid="heading-coupon-management">
            COUPON MANAGEMENT
          </h1>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-8">
        {/* Add/Edit Coupon Form */}
        <Card className="brutal-card">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2 text-display text-black">
                <Tag className="h-6 w-6 text-orange-500" />
                {editingCoupon ? 'EDIT COUPON' : 'CREATE NEW COUPON'}
              </CardTitle>
              {!showAddForm && !editingCoupon && (
                <Button
                  onClick={() => setShowAddForm(true)}
                  className="brutal-button bg-green-500 hover:bg-green-600"
                  data-testid="button-add-coupon"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  ADD COUPON
                </Button>
              )}
            </div>
          </CardHeader>
          
          {(showAddForm || editingCoupon) && (
            <CardContent>
              <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="code" className="text-mono font-bold text-black">
                    Coupon Code
                  </Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    placeholder="e.g., SAVE20"
                    className="h-12 border-4 border-black rounded-none text-mono font-bold"
                    required
                    data-testid="input-coupon-code"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-mono font-bold text-black">Discount Type</Label>
                  <Select value={formData.discountType} onValueChange={(value) => setFormData({ ...formData, discountType: value as 'percentage' | 'fixed' })}>
                    <SelectTrigger className="h-12 border-4 border-black rounded-none text-mono font-bold" data-testid="select-discount-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage (%)</SelectItem>
                      <SelectItem value="fixed">Fixed Amount (₹)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="discount-value" className="text-mono font-bold text-black">
                    Discount Value
                  </Label>
                  <Input
                    id="discount-value"
                    type="number"
                    value={formData.discountValue}
                    onChange={(e) => setFormData({ ...formData, discountValue: Number(e.target.value) })}
                    placeholder={formData.discountType === 'percentage' ? '10' : '50'}
                    className="h-12 border-4 border-black rounded-none text-mono font-bold"
                    required
                    data-testid="input-discount-value"
                  />
                </div>

                {formData.discountType === 'percentage' && (
                  <div className="space-y-2">
                    <Label htmlFor="max-discount" className="text-mono font-bold text-black">
                      Max Discount (₹)
                    </Label>
                    <Input
                      id="max-discount"
                      type="number"
                      value={formData.maxDiscount}
                      onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                      placeholder="100 (optional)"
                      className="h-12 border-4 border-black rounded-none text-mono font-bold"
                      data-testid="input-max-discount"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="usage-limit" className="text-mono font-bold text-black">
                    Usage Limit
                  </Label>
                  <Input
                    id="usage-limit"
                    type="number"
                    value={formData.usageLimit}
                    onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                    placeholder="100 (optional)"
                    className="h-12 border-4 border-black rounded-none text-mono font-bold"
                    data-testid="input-usage-limit"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expires-at" className="text-mono font-bold text-black">
                    Expiry Date
                  </Label>
                  <Input
                    id="expires-at"
                    type="date"
                    value={formData.expiresAt}
                    onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                    className="h-12 border-4 border-black rounded-none text-mono font-bold"
                    data-testid="input-expires-at"
                  />
                </div>

                <div className="md:col-span-2 flex gap-4">
                  <Button
                    type="submit"
                    disabled={createCouponMutation.isPending || updateCouponMutation.isPending}
                    className="brutal-button bg-green-500 hover:bg-green-600"
                    data-testid="button-save-coupon"
                  >
                    {editingCoupon ? 'UPDATE COUPON' : 'CREATE COUPON'}
                  </Button>
                  <Button
                    type="button"
                    onClick={resetForm}
                    variant="outline"
                    className="brutal-button-secondary"
                    data-testid="button-cancel-coupon"
                  >
                    CANCEL
                  </Button>
                </div>
              </form>
            </CardContent>
          )}
        </Card>

        {/* Coupons List */}
        <Card className="brutal-card">
          <CardHeader>
            <CardTitle className="text-display text-black">ALL COUPONS</CardTitle>
          </CardHeader>
          <CardContent>
            {coupons.length === 0 ? (
              <Alert>
                <AlertDescription>
                  No coupons created yet. Click "ADD COUPON" to create your first coupon code.
                </AlertDescription>
              </Alert>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b-4 border-black">
                      <TableHead className="text-mono font-bold text-black uppercase">Code</TableHead>
                      <TableHead className="text-mono font-bold text-black uppercase">Type</TableHead>
                      <TableHead className="text-mono font-bold text-black uppercase">Discount</TableHead>
                      <TableHead className="text-mono font-bold text-black uppercase">Usage</TableHead>
                      <TableHead className="text-mono font-bold text-black uppercase">Status</TableHead>
                      <TableHead className="text-mono font-bold text-black uppercase">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {coupons.map((coupon) => (
                      <TableRow key={coupon.id} className="border-b-2 border-gray-200 hover:bg-gray-50" data-testid={`row-coupon-${coupon.id}`}>
                        <TableCell className="py-4">
                          <div className="text-mono font-bold text-black" data-testid={`code-${coupon.id}`}>
                            {coupon.code}
                          </div>
                          {coupon.expiresAt && (
                            <div className="text-mono text-sm text-gray-500">
                              Expires: {new Date(coupon.expiresAt).toLocaleDateString()}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="flex items-center gap-1">
                            {coupon.discountType === 'percentage' ? (
                              <Percent className="h-4 w-4 text-blue-500" />
                            ) : (
                              <DollarSign className="h-4 w-4 text-green-500" />
                            )}
                            <span className="text-mono text-black capitalize">{coupon.discountType}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="text-mono font-bold text-black">
                            {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
                          </div>
                          {coupon.maxDiscount && (
                            <div className="text-mono text-sm text-gray-500">
                              Max: ₹{coupon.maxDiscount}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="text-mono text-black">
                            {coupon.usageCount}{coupon.usageLimit ? `/${coupon.usageLimit}` : ''}
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <Switch
                            checked={coupon.isActive}
                            onCheckedChange={(checked) => toggleCouponMutation.mutate({ id: coupon.id, isActive: checked })}
                            data-testid={`switch-coupon-${coupon.id}`}
                          />
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(coupon)}
                              className="border-2 border-black"
                              data-testid={`button-edit-${coupon.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => deleteCouponMutation.mutate(coupon.id)}
                              className="bg-red-500 hover:bg-red-600"
                              data-testid={`button-delete-${coupon.id}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}