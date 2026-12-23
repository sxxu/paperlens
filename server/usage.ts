import { pool } from "./db";
import { randomUUID } from "node:crypto";
import { LIMITS, MONTHLY_BUDGET, RESERVATION, period, isOwner, quotaAllowed } from "./usage-policy";
import type { UsageKind } from "./usage-policy";
export type Claims = { sub: string; email?: string; verifiedClerk?: boolean };
export type Permit = { id: string | null; month: string };
export class UsageError extends Error {
  status = 429;
}
export function usageEnabled() { return process.env.VERCEL === "1" || process.env.AUTH_PROVIDER === "clerk"; }
export async function usageStatus(claims: Claims) {
  const { month, reset } = period();
  if (!usageEnabled() || isOwner(claims)) return { unlimited: true, reset, assessmentsRemaining: null, chatRemaining: null, budgetAvailable: true };
  const result = await pool.query("select kind, count(*)::int as count from ai_usage where month=$1 and user_id=$2 group by kind", [month, claims.sub]);
  const counts = Object.fromEntries(result.rows.map(row => [row.kind, row.count]));
  const total = await pool.query("select coalesce(sum(cost_micros),0)::int as spent from ai_usage where month=$1", [month]);
  return { unlimited: false, reset, assessmentsRemaining: Math.max(0,LIMITS.assessment-(counts.assessment || 0)), chatRemaining: Math.max(0,LIMITS.chat-(counts.chat || 0)), budgetAvailable: total.rows[0].spent + RESERVATION <= MONTHLY_BUDGET };
}
export async function requireUploadQuota(claims: Claims) {
  const status = await usageStatus(claims);
  if (!status.unlimited && (status.assessmentsRemaining === 0 || !status.budgetAvailable)) throw new UsageError("Monthly assessment allowance reached. Resets " + status.reset.slice(0,10) + " UTC.");
}
export async function reserveUsage(claims: Claims, kind: UsageKind): Promise<Permit> {
  const { month, reset } = period();
  if (!usageEnabled() || isOwner(claims)) return { id: null, month };
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("AI service not configured");
  const conn = await pool.connect();
  try {
    await conn.query("BEGIN");
    // One transaction lock for the month serializes both global spend and per-user counters.
    await conn.query("SELECT pg_advisory_xact_lock(hashtext($1))", ["paperlens-ai-"+month]);
    const { rows } = await conn.query("select count(*) filter(where user_id=$2 and kind=$3)::int as count, coalesce(sum(cost_micros),0)::int as spent from ai_usage where month=$1", [month, claims.sub, kind]);
    if (!quotaAllowed(rows[0].count,kind,rows[0].spent)) throw new UsageError("Monthly "+kind+" allowance or community budget reached. Resets "+reset.slice(0,10)+" UTC.");
    const id = randomUUID();
    await conn.query("insert into ai_usage(id,month,user_id,kind,cost_micros) values($1,$2,$3,$4,$5)", [id,month,claims.sub,kind,RESERVATION]);
    await conn.query("COMMIT");
    return { id, month };
  } catch(error) {
    await conn.query("ROLLBACK");
    throw error;
  } finally { conn.release(); }
}
export async function settleUsage(permit: Permit, costMicros: number) {
  if (permit.id && Number.isSafeInteger(costMicros) && costMicros >= 0) {
    await pool.query("update ai_usage set cost_micros=$1 where id=$2 and month=$3", [costMicros, permit.id, permit.month]);
  }
}
export async function cancelBeforeInference(permit: Permit) {
  if (permit.id) await pool.query("delete from ai_usage where id=$1 and month=$2", [permit.id,permit.month]);
}
