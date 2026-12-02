// Course checkout handler, wired to live Stripe on Dec 2, 2026.
// Mirrors the flagship store's pattern (src/lib/stripe/checkout.ts +
// session.ts over there): this module builds the Checkout Session
// params and runs the route logic; the actual Stripe API call lives
// in ./stripe/session.ts (official `stripe` SDK), which the route
// injects at the seam below when STRIPE_SECRET_KEY is set.
//
// Course-specific setup (owner's call, Dec 2, 2026): the course has
// its OWN Stripe products and one-time prices under the fleet's
// Stripe account. Checkout references those price IDs (env
// STRIPE_PRICE_COURSE, STRIPE_PRICE_COURSE_3, STRIPE_PRICE_COURSE_10)
// instead of inline price_data, so the prices the buyer sees are the
// prices configured in Stripe. Amounts still come from
// src/data/course.ts for verification in the webhook; the two must
// agree, and the webhook refuses to fulfill when they do not.
//
// Payment is one-time (mode "payment"), never a subscription: the
// course is $997 once, the agent tiers are one payment for life.
// Honest-when-unconfigured: with no key, no session creator, or a
// missing price ID, this returns 501 stripe_not_configured and no
// session URL is ever faked.

import { tierBySlug, type Tier } from "../data/course.ts";
import type {
  CourseSessionParams,
  CreateCourseCheckoutSessionFn,
} from "./stripe/session.ts";

export const COURSE_STORE_SLUG = "shadow-agents-course";
export const COURSE_STORE_NAME = "Shadow Agents Course";

/** Placeholder redirect targets, used when the route supplies no
 *  config. Local-dev only; production passes real ones (see the
 *  route, which derives them from the request origin or env). */
export const DEFAULT_SUCCESS_URL =
  "http://localhost:3000/success?session_id={CHECKOUT_SESSION_ID}";
export const DEFAULT_CANCEL_URL = "http://localhost:3000/?checkout=cancelled";

export function buildCourseSessionParams(
  tier: Tier,
  priceId: string,
  config: { successUrl?: string; cancelUrl?: string } = {},
): CourseSessionParams {
  return {
    mode: "payment",
    success_url: config.successUrl || DEFAULT_SUCCESS_URL,
    cancel_url: config.cancelUrl || DEFAULT_CANCEL_URL,
    metadata: {
      tier: tier.slug,
      store: COURSE_STORE_SLUG,
      storeName: COURSE_STORE_NAME,
    },
    line_items: [{ price: priceId, quantity: 1 }],
  };
}

export interface CourseCheckoutDeps {
  /** process.env.STRIPE_SECRET_KEY, passed in by the route. */
  stripeSecretKey?: string | null;
  /** The course's own Stripe price IDs, by tier slug. */
  priceIds?: Partial<Record<string, string>>;
  successUrl?: string;
  cancelUrl?: string;
  /** The seam where the live Stripe API call goes
   *  (createLiveCourseCheckoutSession in ./stripe/session.ts). */
  createCheckoutSession?: CreateCourseCheckoutSessionFn;
}

export interface CheckoutResult {
  status: number;
  body: Record<string, unknown>;
}

export async function handleCourseCheckout(
  body: unknown,
  deps: CourseCheckoutDeps = {},
): Promise<CheckoutResult> {
  const tierSlug =
    body && typeof body === "object"
      ? (body as { tier?: unknown }).tier
      : undefined;
  const tier = tierBySlug(tierSlug);
  if (!tier) {
    return {
      status: 400,
      body: {
        error: "unknown_tier",
        message: "Pick one of the three course tiers and try again.",
      },
    };
  }

  const priceId = deps.priceIds?.[tier.slug];
  if (!deps.stripeSecretKey || !deps.createCheckoutSession || !priceId) {
    // The gate: key, session creator, and this tier's Stripe price
    // must ALL be wired before checkout opens. Anything missing and
    // the answer is the honest 501, never a fake session.
    return {
      status: 501,
      body: {
        error: "stripe_not_configured",
        message:
          "Enrollment checkout is not open yet. It activates when the owner wires Stripe to this site. No charge was made.",
        tier: tier.slug,
      },
    };
  }

  const params = buildCourseSessionParams(tier, priceId, {
    successUrl: deps.successUrl,
    cancelUrl: deps.cancelUrl,
  });

  try {
    const session = await deps.createCheckoutSession(params);
    return {
      status: 200,
      body: {
        ok: true,
        url: session.url,
        sessionId: session.id,
        tier: tier.slug,
      },
    };
  } catch (err) {
    // Log the underlying Stripe/transport error server-side; the
    // buyer still gets the generic message and nothing is delivered.
    console.error("[course-checkout] session creation failed:", err);
    return {
      status: 502,
      body: {
        ok: false,
        error: "stripe_checkout_failed",
        message:
          "Stripe could not create a checkout session. No charge was made.",
        tier: tier.slug,
      },
    };
  }
}
