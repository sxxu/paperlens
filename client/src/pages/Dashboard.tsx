import { useState } from "react";
import { UsageAllowance } from "@/components/UsageAllowance";
import { usePapers } from "@/hooks/use-papers";
import { StatusBadge } from "@/components/StatusBadge";
import { Link } from "wouter";
import { 
  Search, 
  FileText, 
  ArrowRight, 
  Plus, 
  Loader2,
  Calendar,
  Trash2,
  Link2,
  Check
} from "lucide-react";
import { format } from "date-fns";
import { useDeletePaper } from "@/hooks/use-papers";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const { data: papers, isLoading } = usePapers(search);
  const { mutate: deletePaper } = useDeletePaper();
  const { toast } = useToast();

  const handleCopyLink = async (e: React.MouseEvent, paper: { id: number; feedSlug?: string | null }) => {
    e.preventDefault();
    if (!paper.feedSlug) return;
    
    const shareUrl = `${window.location.origin}/news/${paper.feedSlug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(paper.id);
      toast({ title: "Link copied!", description: "Share this paper with others." });
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast({ title: "Failed to copy", variant: "destructive" });
    }
  };

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.preventDefault(); // Prevent navigation
    if (confirm("Are you sure you want to delete this paper?")) {
      deletePaper(id, {
        onSuccess: () => {
          toast({ title: "Paper deleted", description: "The paper has been removed successfully." });
        }
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Research Library</h1>
          <p className="text-muted-foreground mt-1">Manage and analyze your research papers.</p>
        </div>
        <Link 
          href="/upload" 
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all duration-200"
        >
          <Plus className="w-4 h-4" />
          Add New Paper
        </Link>
      </div>

      <UsageAllowance />
      {/* Search & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 relative group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <input
            type="text"
            placeholder="Search papers by title, author, or venue..."
            className="block w-full pl-10 pr-3 py-3 rounded-xl border border-border bg-card shadow-sm placeholder:text-muted-foreground focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        {/* Simple stat card */}
        <div className="bg-card border border-border rounded-xl p-3 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center text-accent-foreground">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">Total Papers</p>
              <p className="text-xs text-muted-foreground">in your library</p>
            </div>
          </div>
          <span className="text-2xl font-bold text-foreground pr-2">
            {papers?.length || 0}
          </span>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      ) : papers?.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-2xl border border-dashed border-border">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-foreground">No papers found</h3>
          <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
            Get started by uploading your first research paper for analysis.
          </p>
          <Link 
            href="/upload" 
            className="mt-6 inline-flex items-center gap-2 text-primary font-medium hover:underline"
          >
            Upload a paper <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {papers?.map((paper) => (
            <Link key={paper.id} href={`/paper/${paper.id}`}>
              <div className="group bg-card border border-border rounded-xl p-5 shadow-sm hover:shadow-md hover:border-primary/50 transition-all duration-200 cursor-pointer relative overflow-hidden">
                <div className="flex flex-col sm:flex-row gap-4 justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-lg font-serif font-bold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                        {paper.title}
                      </h3>
                      <StatusBadge status={paper.processingStatus} />
                    </div>
                    
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                      {paper.venue && (
                        <span className="inline-flex items-center gap-1.5 bg-secondary px-2 py-0.5 rounded text-xs font-medium text-secondary-foreground">
                          {paper.venue}
                        </span>
                      )}
                      {paper.year && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {paper.year}
                        </span>
                      )}
                      {paper.authors && (
                        <span className="line-clamp-1">
                          {paper.authors.join(", ")}
                        </span>
                      )}
                    </div>
                    
                    {paper.summary?.plainEnglish && (
                      <p className="mt-3 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                        {paper.summary.plainEnglish}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex flex-col justify-between items-end gap-4 min-w-[100px]">
                    <span className="text-xs text-muted-foreground">
                      Added {format(new Date(paper.createdAt), 'MMM d, yyyy')}
                    </span>
                    <div className="flex items-center gap-2">
                      {paper.feedSlug && (
                        <button 
                          onClick={(e) => handleCopyLink(e, paper)}
                          className="p-2 rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto"
                          title="Copy shareable link"
                          data-testid={`button-copy-link-${paper.id}`}
                        >
                          {copiedId === paper.id ? (
                            <Check className="w-4 h-4 text-green-500" />
                          ) : (
                            <Link2 className="w-4 h-4" />
                          )}
                        </button>
                      )}
                      <button 
                        onClick={(e) => handleDelete(e, paper.id)}
                        className="p-2 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto"
                        title="Delete paper"
                        data-testid={`button-delete-${paper.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <span className="p-2 rounded-lg bg-primary/5 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
