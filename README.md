# Shadow Agents Course site

The sales and delivery site for the Shadow Agents Course.
Stripe wiring and post-purchase delivery were built Dec 2, 2026,
following the flagship store's pattern, with the course's own
Stripe products and prices (owner's call). The site is deploy
ready; going live waits on the owner-side steps listed at the
bottom of this file.

## Run it

```bash
npm run dev     # local dev server
npm run build   # production build check
npm test        # price ladder, checkout, and webhook tests
```

## What is in here

- `src/app/page.tsx`: the sales page. Hero with the course cover
  art, fleet proof strip, the honesty note, outcomes, the 10
  chapter curriculum, the Products You Can Make finale, the
  clickable Shadow Agents banner (links to the flagship store),
  the three pricing tiers, FAQ, and the bottom link to the
  flagship store where agents are sold as monthly products.
- `src/data/course.ts`: the single source of truth for prices,
  tiers, chapters, and the product menu. Owner decided prices,
  Dec 2, 2026: course $997, course + 3 agents for life $10,000,
  course + 10 agents for life $20,000.
- `src/lib/checkout.ts` and `src/app/api/checkout/route.ts`: the
  checkout handler and route. One-time payment sessions
  (mode "payment") built from the course's own Stripe price IDs.
  Without the key, a session creator, or a tier's price ID, the
  route answers the honest 501 (stripe_not_configured). No session
  URL is ever faked.
- `src/lib/stripe/session.ts`: the only module that talks to
  Stripe's API, the official `stripe` SDK with the fetch HTTP
  client, mirroring the flagship's session creator.
- `src/lib/stripe/webhook.ts` and
  `src/app/api/stripe/webhook/route.ts`: the course's own webhook.
  Hand-rolled signature verification (fail closed, 400 without
  STRIPE_WEBHOOK_SECRET). A verified checkout.session.completed
  for this store (metadata.store "shadow-agents-course"), paid,
  USD, amount exactly matching the tier price, is recorded as a
  fulfillment with buyer email, tier, and agent count.
- `src/lib/stripe/delivery.ts`, `src/app/success/page.tsx`, and
  `src/app/api/download/route.ts`: post-purchase delivery. Stripe
  returns the buyer to /success with the session id; the page and
  the download route re-verify the session against Stripe
  server-side before anything is delivered. The guide lives in
  `content/course-guide.md`, outside public/, and streams only
  through the gated download route. Agent tiers also get plain
  next steps on the success page: pick your agents, onboarding
  follows by email, no monthly.

## Environment variables (see .env.example)

- `STRIPE_SECRET_KEY`: the fleet's live Stripe secret key.
- `STRIPE_WEBHOOK_SECRET`: signing secret for this site's own
  webhook endpoint, created when the endpoint is registered.
- `STRIPE_PRICE_COURSE`, `STRIPE_PRICE_COURSE_3`,
  `STRIPE_PRICE_COURSE_10`: the course's own one-time price IDs
  ($997 / $10,000 / $20,000).
- `CHECKOUT_SUCCESS_URL`, `CHECKOUT_CANCEL_URL`: optional; unset,
  the route derives them from the deployment origin.

## Remaining owner-side steps before the first sale

1. Vercel: create the project `shadow-agents-course` for this
   repo (the Muse Vercel connector is scoped to a different
   team and returns 403 for this team; project creation needs
   the dashboard or a team access authorization).
2. Stripe: create the course's three products and one-time
   prices, register the webhook endpoint
   `https://<the-live-domain>/api/stripe/webhook` for
   checkout.session.completed and charge.refunded, and set the
   six env vars above on the project. All of this needs the live
   secret key, which lives only in the fleet stores' Vercel env
   and the owner's own records.
3. Legal wording: the for life definition and the refund terms
   are review drafts in `src/app/terms` and `src/app/refunds`,
   to be confirmed before the first sale.
