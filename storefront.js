import { initializeApp, getApp, getApps } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getFirestore, doc, collection, onSnapshot, runTransaction } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { normalizeCart } from "./cart-utils.mjs";
export const firebaseConfig = {
  apiKey: "AIzaSyB8RLlpUbBsFjDABAyT6_sCeeaxVMGzaWU",
  authDomain: "ireza-ghana.firebaseapp.com",
  projectId: "ireza-ghana",
  storageBucket: "ireza-ghana.firebasestorage.app",
  messagingSenderId: "452328215694",
  appId: "1:452328215694:web:8553919a6719dbcf1e65df",
  measurementId: "G-72LNTF16LQ"
};

export const defaultProducts = {
  soap: { name: "Rice Milk Soap", price: 20, description: "Rice Milk Soap · GH₵ 20 per piece", stock: null, soldout: false, preorder: false, deleted: false },
  holder: { name: "Jewelry Holders", price: 20, description: "Jewelry Holders · GH₵ 20 each", stock: null, soldout: false, preorder: false, deleted: false },
  money: {
    name: "DIY Money Box", price: 30,
    description: "Photos show display examples of finished designs. Your kit comes with the plain white model of the design you choose, six containers of paint, a paintbrush, and a colour guide.",
    stock: null, soldout: false, preorder: false, deleted: false,
    designs: ["KAWS design", "Kitty Bank design"]
  }
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const catalogRef = doc(db, "store", "catalog");
const repsRef = doc(db, "store", "reps");
const fallbackProducts = () => Object.fromEntries(Object.keys(defaultProducts).map(key => [key, { ...defaultProducts[key] }]));

// handler(products, { complete }) — complete is false while either catalog source is unreadable,
// so callers never mistake a loading failure for an item that was deleted.
export const watchCatalog = (handler, onError = () => {}) => {
  let base = null, extra = null, complete = false;
  const emit = () => { if (base && extra) handler({ ...base, ...extra }, { complete }); };
  const u1 = onSnapshot(catalogRef, snap => {
    complete = true;
    const saved = snap.exists() && snap.data().products ? snap.data().products : {};
    base = Object.fromEntries(Object.keys(defaultProducts).map(key => [
      key, { ...defaultProducts[key], ...(saved[key] || {}), ...(key === "money" ? { name: defaultProducts.money.name, designs: defaultProducts.money.designs } : {}) }
    ]));
    emit();
  }, error => {
    complete = false;
    base = fallbackProducts();
    emit();
    onError(error);
  });
  const u2 = onSnapshot(collection(db, "items"), snap => {
    complete = true;
    extra = {};
    snap.forEach(d => { extra["c_" + d.id] = { stock: null, soldout: false, preorder: false, ...d.data(), custom: true }; });
    emit();
  }, error => {
    complete = false;
    extra = {};
    emit();
    onError(error);
  });
  return () => { u1(); u2(); };
};

// Representatives shown on the home page until the owner saves their own list.
export const defaultReps = [
  { name: "Lilian", area: "KNUST", phone: "0555259010" },
  { name: "Mabel", area: "KNUST", phone: "0597502312" },
  { name: "Chrislove", area: "UMaT", phone: "0534282059" },
  { name: "Sharon", area: "KNUST", phone: "0546405366" }
];

// Turns a Ghanaian phone number into a tap-to-call link (055… becomes +23355…).
export function telHref(phone) {
  const digits = String(phone || "").replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("0")) return "+233" + digits.slice(1);
  return digits.startsWith("233") ? "+" + digits : "+233" + digits;
}

const copyReps = rows => rows.map(r => ({ name: r.name || "", area: r.area || "", phone: r.phone || "" }));

// handler(rows, { saved }) — shows the built-in list while no saved list exists or the database rules do not allow reading it yet.
export function watchReps(handler, onError = () => {}) {
  return onSnapshot(repsRef, snap => {
    const list = snap.exists() && Array.isArray(snap.data().list) ? snap.data().list : defaultReps;
    handler(copyReps(list), { saved: snap.exists() });
  }, error => {
    handler(copyReps(defaultReps), { saved: false });
    onError(error);
  });
}

// Lowers stock in one transaction when an order is sent, so two buyers cannot take the last item.
export async function reserveStock(rows) {
  const need = {};
  rows.forEach(r => { need[r.product] = (need[r.product] || 0) + Number(r.qty); });
  await runTransaction(db, async tx => {
    const cat = await tx.get(catalogRef);
    const prods = (cat.exists() && cat.data().products) || {};
    const writes = [];
    for (const [key, n] of Object.entries(need)) {
      const custom = key.startsWith("c_");
      const ref = custom ? doc(db, "items", key.slice(2)) : catalogRef;
      const p = custom ? (await tx.get(ref)).data() : prods[key];
      if (custom && !p) throw new Error("Sorry, one of your items is no longer available.");
      if (!p) continue;
      if (p.deleted) throw new Error("Sorry, " + p.name + " is no longer available.");
      if (p.soldout) throw new Error("Sorry, " + p.name + " is sold out.");
      if (p.stock === null || p.stock === undefined) continue;
      if (p.stock < n) throw new Error("Only " + p.stock + " left of " + p.name + ". Please lower the quantity.");
      writes.push(() => tx.update(ref, custom ? { stock: p.stock - n } : { ["products." + key + ".stock"]: p.stock - n }));
    }
    writes.forEach(w => w());
  });
}

const CART_KEY = "ireza-cart-v1";
export function readCart(products = null) {
  try { return normalizeCart(JSON.parse(localStorage.getItem(CART_KEY) || "[]"), products); }
  catch { return []; }
}
export function writeCart(rows) {
  const clean = normalizeCart(rows);
  localStorage.setItem(CART_KEY, JSON.stringify(clean));
  window.dispatchEvent(new Event("ireza-cart-updated"));
  return clean;
}
export function itemCount(rows = readCart()) {
  return rows.reduce((sum, row) => sum + Number(row.qty || 0), 0);
}
export function cartSubtotal(rows = readCart(), products = defaultProducts) {
  return rows.reduce((sum, row) => sum + Number(products[row.product]?.price || 0) * Number(row.qty || 0), 0);
}
export function paintCartButton(button, products = defaultProducts) {
  if (!button) return;
  const rows = readCart(), count = itemCount(rows);
  const countEl = button.querySelector("[data-cart-count]"), totalEl = button.querySelector("[data-cart-total]");
  if (countEl) countEl.textContent = count + (count === 1 ? " item" : " items");
  if (totalEl) totalEl.textContent = "GH₵ " + cartSubtotal(rows, products);
}

export const moneyBoxImages = [
  ["money-box-kaws.png", "KAWS design"],
  ["money-box-cat-kit.png", "Kitty Bank design"]
];
export const jewelryImages = [
  ["jewelry-holder-open.png", "Jewelry holder shown open"],
  ["jewelry-holders-new.jpg", "Jewelry holders in cream and pink"]
];
