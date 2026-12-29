// Mobile Money payment helpers. Shared by pay.html (member submits) and admin.html (owner approves).
export const NETWORKS = [
  { id: "mtn", label: "MTN MoMo" },
  { id: "telecel", label: "Telecel Cash" },
  { id: "at", label: "AirtelTigo Money" }
];

// Checks a payment submitted by a member before it is written to Firestore.
export function validatePayment(p) {
  const errors = [];
  if (!p || typeof p !== "object") return ["Payment details are missing."];
  if (!["vip", "vvip"].includes(p.plan)) errors.push("Choose a plan.");
  if (!NETWORKS.some(n => n.id === p.network)) errors.push("Choose a Mobile Money network.");
  if (typeof p.senderNumber !== "string" || !/^0\d{9}$/.test(p.senderNumber)) errors.push("Enter the 10-digit Mobile Money number you paid from (for example 0244123456).");
  if (typeof p.reference !== "string" || !/^[A-Za-z0-9-]{4,40}$/.test(p.reference.trim())) errors.push("Enter the transaction ID from your payment confirmation text (4 to 40 letters, numbers or dashes).");
  if (typeof p.amount !== "number" || !Number.isFinite(p.amount) || p.amount <= 0) errors.push("Amount must be a positive number.");
  return errors;
}

// Adds the plan length to whichever is later: the current expiry or now.
// Paying early extends access instead of losing the days already bought.
export function extendedExpiry(currentExpiry, days, now = new Date()) {
  const current = currentExpiry instanceof Date && !isNaN(currentExpiry) ? currentExpiry : null;
  const base = current && current > now ? current : now;
  return new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
}

// Tier to store after approval: never downgrade an active VVIP member who pays for VIP.
export function tierAfterApproval(plan, existing, now = new Date()) {
  const activeVvip = existing && existing.tier === "vvip" && existing.active === true && existing.expiresAt instanceof Date && existing.expiresAt > now;
  return activeVvip ? "vvip" : plan;
}
