// Cloud Functions for automatic Mobile Money payments through Paystack.
// Deploy with: firebase deploy --only functions   (needs the Blaze plan; see DEPLOY.md)
import { onCall, onRequest, HttpsError } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import { initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { randomBytes } from "node:crypto";
import {
  PLANS, NETWORK_PROVIDER, paystackAmount, validateStartRequest, validateOtp, nextStep,
  signatureValid, isPaidTransaction, extendedExpiry, tierAfterApproval
} from "./logic.mjs";

// Must match the region in pay.html (getFunctions(app, REGION)).
const REGION = "us-central1";
const PAYSTACK_API = "https://api.paystack.co";
// Set with: firebase functions:secrets:set PAYSTACK_SECRET_KEY
const PAYSTACK_SECRET = defineSecret("PAYSTACK_SECRET_KEY");

initializeApp();
const db = getFirestore();

async function paystack(path, secret, body) {
  const res = await fetch(PAYSTACK_API + path, {
    method: body ? "POST" : "GET",
    headers: { Authorization: "Bearer " + secret, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.status === false) {
    throw new HttpsError("unavailable", json.message || "The payment provider did not respond. Please try again.");
  }
  return json.data;
}

// Starts a Mobile Money charge. The member then approves a prompt on their phone (or enters an OTP).
export const startMomoPayment = onCall({ region: REGION, secrets: [PAYSTACK_SECRET] }, async req => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Sign in before paying.");
  const problem = validateStartRequest(req.data);
  if (problem) throw new HttpsError("invalid-argument", problem);

  const { plan, network, phone } = req.data;
  const email = req.auth.token.email;
  if (!email) throw new HttpsError("failed-precondition", "Your account needs an email address.");

  // The payment id is the Paystack reference, so the webhook can find it directly.
  const reference = "NXNX" + randomBytes(9).toString("hex").toUpperCase();
  const amount = PLANS[plan].amount;
  const payRef = db.collection("payments").doc(reference);
  await payRef.set({
    uid: req.auth.uid, email, plan, network, senderNumber: phone, reference, amount,
    provider: "paystack", status: "pending", createdAt: new Date().toISOString()
  });

  let data;
  try {
    data = await paystack("/charge", PAYSTACK_SECRET.value(), {
      email, amount: paystackAmount(amount), currency: "GHS", reference,
      mobile_money: { phone, provider: NETWORK_PROVIDER[network] }
    });
  } catch (e) {
    await payRef.update({ status: "failed", failure: e.message || "Charge failed" });
    throw e;
  }
  const step = nextStep(data);
  if (step.step === "failed") {
    await payRef.update({ status: "failed", failure: step.message });
    throw new HttpsError("failed-precondition", step.message);
  }
  return { paymentId: reference, ...step };
});

// Some networks (Telecel) ask for a one-time code from the phone before the prompt goes out.
export const submitMomoOtp = onCall({ region: REGION, secrets: [PAYSTACK_SECRET] }, async req => {
  if (!req.auth) throw new HttpsError("unauthenticated", "Sign in first.");
  const problem = validateOtp(req.data);
  if (problem) throw new HttpsError("invalid-argument", problem);

  const { paymentId, otp } = req.data;
  const snap = await db.collection("payments").doc(paymentId).get();
  if (!snap.exists || snap.data().uid !== req.auth.uid || snap.data().status !== "pending") {
    throw new HttpsError("not-found", "Payment not found.");
  }
  const data = await paystack("/charge/submit_otp", PAYSTACK_SECRET.value(), { otp, reference: paymentId });
  return nextStep(data);
});

// Paystack calls this URL when a charge succeeds or fails. The payment is approved only after we
// verify it directly with Paystack and the amount matches, so a forged request cannot grant access.
export const paystackWebhook = onRequest({ region: REGION, secrets: [PAYSTACK_SECRET] }, async (req, res) => {
  if (req.method !== "POST") { res.status(405).send("Method not allowed"); return; }
  const secret = PAYSTACK_SECRET.value();
  if (!signatureValid(req.rawBody, req.get("x-paystack-signature"), secret)) {
    res.status(401).send("Invalid signature");
    return;
  }
  const event = req.body || {};
  const reference = event.data?.reference;
  if (typeof reference !== "string" || !/^NXNX[0-9A-F]{18}$/.test(reference)) { res.status(200).send("Ignored"); return; }

  try {
    if (event.event === "charge.success") {
      const tx = await paystack("/transaction/verify/" + encodeURIComponent(reference), secret);
      await approveIfPaid(reference, tx);
    } else if (event.event === "charge.failed") {
      const payRef = db.collection("payments").doc(reference);
      const snap = await payRef.get();
      if (snap.exists && snap.data().status === "pending") {
        await payRef.update({ status: "failed", failure: "The payment was not completed." });
      }
    }
    res.status(200).send("OK");
  } catch (e) {
    console.error("Webhook handling failed for", reference, e);
    // A 500 makes Paystack retry the webhook later.
    res.status(500).send("Retry");
  }
});

async function approveIfPaid(reference, tx) {
  const payRef = db.collection("payments").doc(reference);
  await db.runTransaction(async t => {
    const snap = await t.get(payRef);
    if (!snap.exists) throw new Error("Unknown payment " + reference);
    const pay = snap.data();
    if (pay.status === "approved") return; // already handled; webhooks can repeat

    if (!isPaidTransaction(tx, pay)) {
      t.update(payRef, { status: "failed", failure: "Amount or status did not match." });
      return;
    }
    const subRef = db.collection("subscribers").doc(pay.uid);
    const subSnap = await t.get(subRef);
    const existing = subSnap.exists ? subSnap.data() : null;
    const currentExpiry = existing?.expiresAt?.toDate ? existing.expiresAt.toDate() : null;
    const now = new Date();
    const expires = extendedExpiry(currentExpiry, PLANS[pay.plan].days, now);

    t.set(subRef, {
      tier: tierAfterApproval(pay.plan, existing ? { ...existing, expiresAt: currentExpiry } : null, now),
      active: true, email: pay.email, expiresAt: Timestamp.fromDate(expires), updatedAt: now.toISOString()
    });
    t.update(payRef, { status: "approved", decidedAt: now.toISOString(), expiresAt: expires.toISOString(), paidVia: "paystack" });
  });
}
