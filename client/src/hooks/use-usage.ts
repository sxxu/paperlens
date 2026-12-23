import { useQuery } from "@tanstack/react-query";
export type UsageStatus = {unlimited:boolean; assessmentsRemaining:number|null; chatRemaining:number|null; reset:string; budgetAvailable:boolean};
export function useUsage() {
  return useQuery<UsageStatus>({queryKey:["/api/usage"],staleTime:0,refetchOnWindowFocus:true,refetchInterval:30000});
}
