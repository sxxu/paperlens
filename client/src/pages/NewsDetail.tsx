import { useRoute } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Sparkles, 
  BarChart3, 
  BookOpen, 
  ExternalLink,
  Loader2,
  ArrowLeft,
  Building2,
  Copy,
  Check
} from "lucide-react";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import type { NewsItem } from "@shared/schema";

function sanitizeHtml(text: string): string {
  return text.replace(/<[^>]*>/g, '');
}

function formatContent(text: string | null | undefined): JSX.Element[] {
  if (!text) return [];
  
  let cleaned = sanitizeHtml(text)
    .replace(/^\{["']/g, '')
    .replace(/["']\}$/g, '')
    .trim();

  const isJsonArray = cleaned.includes('","') || cleaned.includes("','");
  
  let sections: string[] = [];
  
  if (isJsonArray) {
    sections = cleaned.split(/["'],\s*["']/).map(s => s.trim()).filter(Boolean);
  } else {
    sections = cleaned.split(/\n\n+/).filter(p => p.trim());
  }
  
  return sections.map((section, sectionIndex) => {
    const lines = section.split('\n').filter(l => l.trim());
    
    const title = lines[0];
    const bullets = lines.slice(1).filter(l => /^\s*[-•*]\s/.test(l) || l.trim().startsWith('-'));
    const hasSubItems = bullets.length > 0;
    
    const formatLine = (line: string): { text: string; hasBold: boolean } => {
      const stripped = line.replace(/^[-•*]\s*/, '').trim();
      const hasBold = /\*\*[^*]+\*\*/.test(stripped);
      return { text: stripped, hasBold };
    };

    const renderFormattedText = (line: string, key: string) => {
      const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
      return (
        <span key={key}>
          {parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={i}>{part.slice(2, -2)}</strong>;
            } else if (part.startsWith('*') && part.endsWith('*')) {
              return <em key={i}>{part.slice(1, -1)}</em>;
            }
            return part;
          })}
        </span>
      );
    };
    
    if (hasSubItems) {
      return (
        <div key={sectionIndex} className="mb-6 last:mb-0">
          <h4 className="font-semibold text-foreground mb-2">
            {renderFormattedText(formatLine(title).text, `title-${sectionIndex}`)}
          </h4>
          <ul className="space-y-2 ml-1">
            {bullets.map((bullet, bulletIndex) => (
              <li key={bulletIndex} className="flex gap-2">
                <span className="text-muted-foreground mt-1.5 text-xs">•</span>
                <span className="leading-relaxed text-foreground/90">
                  {renderFormattedText(formatLine(bullet).text, `bullet-${sectionIndex}-${bulletIndex}`)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      );
    }
    
    const isSingleBullet = /^[-•*]\s/.test(section.trim());
    if (isSingleBullet) {
      return (
        <div key={sectionIndex} className="flex gap-2 mb-3">
          <span className="text-muted-foreground mt-1">•</span>
          <span className="leading-relaxed">
            {renderFormattedText(formatLine(section).text, `single-${sectionIndex}`)}
          </span>
        </div>
      );
    }
    
    return (
      <p key={sectionIndex} className="mb-4 last:mb-0 leading-relaxed">
        {renderFormattedText(formatLine(section).text, `para-${sectionIndex}`)}
      </p>
    );
  });
}

function getCompanyColor(company: string) {
  const colors: Record<string, string> = {
    "Meta": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
    "Google": "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
    "Netflix": "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
    "Pinterest": "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300",
    "Kuaishou": "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
    "Alibaba": "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
    "Amazon": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
    "Spotify": "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
    "ByteDance": "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300",
    "LinkedIn": "bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-300",
  };
  return colors[company] || "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300";
}

export default function NewsDetail() {
  const [, params] = useRoute("/news/:slug");
  const slug = params?.slug || "";
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleShareLink = async () => {
    const feedUrl = `${window.location.origin}/news/${slug}`;
    try {
      await navigator.clipboard.writeText(feedUrl);
      setCopied(true);
      toast({ title: "Link copied", description: "Shareable link copied to clipboard" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Failed to copy link" });
    }
  };

  const { data: item, isLoading, refetch } = useQuery<NewsItem>({
    queryKey: ["/api/news", slug],
    enabled: !!slug,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (data?.analysisStatus === "processing") return 2000;
      return false;
    },
  });

  const { mutate: analyze, isPending: isAnalyzing } = useMutation({
    mutationFn: () => apiRequest("POST", `/api/news/${slug}/analyze`),
    onSuccess: () => {
      toast({ title: "Analysis started", description: "The AI is processing this paper." });
      refetch();
    },
    onError: (error: Error) => {
      if (error.message.startsWith("401")) {
        toast({ variant: "destructive", title: "Authentication required", description: "Please log in to analyze papers." });
      } else {
        toast({ variant: "destructive", title: "Error", description: "Failed to start analysis. Please try again." });
      }
    }
  });

  if (isLoading) {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="h-[50vh] flex items-center justify-center text-muted-foreground">
        Paper not found
      </div>
    );
  }

  const hasAnalysis = item.analysisStatus === "completed" && item.plainEnglish;
  const isProcessing = item.analysisStatus === "processing";
  const isFailed = item.analysisStatus === "failed";

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back Link */}
      <button 
        onClick={() => window.history.back()}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        data-testid="button-back-to-feed"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to News Feed
      </button>

      {/* Header */}
      <div className="flex flex-col gap-4 pb-6 border-b border-border">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${getCompanyColor(item.company)}`}>
                {item.company}
              </span>
              <Badge variant="outline" className="text-xs capitalize">
                {item.sourceType}
              </Badge>
              {item.venue && (
                <Badge variant="secondary" className="text-xs">
                  {item.venue} {item.year}
                </Badge>
              )}
            </div>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground leading-tight">
              {item.title}
            </h1>
            {item.authors && item.authors.length > 0 && (
              <p className="text-sm text-muted-foreground">
                {item.authors.join(", ")}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {isProcessing && (
              <Badge variant="secondary" className="animate-pulse">
                <Loader2 className="w-3 h-3 animate-spin mr-1" />
                Analyzing
              </Badge>
            )}
            {!hasAnalysis && !isProcessing && (
              <Button
                onClick={() => analyze()}
                disabled={isAnalyzing}
                data-testid="button-analyze-news"
              >
                {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                Analyze
              </Button>
            )}
          </div>
        </div>
        
        {/* Original Summary & External Link */}
        {item.summary && (
          <div className="bg-muted/50 rounded-lg p-4">
            <p className="text-sm text-foreground/80 leading-relaxed">{item.summary}</p>
          </div>
        )}

        <div className="flex items-center gap-4">
          <a 
            href={item.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-sm font-medium hover:bg-secondary/80 transition-colors"
            data-testid="link-external-paper"
          >
            <ExternalLink className="w-4 h-4" />
            View Original Paper
          </a>
          <Button
            variant="outline"
            size="sm"
            onClick={handleShareLink}
            className="gap-2"
            data-testid="button-share-link"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? "Copied" : "Share Link"}
          </Button>
        </div>

        {item.tags && item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {item.tags.map((tag, i) => (
              <span 
                key={i} 
                className="text-xs px-2 py-0.5 bg-secondary text-secondary-foreground rounded-md"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Analysis Content */}
      <div className="flex flex-col">
        {hasAnalysis ? (
          <Tabs defaultValue="plain-english" className="flex flex-col">
            <TabsList className="bg-muted/50 p-1 rounded-xl mb-6 w-full justify-start overflow-x-auto">
              <TabsTrigger value="plain-english" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm" data-testid="tab-summary">
                <BookOpen className="w-4 h-4 mr-2" /> Summary
              </TabsTrigger>
              <TabsTrigger value="novelty" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm" data-testid="tab-novelty">
                <Sparkles className="w-4 h-4 mr-2" /> Novelty
              </TabsTrigger>
              <TabsTrigger value="impact" className="rounded-lg data-[state=active]:bg-background data-[state=active]:shadow-sm" data-testid="tab-impact">
                <BarChart3 className="w-4 h-4 mr-2" /> Business Impact
              </TabsTrigger>
            </TabsList>
            
            <div className="space-y-6">
              <TabsContent value="plain-english" className="mt-0 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                  <h3 className="font-serif font-bold text-xl mb-4 text-foreground">Plain English Summary</h3>
                  <div className="text-foreground" data-testid="text-summary">
                    {formatContent(item.plainEnglish)}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="novelty" className="mt-0 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                  <h3 className="font-serif font-bold text-xl mb-4 text-foreground">Technical Novelty</h3>
                  <div className="text-foreground" data-testid="text-novelty">
                    {formatContent(item.technicalNovelty)}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="impact" className="mt-0 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                  <h3 className="font-serif font-bold text-xl mb-4 text-foreground">Business Impact</h3>
                  <div className="text-foreground" data-testid="text-impact">
                    {formatContent(item.businessImpact)}
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        ) : isProcessing ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-card border border-border border-dashed rounded-xl p-8 text-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
            <h3 className="text-lg font-medium">Analyzing Paper</h3>
            <p className="text-muted-foreground mt-2 max-w-xs mx-auto">
              The AI is processing this paper. This usually takes about 10-20 seconds.
            </p>
          </div>
        ) : isFailed ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-card border border-destructive/50 border-dashed rounded-xl p-8 text-center">
            <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-destructive" />
            </div>
            <h3 className="text-lg font-medium">Analysis Failed</h3>
            <p className="text-muted-foreground mt-2 max-w-xs mx-auto">
              {item.plainEnglish || "The analysis could not be completed. Please try again."}
            </p>
            <Button
              onClick={() => analyze()}
              disabled={isAnalyzing}
              className="mt-6"
              data-testid="button-retry-analysis"
            >
              {isAnalyzing ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Retrying...
                </span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Retry Analysis
                </>
              )}
            </Button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-card border border-border border-dashed rounded-xl p-8 text-center">
            <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium">Analysis Available</h3>
            <p className="text-muted-foreground mt-2 max-w-xs mx-auto">
              Get a detailed breakdown with summary, technical novelty, and business impact analysis.
            </p>
            <Button
              onClick={() => analyze()}
              disabled={isAnalyzing}
              className="mt-6"
              data-testid="button-start-analysis"
            >
              {isAnalyzing ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Starting...
                </span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Analysis
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
