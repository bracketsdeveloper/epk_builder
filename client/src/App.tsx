import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import AuthPage from "@/pages/auth";
import Dashboard from "@/pages/dashboard";
import Builder from "@/pages/builder";
import EPKPage from "@/pages/epk";
import ProfilePage from "@/pages/profile";
import NotFound from "@/pages/not-found";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, needsOnboarding, completeOnboarding, user } = useAuth();
  const { toast } = useToast();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  if (needsOnboarding) {
    const handleOnboardingComplete = async (data: any) => {
      try {
        await completeOnboarding(data);
        toast({
          title: "Welcome!",
          description: "Your profile has been set up successfully. Welcome to EPK Builder!",
        });
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to complete onboarding",
          variant: "destructive",
        });
      }
    };

    return (
      <OnboardingFlow 
        onComplete={handleOnboardingComplete}
        userName={user?.name || undefined}
      />
    );
  }

  return <>{children}</>;
}

function Router() {
  return (
    <AuthWrapper>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/builder/:id?" component={Builder} />
        <Route path="/profile" component={ProfilePage} />
        <Route path="/epk/:slug" component={EPKPage} />
        <Route component={NotFound} />
      </Switch>
    </AuthWrapper>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <DndProvider backend={HTML5Backend}>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </DndProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
