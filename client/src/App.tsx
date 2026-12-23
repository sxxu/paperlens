import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

import Dashboard from "@/pages/Dashboard";
import Upload from "@/pages/Upload";
import PaperDetail from "@/pages/PaperDetail";
import NewsFeed from "@/pages/NewsFeed";
import NewsDetail from "@/pages/NewsDetail";
import Landing from "@/pages/Landing";
import NotFound from "@/pages/not-found";

// Wrapper for protected routes
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading, error, logout } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (error) {
    return <main className="p-8 text-center"><p>Unable to access your PaperLens account. Verify your email or contact support.</p><button onClick={() => logout()} className="underline mt-4">Sign out</button></main>;
  }

  if (!user) {
    return <Landing />;
  }

  return (
    <Layout>
      <Component />
    </Layout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/api/login" component={() => null} /> {/* Handled by backend/browser */}
      <Route path="/api/logout" component={() => null} />
      
      <Route path="/" component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path="/news" component={() => <ProtectedRoute component={NewsFeed} />} />
      <Route path="/news/:slug" component={() => <ProtectedRoute component={NewsDetail} />} />
      <Route path="/upload" component={() => <ProtectedRoute component={Upload} />} />
      <Route path="/paper/:id" component={() => <ProtectedRoute component={PaperDetail} />} />
      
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
