import {useUsage} from "@/hooks/use-usage";
export function UsageAllowance() {
  const {data,error} = useUsage();
  if(error) return <p className="text-sm text-muted-foreground">Usage status currently unavailable.</p>;
  if(!data) return null;
  if(data.unlimited) return <p className="text-sm text-muted-foreground">Unlimited assessments and chat</p>;
  const reset = new Date(data.reset).toLocaleDateString(undefined,{month:"long",day:"numeric",timeZone:"UTC"});
  return <div className="rounded-xl border border-border bg-card p-4 text-sm" role="status">
    <p className="font-medium">{data.assessmentsRemaining} of 4 assessments remaining</p>
    <p className="text-muted-foreground">{data.chatRemaining} of 20 chat messages remaining · Resets {reset} (UTC)</p>
    {!data.budgetAvailable && <p className="text-destructive mt-1">The community AI budget is currently exhausted.</p>}
  </div>;
}
