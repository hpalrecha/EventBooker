import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import Success from "@/pages/success";
import PaymentPending from "@/pages/payment-pending";
import Payment from "@/pages/payment";
import AdminLogin from "@/pages/admin-login";
import Admin from "@/pages/admin";
import AdminPricing from "@/pages/admin-pricing";
import AdminEvents from "@/pages/admin-events";
import AdminScan from "@/pages/admin-scan";
import AdminSettings from "@/pages/admin-settings";
import AdminCoupons from "@/pages/admin-coupons";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/success" component={Success} />
      <Route path="/payment-pending" component={PaymentPending} />
      <Route path="/payment" component={Payment} />
      <Route path="/admin" component={Admin} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin/dashboard" component={Admin} />
      <Route path="/admin/pricing" component={AdminPricing} />
      <Route path="/admin/events" component={AdminEvents} />
      <Route path="/admin/scan" component={AdminScan} />
      <Route path="/admin/settings" component={AdminSettings} />
      <Route path="/admin/coupons" component={AdminCoupons} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
