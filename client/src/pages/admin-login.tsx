import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, Lock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const [password, setPassword] = useState("");
  const { toast } = useToast();

  const loginMutation = useMutation({
    mutationFn: (password: string) => 
      apiRequest("POST", "/api/admin/login", { password }),
    onSuccess: () => {
      toast({
        title: "Login successful",
        description: "Welcome to the admin dashboard",
      });
      setLocation("/admin/dashboard");
    },
    onError: (error: any) => {
      toast({
        title: "Login failed",
        description: error.message || "Invalid password",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim()) {
      loginMutation.mutate(password);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neon-blue/5 via-neon-pink/5 to-neon-green/5 flex items-center justify-center p-4">
      {/* Geometric Background Elements */}
      <div className="geometric-bg w-64 h-64 top-20 right-20 animate-pulse-slow" style={{borderRadius: '20px'}}></div>
      <div className="geometric-bg w-48 h-48 bottom-20 left-20 animate-float" style={{borderRadius: '60% 40% 30% 70%'}}></div>

      <div className="relative z-10 w-full max-w-md">
        {/* Back to Home */}
        <Button 
          variant="ghost" 
          onClick={() => setLocation('/')} 
          className="mb-6"
          data-testid="button-back-home-admin"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Button>

        <Card className="bg-white/90 backdrop-blur-sm shadow-2xl border-2 border-transparent">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-neon-blue to-neon-pink rounded-full mx-auto mb-4 flex items-center justify-center">
              <Lock className="text-white text-2xl" />
            </div>
            <CardTitle className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-pink" data-testid="heading-admin-login">
              Admin Login
            </CardTitle>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="password" className="text-sm font-semibold text-gray-700">
                  Admin Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="mt-2 h-12"
                  required
                  data-testid="input-admin-password"
                />
              </div>

              {loginMutation.error && (
                <Alert variant="destructive" data-testid="alert-login-error">
                  <AlertDescription>
                    Invalid password. Please try again.
                  </AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                disabled={loginMutation.isPending || !password.trim()}
                className="w-full bg-gradient-to-r from-neon-blue to-neon-pink text-white h-12 font-semibold hover:scale-105 transition-transform"
                data-testid="button-admin-login"
              >
                {loginMutation.isPending ? (
                  <div className="flex items-center">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Logging in...
                  </div>
                ) : (
                  "Login to Dashboard"
                )}
              </Button>
            </form>

            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 text-center" data-testid="text-admin-info">
                <strong>Admin Access:</strong> This dashboard allows you to manage registrations, 
                scan QR codes for check-ins, and export data. Contact the system administrator 
                for access credentials.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
