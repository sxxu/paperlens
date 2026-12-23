import { cn } from "@/lib/utils";
import { CheckCircle2, Clock, AlertCircle } from "lucide-react";

type Status = "pending" | "processing" | "completed" | "failed";

export function StatusBadge({ status }: { status: string }) {
  const normalizedStatus = status.toLowerCase() as Status;

  const styles = {
    pending: "bg-yellow-500/10 text-yellow-600 border-yellow-200",
    processing: "bg-blue-500/10 text-blue-600 border-blue-200 animate-pulse",
    completed: "bg-green-500/10 text-green-600 border-green-200",
    failed: "bg-red-500/10 text-red-600 border-red-200",
  };

  const icons = {
    pending: Clock,
    processing: Clock,
    completed: CheckCircle2,
    failed: AlertCircle,
  };

  const Icon = icons[normalizedStatus] || Clock;

  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border",
      styles[normalizedStatus] || styles.pending
    )}>
      <Icon className="w-3.5 h-3.5" />
      <span className="capitalize">{status}</span>
    </span>
  );
}
