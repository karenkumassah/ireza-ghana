// Shared validation for tip records. Used by admin.html before writing to Firestore.
export const RESULTS = ["pending", "won", "lost", "void"];
export const TIERS = ["free", "vip", "vvip"];

export function validateTip(t) {
  const errors = [];
  if (!t || typeof t !== "object") return ["Tip is missing."];
  if (typeof t.match !== "string" || !t.match.trim() || t.match.trim().length > 120) errors.push("Match must be 1 to 120 characters.");
  if (typeof t.league !== "string" || t.league.length > 80) errors.push("League must be 80 characters or fewer.");
  if (typeof t.kickoff !== "string" || !t.kickoff.trim() || t.kickoff.length > 40) errors.push("Kick-off time is required.");
  if (typeof t.prediction !== "string" || !t.prediction.trim() || t.prediction.length > 120) errors.push("Prediction must be 1 to 120 characters.");
  if (typeof t.odds !== "number" || !Number.isFinite(t.odds) || t.odds < 1 || t.odds > 1000) errors.push("Odds must be a number from 1.01 to 1000.");
  if (t.result !== undefined && !RESULTS.includes(t.result)) errors.push("Result must be pending, won, lost or void.");
  return errors;
}

// Returns the Firestore collection a tip belongs to for a given tier.
export function collectionForTier(tier) {
  if (tier === "free") return "free_tips";
  if (tier === "vip") return "vip_tips";
  if (tier === "vvip") return "vvip_tips";
  throw new Error("Unknown tier: " + tier);
}

// A subscription grants access only when it is active and has not expired.
export function hasAccess(subscription, tier, now = new Date()) {
  if (tier === "free") return true;
  if (!subscription || subscription.active !== true) return false;
  const expires = subscription.expiresAt instanceof Date ? subscription.expiresAt : new Date(subscription.expiresAt);
  if (!(expires > now)) return false;
  if (tier === "vip") return subscription.tier === "vip" || subscription.tier === "vvip";
  if (tier === "vvip") return subscription.tier === "vvip";
  return tier === "free";
}
