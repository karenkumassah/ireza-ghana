# NXNX Prediction Hub

A static football-predictions site with free tips, paid VIP and VVIP tips, and an owner admin page. Built with plain HTML/JS and Firebase (Auth + Firestore).

## Files

- `index.html`: public site (free tips, plans, sign-in, member tips).
- `admin.html`: owner-only page to post tips, set results, and grant or revoke membership.
- `config.js`: Firebase config, owner UID, plan prices and payment links. **Fill in before going live.**
- `firestore.rules`: database security. Replace the owner UID placeholder.
- `tips.mjs`: shared validation and access rules; covered by `tests/tips.test.mjs`.

## Setup

1. Create a **new** Firebase project for this site. Enable Email/Password under Authentication, and create a Firestore database.
2. Create the owner account in Authentication. Copy its UID.
3. Put the Firebase web config and the owner UID into `config.js`, and the same UID into `firestore.rules`.
4. Deploy the rules: `firebase deploy --only firestore:rules`.
5. Create a hosted card-payment link for each plan (Paystack or Flutterwave both accept Ghanaian cards and Mobile Money) and paste it into `plans` in `config.js`.
6. Host the folder over HTTPS (for example Firebase Hosting or GitHub Pages). Add the domain under Authentication > Settings > Authorized domains.

## Daily use

- Open `admin.html`, sign in, and post free or VIP/VVIP tips. Use the result dropdown to mark each tip won, lost, or void. Results are what make the record public.
- When a member pays, open their Account section to read their member ID. Enter it in "Grant / extend access" with the tier and end date. Revoking is the same form.

## Access model

- Free tips are public.
- VIP tips are readable by active VIP or VVIP members. VVIP tips only by active VVIP members.
- Access is checked by the database rules against the `subscribers/{uid}` record and its `expiresAt` timestamp, so it cannot be bypassed in the browser.
- Payment itself is not verified automatically. The owner grants access after checking the payment. Automating this would need a payment webhook (a server-side function), which this static site does not include.

## Before launch: responsible gambling

- Sports betting is regulated in Ghana. Check the rules that apply to selling predictions before taking payments, and consider registering the business.
- The site shows an 18+ notice and says predictions are not guarantees. Keep these visible, and do not add claims such as "guaranteed wins" or "sure odds".
- Refund and cancellation terms should be written and linked from the site before you accept payments.
