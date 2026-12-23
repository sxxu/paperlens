import { useState } from "react";
import { UsageAllowance } from "@/components/UsageAllowance";
import { useUsage } from "@/hooks/use-usage";
import { ObjectUploader } from "@/components/ObjectUploader";
import { VercelBlobUploader } from "@/components/VercelBlobUploader";
import { useCreatePaper } from "@/hooks/use-papers";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Loader2, UploadCloud, FileText, CheckCircle2, Sparkles } from "lucide-react";

export default function Upload() {
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [filePath, setFilePath] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  
  const { mutate: createPaper, isPending } = useCreatePaper();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const {data: usage} = useUsage();
  const blocked = !!usage && !usage.unlimited && (usage.assessmentsRemaining === 0 || !usage.budgetAvailable);

  const handleUploadComplete = (result: any) => {
    if (result.successful && result.successful.length > 0) {
      const file = result.successful[0];
      const objectPath = file.meta.objectPath;
      
      setFileUrl(file.meta.fileUrl || objectPath);
      setFilePath(objectPath);
      setFileName(file.name);
      
      // Auto-fill title from filename
      const titleFromFilename = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
      setTitle(titleFromFilename);
      
      toast({
        title: "Upload successful",
        description: "PDF uploaded. Click 'Analyze' to extract details and generate insights.",
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileUrl) {
      toast({ variant: "destructive", title: "Missing file", description: "Please upload a PDF first." });
      return;
    }

    createPaper({
      title: title || fileName || "Untitled Paper",
      fileUrl: fileUrl,
      filePath: filePath || fileUrl,
    }, {
      onSuccess: () => {
        toast({ title: "Paper added", description: "AI is now extracting details and analyzing the paper." });
        setLocation("/");
      },
      onError: (err) => {
        toast({ variant: "destructive", title: "Error", description: err.message });
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">Upload Research Paper</h1>
        <p className="text-muted-foreground mt-2">
          Upload a PDF and our AI will automatically extract the title, authors, venue, and year.
        </p>
      </div>

      <UsageAllowance />
      <div className="bg-card border border-border rounded-2xl p-8 shadow-sm">
        {/* File Upload */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-foreground mb-3">Upload PDF Document</label>
          
          {blocked ? <p className="text-sm text-destructive">Your free assessment allowance is unavailable until the next monthly reset.</p> : !fileUrl ? (
            import.meta.env.VITE_STORAGE_PROVIDER === "vercel_blob" ? (
              <VercelBlobUploader
                maxFileSize={20 * 1024 * 1024}
                buttonClassName="w-full h-48 border-2 border-dashed border-border rounded-xl hover:border-primary/50 hover:bg-primary/5 transition-all flex flex-col items-center justify-center gap-3 group bg-transparent text-muted-foreground hover:text-primary"
                onComplete={handleUploadComplete}
              >
                <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                  <UploadCloud className="w-7 h-7" />
                </div>
                <div className="text-center">
                  <span className="font-semibold text-primary">Click to upload</span>
                  <p className="text-xs text-muted-foreground mt-1">PDF files only (max 20MB)</p>
                </div>
              </VercelBlobUploader>
            ) : (
            <ObjectUploader
              maxNumberOfFiles={1}
              maxFileSize={20 * 1024 * 1024}
              buttonClassName="w-full h-48 border-2 border-dashed border-border rounded-xl hover:border-primary/50 hover:bg-primary/5 transition-all flex flex-col items-center justify-center gap-3 group bg-transparent text-muted-foreground hover:text-primary"
              onGetUploadParameters={async (file) => {
                const res = await fetch("/api/uploads/request-url", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    name: file.name,
                    size: file.size,
                    contentType: file.type,
                  }),
                });
                const { uploadURL, objectPath } = await res.json();
                file.meta = { ...file.meta, objectPath };
                return {
                  method: "PUT",
                  url: uploadURL,
                  headers: { "Content-Type": file.type },
                };
              }}
              onComplete={handleUploadComplete}
            >
              <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <UploadCloud className="w-7 h-7" />
              </div>
              <div className="text-center">
                <span className="font-semibold text-primary">Click to upload</span> or drag and drop
                <p className="text-xs text-muted-foreground mt-1">PDF files only (max 20MB)</p>
              </div>
            </ObjectUploader>
            )
          ) : (
            <div className="flex items-center justify-between p-4 bg-primary/5 border border-primary/20 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center text-primary">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{fileName}</p>
                  <p className="text-xs text-muted-foreground">Ready for analysis</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <button 
                  onClick={() => {
                    setFileUrl(null);
                    setFilePath(null);
                    setTitle("");
                  }} 
                  className="text-xs text-destructive hover:underline ml-2"
                >
                  Remove
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Info box about auto-extraction */}
        {fileUrl && (
          <div className="mb-6 p-4 bg-accent/10 border border-accent/20 rounded-xl">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-accent-foreground mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-foreground">AI-Powered Extraction</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Our AI will automatically extract the paper title, authors, publication venue, and year from the PDF.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Optional title override */}
        {fileUrl && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                Title (optional - will be extracted from PDF)
              </label>
              <input
                className="w-full px-4 py-2.5 rounded-lg bg-background border border-border focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                placeholder="Leave blank to auto-extract from PDF"
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={!fileUrl || isPending || blocked}
              className="w-full px-6 py-3 rounded-xl font-semibold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 active:shadow-md disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transition-all duration-200 ease-out flex items-center justify-center gap-2"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Analyze Paper
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
