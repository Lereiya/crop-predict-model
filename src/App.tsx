import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ErrorBoundary } from "react-error-boundary";
import { Suspense } from "react";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Predict from "./pages/Predict";
import Dashboard from "./pages/Dashboard";
import FarmsPage from "./pages/FarmsPage";
import AnalyticsPage from "./pages/AnalyticsPage"; // ← ADD THIS IMPORT
import NotFound from "./pages/NotFound";
import ErrorFallback from "./components/ErrorFallback";
import ProtectedRoute from "./components/ProtectedRoute";
import LoadingSpinner from "./components/LoadingSpinner";

// Enhanced QueryClient configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

// Route configuration interface
interface RouteConfig {
  path: string;
  component: React.ComponentType;
  protected?: boolean;
}

// Define routes for better maintainability
const routes: RouteConfig[] = [
  { path: "/", component: Index },
  { path: "/auth", component: Auth },
  { path: "/predict", component: Predict, protected: true },
  { path: "/dashboard", component: Dashboard, protected: true },
  { path: "/farms", component: FarmsPage, protected: true },
  { path: "/analytics", component: AnalyticsPage, protected: true }, // ← ADD THIS LINE
];

const App = () => (
  <ErrorBoundary 
    FallbackComponent={ErrorFallback}
    onReset={() => window.location.reload()}
  >
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              {routes.map(({ path, component: Component, protected: isProtected }) => (
                <Route
                  key={path}
                  path={path}
                  element={
                    isProtected ? (
                      <ProtectedRoute>
                        <Component />
                      </ProtectedRoute>
                    ) : (
                      <Component />
                    )
                  }
                />
              ))}
              {/* Catch-all route */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;