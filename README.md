# IREZA Ghana storefront

A static storefront using Firebase Authentication and Cloud Firestore for the shared catalog. Orders are composed in the browser and handed to WhatsApp; this project does not process payments or reserve stock.

## Run locally

Serve the repository root over HTTP (ES modules and Firebase require HTTP(S), not `file://`). For example:

```sh
python3 -m http.server 8000 --bind 0.0.0.0
```

Open `http://localhost:8000`. Automated checks require Node.js 18 or newer:

```sh
npm test
npm run check
```

## Firebase setup and deploy

1. Create/use the Firebase project configured in `storefront.js` and enable Email/Password in Authentication.
2. Create a Cloud Firestore database. Create the owner account, then replace the authorized UID in `firestore.rules` with that account's Firebase Auth UID.
3. Deploy `firestore.rules` to that project's Firestore database. The catalog is the single document `store/catalog`; customers may read it, while only the configured owner UID may create or update it. The rules validate the optional `preorder` and `deleted` fields, so redeploy them after this update; until then the Preorder switch is saved for the three main products but not for items added at `owner.html` (the page says so when that happens).
4. Host these static files over HTTPS. Firebase's browser API key identifies the project; it is not a server-side secret. Configure appropriate Firebase Authentication authorized domains and API-key restrictions in the Firebase/Google Cloud console for production.
5. Verify as a signed-out visitor that the shop loads catalog defaults and can read the catalog. Sign in at `owner.html`, save a test change, confirm it appears on the shop, then verify another account cannot write.

The owner UID is deliberately repeated in the Firestore rules as the authorization boundary; changing it requires redeploying the rules. Product defaults and Firebase client configuration are shared through `storefront.js`. The WhatsApp recipient and delivery fees are currently configured in `checkout.html`.

## Operational notes

- Catalog price and stock are informational; checkout rechecks the latest locally observed catalog, but there is no transactional stock reservation or server-side order acceptance.
- WhatsApp is the order handoff. Customers should receive confirmation from the seller before treating an order as accepted.
- Preorder is a per-item switch (`preorder`) set at `owner.html`. Only items with it on can be preordered; a sold-out item without it cannot be ordered. The product page offers "Preorder selection", checkout marks those lines "(Preorder)" in the WhatsApp message, and stock is not decremented for them. Timing is confirmed by the seller in chat.
- Items can be deleted at `owner.html`. The three main products carry a `deleted` flag because the catalog document has a fixed shape, so they can be restored from the same page; items the owner added are removed permanently. A cart that still holds a deleted or unorderable item is blocked at checkout until the customer removes it.
- Delivery is paid separately: the checkout total and the WhatsApp message cover the items only, and the delivery fee is listed on its own line. Checkout also offers pickup at Ashesi University or Dansoman for GH₵ 0. `delivery.html` is the customer-facing policy (fees, Wednesday and Saturday dispatch, no payment on delivery, courier pickup for urgent orders, station deliveries handled by the customer, pickup points); keep it in step with the fees in `checkout.html`.
- `festive.css` holds the small Christmas trim (fairy lights and a holly greeting) used by `index.html`, `product.html`, and `checkout.html`. Remove the `<link>` and `<div class="lights">` lines to take it down.
- Link previews show `IREZA Ghana` with `ireza-logo.png`. The preview tags use absolute `https://karenkumassah.github.io/ireza-ghana/` URLs, so update them if the site moves to another address.
- The representatives on the home page are edited at `owner.html` and stored in `store/reps`. Until that document exists, or while the database rules do not allow reading it, the built-in list in `storefront.js` is shown.
- Changes to supported products or cart variants should update `cart-utils.mjs` and its tests.
