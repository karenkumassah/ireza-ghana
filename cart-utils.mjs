export const CART_PRODUCTS = Object.freeze({
  soap: new Set([""]),
  holder: new Set(["Cream", "Pink"]),
  money: new Set(["KAWS design", "Kitty Bank design"])
});

export function normalizeCart(value, products = null) {
  if (!Array.isArray(value)) return [];
  const merged = new Map();
  for (const row of value) {
    if (!row || typeof row !== "object" || !(["soap", "holder", "money"].includes(row.product) || /^c_[A-Za-z0-9]{1,40}$/.test(String(row.product)))) continue;
    const qty = Number(row.qty);
    const variant = typeof row.variant === "string" ? row.variant.trim() : "";
    if (!Number.isSafeInteger(qty) || qty < 1 || qty > 50) continue;
    if (row.product.startsWith("c_") && variant !== "") continue;
    if (row.product === "holder" && !CART_PRODUCTS.holder.has(variant)) continue;
    if (row.product === "soap" && variant !== "") continue;
    if (row.product === "money" && (!CART_PRODUCTS.money.has(variant) || (products?.money?.designs && !products.money.designs.includes(variant)))) continue;
    const key = `${row.product}:${variant}`;
    const next = (merged.get(key)?.qty || 0) + qty;
    if (next > 50) continue;
    merged.set(key, { key, product: row.product, variant, qty: next });
  }
  return [...merged.values()];
}

// A product is sold out when the owner marked it so, or tracked stock is exhausted.
export function isSoldOut(product) {
  return !!product && (!!product.soldout ||
    (product.stock !== null && product.stock !== undefined && Number(product.stock) <= 0));
}

// Preorder is a per-item switch the owner turns on. Only those items can be preordered.
export function isPreorder(product) {
  return !!product && product.preorder === true;
}

// Sold-out items can only be ordered while their preorder switch is on.
export function canOrder(product) {
  return !!product && (!isSoldOut(product) || isPreorder(product));
}

export function validCatalogProduct(product) {
  return !!product && typeof product.name === "string" && product.name.trim().length > 0 &&
    product.name.length <= 100 && Number.isFinite(product.price) && product.price >= 0 &&
    product.price <= 1000000 && typeof product.description === "string" &&
    product.description.length <= 2000 && typeof product.soldout === "boolean" &&
    (product.preorder === undefined || typeof product.preorder === "boolean") &&
    (product.deleted === undefined || typeof product.deleted === "boolean") &&
    (product.stock === null || (Number.isSafeInteger(product.stock) && product.stock >= 0)) &&
    (product.designs === undefined || (Array.isArray(product.designs) && product.designs.length <= 50 &&
      product.designs.every(x => typeof x === "string" && x.trim().length > 0 && x.length <= 100)));
}
