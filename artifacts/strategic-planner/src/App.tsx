import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import CompaniesPage from "@/pages/companies";
import CompanyDashboard from "@/pages/company-dashboard";
import MissionVisionPage from "@/pages/mission-vision";
import SwotPage from "@/pages/swot";
import StrategiesPage from "@/pages/strategies";
import ObjectivesPage from "@/pages/objectives";
import KpisPage from "@/pages/kpis";
import KpiLibraryPage from "@/pages/kpi-library";
import OkrsPage from "@/pages/okrs";
import ActionPlansPage from "@/pages/action-plans";
import PdcaPage from "@/pages/pdca";
import ReportPage from "@/pages/report";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000,
      retry: 1,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={CompaniesPage} />
      <Route path="/companies/:id/dashboard" component={CompanyDashboard} />
      <Route path="/companies/:id/mission-vision" component={MissionVisionPage} />
      <Route path="/companies/:id/swot" component={SwotPage} />
      <Route path="/companies/:id/strategies" component={StrategiesPage} />
      <Route path="/companies/:id/objectives" component={ObjectivesPage} />
      <Route path="/companies/:id/kpis" component={KpisPage} />
      <Route path="/companies/:id/kpi-library" component={KpiLibraryPage} />
      <Route path="/companies/:id/okrs" component={OkrsPage} />
      <Route path="/companies/:id/action-plans" component={ActionPlansPage} />
      <Route path="/companies/:id/pdca" component={PdcaPage} />
      <Route path="/companies/:id/report" component={ReportPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
