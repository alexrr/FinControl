import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Schedule from "@/pages/Schedule";
import Accounts from "@/pages/Accounts";
import Payments from "@/pages/Payments";
import CashFlow from "@/pages/CashFlow";
import Layout from "@/components/Layout";

// Placeholder pages for now
const Placeholder = ({ title }: { title: string }) => (
  <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
    <div className="p-4 rounded-full bg-secondary">
      <span className="text-4xl">🚧</span>
    </div>
    <h1 className="text-2xl font-bold font-heading">{title}</h1>
    <p className="text-muted-foreground max-w-md">Эта страница находится в разработке. Перейдите на главную, чтобы увидеть основной функционал.</p>
  </div>
);

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/schedule" component={Schedule} />
        <Route path="/accounts" component={Accounts} />
        <Route path="/payments" component={Payments} />
        <Route path="/cashflow" component={CashFlow} />
        <Route path="/analytics">
          <Placeholder title="Аналитика" />
        </Route>
        <Route component={NotFound} />
      </Switch>
    </Layout>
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
