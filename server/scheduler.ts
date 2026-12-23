import cron from "node-cron";
import { runFullRefresh } from "./auto-seed";

export function initScheduler(): void {
  console.log("[Scheduler] Initializing bi-weekly schedule (Monday 6:00 AM Pacific)...");
  
  cron.schedule(
    "0 6 * * 1",
    async () => {
      const now = new Date();
      const weekNumber = Math.floor((now.getTime() / (7 * 24 * 60 * 60 * 1000)));
      
      if (weekNumber % 2 === 0) {
        console.log("[Scheduler] Bi-weekly trigger: running full refresh...");
        await runFullRefresh();
      } else {
        console.log("[Scheduler] Skipping this Monday (odd week).");
      }
    },
    {
      timezone: "America/Los_Angeles"
    }
  );
  
  console.log("[Scheduler] Bi-weekly schedule registered.");
}
