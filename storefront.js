import { initializeApp, getApp, getApps } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getFirestore, doc, onSnapshot } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyB8RLlpUbBsFjDABAyT6_sCeeaxVMGzaWU",
  authDomain: "ireza-ghana.firebaseapp.com",
  projectId: "ireza-ghana",
  storageBucket: "ireza-ghana.firebasestorage.app",
  messagingSenderId: "452328215694",
  appId: "1:452328215694:web:8553919a6719dbcf1e65df",
  measurementId: "G-72LNTF16LQ"
};

export const defaultProducts = {
  soap: { name: "Rice Milk Soap", price: 20, description: "Rice Milk Soap · GH₵ 20 per piece", stock: null, soldout: false },
  holder: { name: "Jewelry Holders", price: 20, description: "Jewelry Holders · GH₵ 20 each", stock: null, soldout: false },
  money: {
    name: "DIY Paints Money Boxes", price: 30,
    description: "Photos show display examples of finished designs. Your kit comes with the plain white model of the design you choose, six containers of paint, a paintbrush, and a colour guide.",
    stock: null, soldout: false,
    designs: ["KAWS design", "Doraemon design", "Paw Patrol design", "Captain America design", "Kitty Bank design"]
  }
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const catalogRef = doc(getFirestore(app), "store", "catalog");
export const watchCatalog = (handler, onError = () => {}) => onSnapshot(catalogRef, snap => {
  const saved = snap.exists() && snap.data().products ? snap.data().products : {};
  const products = Object.fromEntries(Object.keys(defaultProducts).map(key => [
    key, { ...defaultProducts[key], ...(saved[key] || {}) }
  ]));
  handler(products);
}, onError);

const CART_KEY = "ireza-cart-v1";
export function readCart() {
  try {
    const rows = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(rows) ? rows.filter(row => row && typeof row.key === "string" && Number(row.qty) > 0) : [];
  } catch { return []; }
}
export function writeCart(rows) {
  const clean = rows.filter(row => Number(row.qty) > 0);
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
  ["money-box-mouse.png", "KAWS design"],
  ["money-box-blue-character.png", "Doraemon design"],
  ["money-box-green-pup.png", "Paw Patrol design"],
  ["money-box-cap-figure.png", "Captain America design"],
  ["money-box-cat-kit.png", "Kitty Bank design"]
];
export const jewelryImages = [
  ["jewelry-holder-open.png", "Jewelry holder shown open"],
  ["jewelry-holders-new.jpg", "Jewelry holders in cream and pink"]
];
