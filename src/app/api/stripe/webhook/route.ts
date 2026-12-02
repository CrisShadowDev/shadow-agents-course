// POST /api/stripe/webhook, Shadow Agents Course.
// Receives Stripe events for the whole fleet account and records
// fulfillments for THIS store's checkout.session.completed sales
// (the handler no-ops anything whose metadata.store is not
// shadow-agents-course). Signature verification is hand-rolled in
// src/lib/stripe/webhook.ts against STRIPE_WEBHOOK_SECRET; without
// that secret every delivery fails closed with a 400.
import { NextResponse } from "next/server";
import { handleCourseWebhook } from "@/lib/stripe/webhook";

// Signature verification needs the raw body and node:crypto.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  // Raw body, exactly as sent; the HMAC is computed over these
  // bytes, so this must NOT go through req.json() first.
  const rawBody = await req.text();
  const signature = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  const result = handleCourseWebhook(rawBody, signature, secret, {
    // Livemode expectation comes from the secret key's prefix, so
    // test-mode events can never fulfill on a live deployment.
    expectedLivemode: process.env.STRIPE_SECRET_KEY?.startsWith("sk_live_")
      ? true
      : process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_")
        ? false
        : undefined,
  });
  return NextResponse.json(result.body, { status: result.status });
}
