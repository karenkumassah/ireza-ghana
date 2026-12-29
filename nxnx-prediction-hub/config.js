// Fill these in before going live. Nothing here is a server-side secret.

// Firebase web config from the Firebase console (create a NEW project for this site).
export const firebaseConfig = {
  apiKey: "REPLACE_ME",
  authDomain: "REPLACE_ME.firebaseapp.com",
  projectId: "REPLACE_ME",
  storageBucket: "REPLACE_ME.firebasestorage.app",
  messagingSenderId: "REPLACE_ME",
  appId: "REPLACE_ME"
};

// The Firebase Auth UID of the owner account (the only account that can post tips and grant access).
// It is repeated in firestore.rules; change both together.
export const ownerUid = "REPLACE_WITH_OWNER_UID";

// Hosted card-payment links (for example from Paystack or Flutterwave). Leave empty to show "Coming soon".
export const plans = {
  vip:  { name: "VIP",  price: "GH₵ 100 / week", paymentLink: "" },
  vvip: { name: "VVIP", price: "GH₵ 300 / week", paymentLink: "" }
};

export const brand = "NXNX Prediction Hub";
