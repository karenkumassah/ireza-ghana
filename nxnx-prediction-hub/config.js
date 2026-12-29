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
export const plans = {
  vip:  { name: "VIP",  price: "GH₵ 100 / week", amount: 100, days: 7 },
  vvip: { name: "VVIP", price: "GH₵ 300 / week", amount: 300, days: 7 }
};

// Mobile Money receiving details. Members send money to these numbers.
// Set each number to your own; leave blank to hide that network.
export const momo = {
  accountName: "NXNX Prediction Hub",
  numbers: {
    mtn: "",       // MTN MoMo
    telecel: "",   // Telecel Cash
    at: ""         // AirtelTigo Money
  }
};

export const brand = "NXNX Prediction Hub";
