// POST /api/checkout, Shadow Agents Course enrollment.
// Stripe wiring completed Dec 2, 2026, following the flagship
// store's pattern: the live session creator (src/lib/stripe/
// session.ts, official `stripe` SDK) is injected below, but ONLY
// when STRIPE_SECRET_KEY is set. With no key, or with any of the
// course's own Stripe price IDs missing, the handler fails honestly
// with 501 stripe_not_configured and no session URL is ever faked.
//
// The course sells with its own Stripe products and one-time prices
// (owner's call, Dec 2, 2026): STRIPE_PRICE_COURSE ($997),
// STRIPE_PRICE_COURSE_3 ($10,000), STRIPE_PRICE_COURSE_10 ($20,000).
// Delivery after payment: Stripe returns the buyer to /success with
// the session id, the success page and /api/download re-verify the
// session server-side, and the webhook records the fulfillment.
import { NextResponse } from "next/server";
import { handleCourseCheckout } from "@/lib/checkout";
import { createLiveCourseCheckoutSession } from "@/lib/stripe/session";

// Reads env, Node runtime, never static.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body: unknown = await req.json().catch(() => ({}));

  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  const origin = new URL(req.url).origin;

  const result = await handleCourseCheckout(body, {
    stripeSecretKey,
    priceIds: {
      course: process.env.STRIPE_PRICE_COURSE,
      "course-plus-3": process.env.STRIPE_PRICE_COURSE_3,
      "course-plus-10": process.env.STRIPE_PRICE_COURSE_10,
    },
    // Env-configured redirect targets win; otherwise derive them
    // from the deployment's own origin so every environment lands
    // buyers on its own success page.
    successUrl:
      process.env.CHECKOUT_SUCCESS_URL ||
      `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl:
      process.env.CHECKOUT_CANCEL_URL || `${origin}/?checkout=cancelled`,
    // The real Stripe session creator, injected only when a key
    // exists so the no-key path stays the honest 501.
    createCheckoutSession: stripeSecretKey
      ? createLiveCourseCheckoutSession
      : undefined,
  });
  return NextResponse.json(result.body, { status: result.status });
}
