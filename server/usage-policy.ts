export const OWNER_EMAIL = "stevenxu1994@gmail.com";
export const MODEL = "claude-sonnet-5-6";
export const MONTHLY_BUDGET = 10_000_000; // USD microdollars
export const RESERVATION = 300_000;
export const MAX_INPUT_TOKENS = 100_000;
export const MAX_OUTPUT_TOKENS = 8192;
export type UsageKind = "assessment" | "chat";
export const LIMITS = { assessment: 4, chat: 20 } as const;
export function period(date = new Date()) {
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  const reset = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth()+1, 1));
  return { month: start.toISOString().slice(0, 7), reset: reset.toISOString() };
}
export function isOwner(claims: { email?: string; verifiedClerk?: boolean }) {
  return claims.verifiedClerk === true && claims.email?.trim().toLowerCase() === OWNER_EMAIL;
}
export function cost(input: number, output: number) {
  return input * 2 + output * 10;
}
export function quotaAllowed(count: number, kind: UsageKind, spent: number) {
  return count < LIMITS[kind] && spent + RESERVATION <= MONTHLY_BUDGET;
}
