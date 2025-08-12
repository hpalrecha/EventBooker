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
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 noise-texture">
      {/* Brutalist Background Elements */}
      <div className="absolute top-20 right-20 w-32 h-8 bg-electric-blue opacity-80"></div>
      <div className="absolute bottom-20 left-20 w-24 h-24 bg-hot-pink opacity-70 rotate-45"></div>
      <div className="accent-bar absolute top-0 left-0 w-full"></div>

      <div className="relative z-10 w-full max-w-md">
        {/* Back to Home */}
        <Button 
          onClick={() => setLocation('/')} 
          className="brutal-button-secondary mb-8"
          data-testid="button-back-home-admin"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          BACK TO HOME
        </Button>

        <div className="brutal-card p-8">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-electric-blue flex items-center justify-center mb-6 mx-auto">
              <Lock className="text-white text-3xl" />
            </div>
            <h1 className="text-4xl text-display text-black mb-4" data-testid="heading-admin-login">
              ADMIN LOGIN
            </h1>
            <div className="w-16 h-1 bg-hot-pink mx-auto"></div>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="password" className="text-mono text-sm text-black/70 uppercase tracking-wide mb-3 block">
                Admin Password
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="h-14 border-4 border-black rounded-none text-lg font-bold"
                required
                data-testid="input-admin-password"
              />
            </div>

            {loginMutation.error && (
              <div className="p-4 bg-hot-pink text-white border-4 border-black" data-testid="alert-login-error">
                <p className="text-mono font-bold uppercase">Invalid password. Please try again.</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={loginMutation.isPending || !password.trim()}
              className="w-full brutal-button text-xl py-6"
              data-testid="button-admin-login"
            >
              {loginMutation.isPending ? (
                <div className="flex items-center">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  LOGGING IN...
                </div>
              ) : (
                "LOGIN TO DASHBOARD"
              )}
            </Button>
          </form>

          <div className="mt-8 p-6 bg-gray-100 border-4 border-black">
            <p className="text-mono text-black/80 text-center" data-testid="text-admin-info">
              <span className="text-bold uppercase">Admin Access:</span> This dashboard allows you to manage registrations, 
              scan QR codes for check-ins, and export data.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
