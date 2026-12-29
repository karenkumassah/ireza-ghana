# Deploy checklist: NXNX Prediction Hub

Work through these in order. Each step says where to do it and how to check it worked.

## A. Accounts you need
- [ ] **Firebase project** (new, only for this site) with the **Blaze** (pay-as-you-go) plan. Cloud Functions need Blaze. Costs are usually a few cedis a month at this scale.
- [ ] **Paystack merchant account** with Mobile Money enabled for Ghana. Get the **test** and **live** secret keys (Settings > API Keys & Webhooks).
- [ ] **Owner login**: create it in Firebase Authentication (Users > Add user) and note its UID.

## B. Firebase console
- [ ] Authentication > Sign-in method: enable **Email/Password**.
- [ ] Firestore Database: create it (production mode; the rules are deployed in step D).
- [ ] Authentication > Settings > Authorized domains: add your site's domain.

## C. Configure the code
- [ ] `config.js`: paste the **web app** config (Project settings > General > Your apps > Web). Set `ownerUid` to the owner UID. Check the plan prices.
- [ ] `firestore.rules`: the owner UID is already set. It must match `config.js`.
- [ ] `.firebaserc.example`: copy to `.firebaserc` and put your project ID in it.
- [ ] `terms.html`: have a lawyer check it, and add your contact details.

## D. Deploy
From `nxnx-prediction-hub/`:
```sh
npm --prefix functions install
firebase login
firebase use YOUR-FIREBASE-PROJECT-ID
firebase functions:secrets:set PAYSTACK_SECRET_KEY    # paste the TEST key first
firebase deploy --only firestore:rules,functions,hosting
```
- [ ] Note the webhook URL printed for `paystackWebhook`. It looks like `https://us-central1-YOUR-PROJECT.cloudfunctions.net/paystackWebhook`.

## E. Connect Paystack
- [ ] Paystack dashboard > Settings > API Keys & Webhooks: set the **Webhook URL** to the URL from step D.
- [ ] Confirm the webhook is set to send events for `charge.success` and `charge.failed`.

## F. Test before going live (use the TEST key)
- [ ] Sign up on the live site with a test email, then open `pay.html?plan=vip`.
- [ ] Pay with a Paystack test Mobile Money number (listed in Paystack's test-mode docs). Check the status changes to "Payment confirmed".
- [ ] Check in Firestore: `payments/{id}` has `status: "approved"`, and `subscribers/{your UID}` has `active: true` with an end date 7 days out.
- [ ] Sign in with the test account and check the VIP tips appear on the homepage.
- [ ] Try a second payment and confirm the end date extends rather than resets.
- [ ] Check Functions logs (Firebase console > Functions > Logs) for errors.
- [ ] Check the Telecel path: it asks for a code (the OTP box should appear). If the Paystack test flow differs from `functions/logic.mjs`, adjust `nextStep` and re-test.
- [ ] Verify a bad webhook is refused: a POST without a valid `x-paystack-signature` should return 401.

## G. Go live
- [ ] Replace the secret with the LIVE key: `firebase functions:secrets:set PAYSTACK_SECRET_KEY`, then `firebase deploy --only functions`.
- [ ] Set the live webhook in Paystack (the same URL; live mode has its own webhook setting).
- [ ] Make one small real payment and confirm it approves.
- [ ] Check the owner account can open `admin.html`, and that a non-owner account cannot read `payments` in Firestore.

## H. After launch
- [ ] Watch Functions logs and the Paystack dashboard daily for the first week.
- [ ] Manual grants (cash or corrections) still work from `admin.html` > Grant or revoke membership.
- [ ] Keep the owner password and the Paystack secret key private. Rotate the Paystack key if it is ever shared in chat.

## Known limits
- Paystack's exact Mobile Money responses (OTP step, prompt wording, phone format) must be confirmed in test mode. The code handles the documented statuses but has not been run against live Paystack.
- The functions and the public site each keep the plan prices. A test fails if they drift apart; change both together.
