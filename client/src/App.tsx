import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

// Import pages
import Landing from "@/pages/Landing";
import RoleSelection from "@/pages/RoleSelection";
import Dashboard from "@/pages/Dashboard";
import LoadView from "@/pages/LoadView";
import WalletPage from "@/pages/Wallet";

// Optional: Protected Route Wrapper could be added here relying on useAuth hook
// For MVP, handling inside page components is sufficient as per requirements.

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/role-selection" component={RoleSelection} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/load/:id" component={LoadView} />
      <Route path="/wallet" component={WalletPage} />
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
