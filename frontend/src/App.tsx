import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import VehicleDetail from "./pages/vehicle-detail";
import FleetMaintenance from "./pages/fleet-maintenance";
import FleetEarnings from "./pages/fleet-earnings";
import FleetReports from "./pages/fleet-reports";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/vehicle/:id" element={<VehicleDetail />} />
          <Route path="/fleet-maintenance" element={<FleetMaintenance />} />
          <Route path="/fleet-earnings" element={<FleetEarnings />} />
          <Route path="/fleet-reports" element={<FleetReports />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;