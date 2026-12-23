import test from "node:test";
import assert from "node:assert/strict";
import { verifiedIdentity, chooseLegacyAccount, type ClerkProfile } from "./clerk-link.ts";

const profile: ClerkProfile = { id: "user_1", primaryEmailAddressId: "email_1", emailAddresses: [
  { id: "email_1", emailAddress: " Test@Example.com ", verification: { status: "verified" } },
], firstName: null, lastName: null, imageUrl: "" };
test("verified primary address is normalized without wildcard matching", () => {
  assert.deepEqual(verifiedIdentity(profile), { subject: "user_1", email: "test@example.com" });
});
test("unverified or non-primary verified addresses cannot link", () => {
  assert.throws(() => verifiedIdentity({...profile, emailAddresses: [{...profile.emailAddresses[0], verification: {status:"unverified"}}]}));
  assert.throws(() => verifiedIdentity({...profile, primaryEmailAddressId:"other"}));
});
test("legacy match retains original ID; ambiguous and already-linked identities fail", () => {
  const legacy = {id:"replit-original-id", clerkUserId:null};
  assert.equal(chooseLegacyAccount([legacy], "user_1")?.id, legacy.id);
  assert.equal(chooseLegacyAccount([], "user_1"), undefined);
  assert.throws(() => chooseLegacyAccount([legacy, {...legacy, id:"other"}], "user_1"));
  assert.throws(() => chooseLegacyAccount([{id:"old", clerkUserId:"user_2"}], "user_1"));
});
