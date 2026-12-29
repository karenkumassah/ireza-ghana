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

// The Firebase Auth UID of the owner account (the only account that can post tips and approve payments).
// It is repeated in firestore.rules; change both together.
export const ownerUid = "rlt90ZsAjLVWufCiV0Is5NV93Fr1";

// Plans. amount is in GH₵; days is how long one payment keeps access running.
// The Cloud Functions use the same numbers (functions/logic.mjs); a test keeps them in step.
export const plans = {
  vip:  { name: "VIP",  price: "GH₵ 100 / week", amount: 100, days: 7 },
  vvip: { name: "VVIP", price: "GH₵ 300 / week", amount: 300, days: 7 }
};

export const brand = "NXNX Prediction Hub";
