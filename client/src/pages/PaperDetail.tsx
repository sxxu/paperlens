import { useRoute, Link } from "wouter";
import { usePaper, useAnalyzePaper } from "@/hooks/use-papers";
import { StatusBadge } from "@/components/StatusBadge";
import { 
  Sparkles, 
  BarChart3, 
  BookOpen, 
  Download, 
  ExternalLink,
  Loader2,
  ArrowLeft,
  Copy,
  Check
} from "lucide-react";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

function formatContent(text: string | null | undefined): JSX.Element[] {
  if (!text) return [];
  
  let cleaned = text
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
    
    const formatLine = (line: string) => {
      return line
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')
        .replace(/^[-•*]\s*/, '')
        .trim();
    };
    
    if (hasSubItems) {
      return (
        <div key={sectionIndex} className="mb-6 last:mb-0">
          <h4 
            className="font-semibold text-foreground mb-2"
            dangerouslySetInnerHTML={{ __html: formatLine(title) }}
          />
          <ul className="space-y-2 ml-1">
            {bullets.map((bullet, bulletIndex) => (
              <li key={bulletIndex} className="flex gap-2">
                <span className="text-muted-foreground mt-1.5 text-xs">•</span>
                <span 
                  className="leading-relaxed text-foreground/90"
                  dangerouslySetInnerHTML={{ __html: formatLine(bullet) }}
                />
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
          <span 
            className="leading-relaxed"
            dangerouslySetInnerHTML={{ __html: formatLine(section) }}
          />
        </div>
      );
    }
    
    return (
      <p 
        key={sectionIndex} 
        className="mb-4 last:mb-0 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: formatLine(section) }}
      />
    );
  });
}

export default function PaperDetail() {
  const [, params] = useRoute("/paper/:id");
  const id = parseInt(params?.id || "0");
  const { data: paper, isLoading } = usePaper(id);
  const { mutate: analyze, isPending: isAnalyzing } = useAnalyzePaper();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  if (isLoading) {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  if (!paper) {
    return (
      <div className="h-[50vh] flex items-center justify-center text-muted-foreground">
        Paper not found
      </div>
    );
  }

  const handleAnalyze = () => {
    analyze(id, {
      onSuccess: () => {
        toast({ title: "Analysis started", description: "The AI is processing the document." });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Error", description: "Failed to start analysis." });
      }
    });
  };

  const handleCopyLink = async () => {
    if (!paper || !paper.feedSlug) return;
    const feedUrl = `${window.location.origin}/news/${paper.feedSlug}`;
    try {
      await navigator.clipboard.writeText(feedUrl);
      setCopied(true);
      toast({ title: "Link copied", description: "Shareable link copied to clipboard" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Failed to copy link" });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Back Link */}
      <Link 
        href="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        data-testid="link-back-to-dashboard"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      {/* Header */}
      <div className="flex flex-col gap-4 pb-6 border-b border-border">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground leading-tight">
              {paper.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
              {paper.authors && paper.authors.length > 0 && <span>{paper.authors.join(", ")}</span>}
              {paper.venue && (
                <>
                  <span className="w-1 h-1 bg-muted-foreground/30 rounded-full" />
                  <span className="font-medium text-foreground">{paper.venue} {paper.year}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={paper.processingStatus} />
            {paper.processingStatus !== "completed" && paper.processingStatus !== "processing" && (
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
                data-testid="button-analyze"
              >
                {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Analyze
              </button>
            )}
          </div>
        </div>
        
        {/* Document Actions */}
        <div className="flex flex-wrap items-center gap-4">
          <a 
            href={paper.fileUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-sm font-medium hover:bg-secondary/80 transition-colors"
            data-testid="link-download-pdf"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </a>
          <a 
            href={paper.fileUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            data-testid="link-open-pdf"
          >
            <ExternalLink className="w-4 h-4" />
            Open in new tab
          </a>
          {paper.feedSlug && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyLink}
              className="gap-2"
              data-testid="button-copy-link"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? "Copied" : "Share Link"}
            </Button>
          )}
        </div>
      </div>

      {/* Analysis Content */}
      <div className="flex flex-col">
        {paper.summary ? (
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
                    {formatContent(paper.summary.plainEnglish)}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="novelty" className="mt-0 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                  <h3 className="font-serif font-bold text-xl mb-4 text-foreground">Technical Novelty</h3>
                  <div className="text-foreground" data-testid="text-novelty">
                    {formatContent(paper.summary.technicalNovelty)}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="impact" className="mt-0 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
                  <h3 className="font-serif font-bold text-xl mb-4 text-foreground">Business Impact</h3>
                  <div className="text-foreground" data-testid="text-impact">
                    {formatContent(paper.summary.businessImpact)}
                  </div>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-card border border-border border-dashed rounded-xl p-8 text-center">
            <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium">Analysis Pending</h3>
            <p className="text-muted-foreground mt-2 max-w-xs mx-auto">
              This paper hasn't been analyzed yet. Click the button below to generate insights.
            </p>
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="mt-6 px-6 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:transform-none"
              data-testid="button-start-analysis"
            >
              {isAnalyzing ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Analyzing...
                </span>
              ) : "Start Analysis"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
