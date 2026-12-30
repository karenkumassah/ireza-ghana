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

// Major football competitions offered in the tip form (free text is still allowed).
export const leagues = [
  "Premier League", "Championship", "FA Cup", "EFL Cup",
  "La Liga", "Copa del Rey", "Serie A", "Coppa Italia", "Bundesliga", "DFB-Pokal",
  "Ligue 1", "Coupe de France", "Eredivisie", "Primeira Liga", "Scottish Premiership",
  "Süper Lig", "Belgian Pro League", "Super League (Greece)", "Austrian Bundesliga",
  "Champions League", "Europa League", "Conference League",
  "MLS", "Liga MX", "Brasileirão Série A", "Argentine Primera División", "Copa Libertadores",
  "Saudi Pro League", "Chinese Super League", "J1 League", "A-League",
  "Egyptian Premier League", "South African Premier Division", "CAF Champions League", "AFCON",
  "Ghana Premier League", "Nigeria NPFL", "Kenya Premier League",
  "World Cup", "Friendlies (international)"
];

// Where to bet. Shown as a plain reference link only; no affiliate or commission arrangement.
// Only change this to a referral link under a signed written agreement that complies with the Gaming Commission of Ghana's advertising guidelines.
export const bettingSite = {
  name: "SportyBet Ghana",
  url: "https://www.sportybet.com/gh/",
  licence: "Gaming Commission of Ghana licence 0000237"
};

export const brand = "NXNX Prediction Hub";
