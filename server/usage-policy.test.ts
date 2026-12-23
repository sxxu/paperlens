import { test } from "node:test";
import assert from "node:assert/strict";
import { period, isOwner, quotaAllowed, cost, RESERVATION, MONTHLY_BUDGET, MAX_INPUT_TOKENS, MAX_OUTPUT_TOKENS } from "./usage-policy.ts";
test("four assessments and twenty chat messages", () => {
  assert.equal(quotaAllowed(3,"assessment",0),true);
  assert.equal(quotaAllowed(4,"assessment",0),false);
  assert.equal(quotaAllowed(19,"chat",0),true);
  assert.equal(quotaAllowed(20,"chat",0),false);
});
test("owner exemption needs verified identity", () => {
  assert.equal(isOwner({email:"STEVENXU1994@gmail.com",verifiedClerk:true}),true);
  assert.equal(isOwner({email:"stevenxu1994@gmail.com"}),false);
  assert.equal(isOwner({email:"different@example.com",verifiedClerk:true}),false);
});
test("UTC calendar month reset across December", () => {
  assert.deepEqual(period(new Date("2026-12-31T23:59:59Z")), {month:"2026-12",reset:"2027-01-01T00:00:00.000Z"});
});
test("worst-case reservation and global budget", () => {
  assert.ok(cost(MAX_INPUT_TOKENS,MAX_OUTPUT_TOKENS) < RESERVATION);
  assert.equal(quotaAllowed(0,"chat",MONTHLY_BUDGET-RESERVATION),true);
  assert.equal(quotaAllowed(0,"chat",MONTHLY_BUDGET-RESERVATION+1),false);
});
