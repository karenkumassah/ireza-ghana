// Pure payment logic shared by the Cloud Functions and the tests. No Firebase imports here,
// so it can be tested without deploying anything.
import { createHmac, timingSafeEqual } from "node:crypto";

// Must match `plans` in ../config.js (a test checks this).
export const PLANS = {
  vip: { amount: 100, days: 7 },
  vvip: { amount: 300, days: 7 }
};

// Our network ids -> Paystack's Mobile Money provider codes for Ghana.
export const NETWORK_PROVIDER = { mtn: "mtn", telecel: "vod", at: "tgo" };

// Paystack takes amounts in pesewas (1 GH₵ = 100 pesewas).
export const paystackAmount = ghs => Math.round(Number(ghs) * 100);

export function validateStartRequest(d) {
  if (!d || typeof d !== "object") return "Payment details are missing.";
  if (!PLANS[d.plan]) return "Choose a plan.";
  if (!NETWORK_PROVIDER[d.network]) return "Choose a Mobile Money network.";
  if (typeof d.phone !== "string" || !/^0\d{9}$/.test(d.phone)) return "Enter the 10-digit Mobile Money number, for example 0244123456.";
  return "";
}

export function validateOtp(d) {
  if (!d || typeof d.paymentId !== "string" || !/^NXNX[0-9A-F]{18}$/.test(d.paymentId)) return "Payment not found.";
  if (typeof d.otp !== "string" || !/^\d{4,8}$/.test(d.otp)) return "Enter the code sent to your phone.";
  return "";
}

// Turns Paystack's charge response into the next step the member sees.
export function nextStep(data) {
  switch (data?.status) {
    case "send_otp": return { step: "otp", message: data.display_text || "Enter the code sent to your phone." };
    case "success": return { step: "done", message: "Payment received." };
    case "failed": return { step: "failed", message: data.gateway_response || "The payment failed. Please try again." };
    default: return { step: "approve", message: data?.display_text || "Approve the payment prompt on your phone." };
  }
}

// Paystack signs webhooks with HMAC-SHA512 of the raw body, using your secret key.
export function signatureValid(rawBody, signature, secret) {
  if (!rawBody || !signature || !secret) return false;
  const expected = createHmac("sha512", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected), b = Buffer.from(String(signature));
  return a.length === b.length && timingSafeEqual(a, b);
}

// Checks a verified transaction (from Paystack's verify endpoint) matches the payment we expect.
export function isPaidTransaction(tx, payment) {
  return !!tx && tx.status === "success" && tx.currency === "GHS" && tx.amount === paystackAmount(payment.amount);
}

export function extendedExpiry(currentExpiry, days, now = new Date()) {
  const current = currentExpiry instanceof Date && !isNaN(currentExpiry) ? currentExpiry : null;
  const base = current && current > now ? current : now;
  return new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
}

export function tierAfterApproval(plan, existing, now = new Date()) {
  const activeVvip = existing && existing.tier === "vvip" && existing.active === true && existing.expiresAt instanceof Date && existing.expiresAt > now;
  return activeVvip ? "vvip" : plan;
}
