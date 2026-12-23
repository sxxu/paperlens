import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { BookOpen, ArrowRight, ShieldCheck, Sparkles, BarChart3 } from "lucide-react";

export default function Landing() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null; // Or a loading spinner
  }

  if (user) {
    return <Redirect to="/" />;
  }

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-primary" />
          <span className="font-serif font-bold text-xl">PaperLens</span>
        </div>
        <button
          onClick={handleLogin}
          className="text-sm font-medium hover:text-primary transition-colors"
        >
          Sign In
        </button>
      </nav>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-4xl mx-auto text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Sparkles className="w-4 h-4" />
            <span>AI-Powered Research Assistant</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-serif font-bold text-foreground tracking-tight leading-tight">
            Research Smarter, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              Not Harder
            </span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Your personal research intelligence tool for ML and software engineering research. 
            Upload papers, get instant summaries, analyze technical novelty, and assess business impact in seconds.
          </p>
          
          <div className="pt-4">
            <button
              onClick={handleLogin}
              className="px-8 py-4 rounded-full bg-primary text-primary-foreground text-lg font-bold shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-1 transition-all duration-300 flex items-center gap-2 mx-auto"
            >
              Get Started
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <div className="pt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
              <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-600 mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2">Secure & Private</h3>
              <p className="text-muted-foreground text-sm">Your research data is protected. Upload PDFs securely and manage your personal library.</p>
            </div>
            <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
              <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-600 mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2">AI Analysis</h3>
              <p className="text-muted-foreground text-sm">Advanced LLMs break down complex papers into plain English and technical insights.</p>
            </div>
            <div className="p-6 rounded-2xl bg-card border border-border shadow-sm">
              <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center text-green-600 mb-4">
                <BarChart3 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg mb-2">Business Impact</h3>
              <p className="text-muted-foreground text-sm">Instantly understand the practical applications and ROI of new research.</p>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-8 text-center text-muted-foreground text-sm border-t border-border">
        &copy; {new Date().getFullYear()} PaperLens. All rights reserved.
      </footer>
    </div>
  );
}
