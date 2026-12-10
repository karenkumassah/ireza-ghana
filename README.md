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
3. Deploy `firestore.rules` to that project's Firestore database. The catalog is the single document `store/catalog`; customers may read it, while only the configured owner UID may create or update it.
4. Host these static files over HTTPS. Firebase's browser API key identifies the project; it is not a server-side secret. Configure appropriate Firebase Authentication authorized domains and API-key restrictions in the Firebase/Google Cloud console for production.
5. Verify as a signed-out visitor that the shop loads catalog defaults and can read the catalog. Sign in at `owner.html`, save a test change, confirm it appears on the shop, then verify another account cannot write.

The owner UID is deliberately repeated in the Firestore rules as the authorization boundary; changing it requires redeploying the rules. Product defaults and Firebase client configuration are shared through `storefront.js`. The WhatsApp recipient and delivery fees (including free pickup) are currently configured in `checkout.html`.

## Operational notes

- Catalog price and stock are informational; checkout rechecks the latest locally observed catalog, but there is no transactional stock reservation or server-side order acceptance.
- WhatsApp is the order handoff. Customers should receive confirmation from the seller before treating an order as accepted.
- Sold-out items can be preordered: the product page offers "Preorder selection" instead of blocking the add button, checkout marks those lines "(preorder)" in the WhatsApp message, and stock is not decremented for them. Restock timing is confirmed by the seller in chat.
- Changes to supported products or cart variants should update `cart-utils.mjs` and its tests.
