# NXNX Prediction Hub

A static football-predictions site with free tips, paid VIP and VVIP tips, and an owner admin page. Built with plain HTML/JS and Firebase (Auth + Firestore).

## Files

- `index.html`: public site (free tips, plans, sign-in, member tips).
- `admin.html`: owner-only page to post tips, set results, and grant or revoke membership.
- `config.js`: Firebase config, owner UID, plan prices and payment links. **Fill in before going live.**
- `firestore.rules`: database security. Replace the owner UID placeholder.
- `tips.mjs`: shared validation and access rules; covered by `tests/tips.test.mjs`.
- `pay.html`: member payment page. Takes the member's Mobile Money number and starts a Paystack charge.
- `functions/`: Cloud Functions. `startMomoPayment` starts a charge, `submitMomoOtp` handles the Telecel code, and `paystackWebhook` approves payments after Paystack confirms them.
- `terms.html`: draft terms and refund policy (needs legal review).
- `DEPLOY.md`: step-by-step deployment and go-live checklist. **Start here.**
- `payments.mjs`: expiry and tier rules; covered by `tests/payments.test.mjs`.
- `functions/logic.mjs`: Paystack request, signature and approval rules; covered by `tests/paystack.test.mjs`.

## Setup

1. Create a **new** Firebase project for this site. Enable Email/Password under Authentication, and create a Firestore database.
2. Create the owner account in Authentication. Copy its UID.
3. Put the Firebase web config and the owner UID into `config.js`, and the same UID into `firestore.rules`.
4. Deploy the rules: `firebase deploy --only firestore:rules`.
5. In `config.js`, set your MTN MoMo, Telecel Cash and AirtelTigo Money numbers under `momo.numbers`, and set the plan prices and lengths under `plans`. Leave a network blank to hide it.
6. Host the folder over HTTPS (for example Firebase Hosting or GitHub Pages). Add the domain under Authentication > Settings > Authorized domains.

## Daily use

- Open `admin.html`, sign in, and post free or VIP/VVIP tips. Use the result dropdown to mark each tip won, lost, or void. Results are what make the record public.
- **Mobile Money payments:** each submission appears under "Mobile Money payments" in `admin.html`. Check the transaction ID against your MoMo/Telecel/AirtelTigo statement or SMS, then Approve. Approving adds the plan length to any days the member has left. Reject anything you cannot match.
- **Manual grants:** use "Grant or revoke membership" for cash payments or corrections. Enter the member's ID from their Account section.

## Access model

- Free tips are public.
- VIP tips are readable by active VIP or VVIP members. VVIP tips only by active VVIP members.
- Access is checked by the database rules against the `subscribers/{uid}` record and its `expiresAt` timestamp, so it cannot be bypassed in the browser.
- Mobile Money payments are confirmed by the owner, by matching the transaction ID to your statement. Members can't approve their own payments: the rules only let the owner change a payment's status.
- Transaction IDs are not checked automatically. Anyone can type one in, so only approve after you have seen the matching payment.
- For automatic confirmation, a payment provider's API (such as Paystack's Mobile Money charge) would need a server-side function holding a secret key. This static site does not include one.

## Before launch: responsible gambling

- Sports betting is regulated in Ghana. Check the rules that apply to selling predictions before taking payments, and consider registering the business.
- The site shows an 18+ notice and says predictions are not guarantees. Keep these visible, and do not add claims such as "guaranteed wins" or "sure odds".
- Refund and cancellation terms should be written and linked from the site before you accept payments.
