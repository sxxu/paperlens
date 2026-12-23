// Only a verified primary email returned by Clerk's Backend API is eligible.
export type ClerkProfile = {
  id: string;
  primaryEmailAddressId: string | null;
  emailAddresses: { id: string; emailAddress: string; verification: { status: string } | null }[];
  firstName: string | null;
  lastName: string | null;
  imageUrl: string;
};

export function verifiedIdentity(profile: ClerkProfile) {
  const primary = profile.emailAddresses.find(e => e.id === profile.primaryEmailAddressId);
  const email = primary?.emailAddress.trim().toLowerCase();
  if (!profile.id || !email || primary?.verification?.status !== "verified") {
    throw new Error("A verified primary email is required.");
  }
  return { subject: profile.id, email };
}

export function chooseLegacyAccount<T extends { id: string; clerkUserId: string | null }>(
  candidates: T[], subject: string,
): T | undefined {
  if (candidates.length > 1) throw new Error("Ambiguous legacy identity.");
  const candidate = candidates[0];
  if (candidate?.clerkUserId && candidate.clerkUserId !== subject) {
    throw new Error("Legacy account already linked.");
  }
  return candidate;
}
