// Stripe webhook handling for the Shadow Agents Course, set up fresh
// for this site on Dec 2, 2026 (owner's call: the course gets its own
// Stripe setup, its own products, and its own delivery path).
//
// Signature verification is hand-rolled with node:crypto, the exact
// scheme the flagship store uses (its src/lib/stripe/webhook.ts), so
// no Stripe SDK surface is needed to trust a delivery. Delivery of
// the product itself happens on the success page and the download
// route, both gated on a server-side session retrieval; this webhook
// is the fulfillment RECORD: a verified checkout.session.completed
// for this store, with the amount checked against the course price
// table, is logged with the buyer's email and tier so the owner can
// see and service every sale, including the agent tier onboarding.
import { createHmac, timingSafeEqual } from "crypto";
import { tierBySlug } from "../../data/course.ts";
import { COURSE_STORE_SLUG } from "../checkout.ts";

// Stripe's documented tolerance for the signature timestamp (seconds).
export const SIGNATURE_TOLERANCE_SECONDS = 300;

export interface ParsedSignatureHeader {
  timestamp: string;
  signatures: string[];
}

/** Parse a `Stripe-Signature` header of the form `t=...,v1=...,v1=...`. */
export function parseSignatureHeader(
  header: string,
): ParsedSignatureHeader | null {
  let timestamp = "";
  const signatures: string[] = [];
  for (const part of header.split(",")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    const key = part.slice(0, eq).trim();
    const value = part.slice(eq + 1).trim();
    if (key === "t") timestamp = value;
    else if (key === "v1" && value) signatures.push(value);
  }
  if (!timestamp || signatures.length === 0) return null;
  return { timestamp, signatures };
}

/** Compute the expected v1 signature for a raw body + timestamp. */
export function expectedSignature(
  rawBody: string,
  timestamp: string,
  secret: string,
): string {
  return createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`, "utf-8")
    .digest("hex");
}

export interface VerifyOptions {
  /** Override "now" (seconds since epoch), tests use this. */
  nowSeconds?: number;
  toleranceSeconds?: number;
}

/**
 * Verify a Stripe-style webhook signature. Fail closed: any missing
 * piece, a stale timestamp, or a non-matching signature returns false.
 */
export function verifyStripeSignature(
  rawBody: string,
  signatureHeader: string | null | undefined,
  secret: string | null | undefined,
  options: VerifyOptions = {},
): boolean {
  if (!signatureHeader || !secret) return false;
  const parsed = parseSignatureHeader(signatureHeader);
  if (!parsed) return false;
  const ts = Number(parsed.timestamp);
  if (!Number.isFinite(ts)) return false;
  const now = options.nowSeconds ?? Math.floor(Date.now() / 1000);
  const tolerance = options.toleranceSeconds ?? SIGNATURE_TOLERANCE_SECONDS;
  if (Math.abs(now - ts) > tolerance) return false;
  const expected = Buffer.from(
    expectedSignature(rawBody, parsed.timestamp, secret),
    "hex",
  );
  for (const candidate of parsed.signatures) {
    let actual: Buffer;
    try {
      actual = Buffer.from(candidate, "hex");
    } catch {
      continue;
    }
    if (actual.length === expected.length && timingSafeEqual(actual, expected)) {
      return true;
    }
  }
  return false;
}

/** Build a valid `Stripe-Signature` header, used by tests (and local replay). */
export function signPayload(
  rawBody: string,
  secret: string,
  timestampSeconds: number = Math.floor(Date.now() / 1000),
): string {
  const sig = expectedSignature(rawBody, String(timestampSeconds), secret);
  return `t=${timestampSeconds},v1=${sig}`;
}

export interface StripeEvent {
  id?: string;
  type?: string;
  livemode?: boolean;
  data?: {
    object?: {
      id?: string;
      metadata?: Record<string, unknown>;
      customer_email?: string | null;
      customer_details?: { email?: string | null } | null;
      payment_status?: string;
      amount_total?: number | null;
      currency?: string;
      payment_intent?: string | null;
      // charge.refunded fields
      amount?: number;
      amount_refunded?: number;
      refunded?: boolean;
    };
  };
}

export interface CourseWebhookResult {
  status: number;
  body: Record<string, unknown>;
}

export interface CourseWebhookOptions extends VerifyOptions {
  /**
   * The mode this deployment's Stripe key operates in (the route
   * derives it from the STRIPE_SECRET_KEY prefix). When set, events
   * whose livemode does not match are no-ops, the flagship's guard.
   */
  expectedLivemode?: boolean;
}

/** What a verified, paid course purchase records. The route logs
 *  this; the buyer's actual product delivery happens on the success
 *  page / download route, gated on the same facts checked here. */
export interface CourseFulfillment {
  tier: string;
  agentsForLife: number;
  buyerEmail: string;
  sessionId: string;
  amountTotalCents: number;
}

/**
 * Handle one webhook delivery. Status contract (same discipline as
 * the flagship):
 * - No webhook secret configured, missing/invalid signature, or
 *   invalid JSON -> 400, fail closed, nothing is recorded.
 * - Valid signature, event for a different store on the shared
 *   account, wrong livemode, unpaid session, wrong currency, or an
 *   amount that does not equal the tier's price in course.ts ->
 *   200 no-op (Stripe must not retry what can never succeed here).
 * - Valid checkout.session.completed for this store, paid, USD,
 *   amount exact -> 200 with the fulfillment record in the body and
 *   logged server-side.
 */
export function handleCourseWebhook(
  rawBody: string,
  signatureHeader: string | null | undefined,
  secret: string | null | undefined,
  options: CourseWebhookOptions = {},
): CourseWebhookResult {
  if (!secret) {
    console.error(
      "[course-webhook] STRIPE_WEBHOOK_SECRET is not set, rejecting delivery (fail closed).",
    );
    return { status: 400, body: { ok: false, message: "Webhook not configured." } };
  }
  if (!verifyStripeSignature(rawBody, signatureHeader, secret, options)) {
    return { status: 400, body: { ok: false, message: "Invalid signature." } };
  }

  let event: StripeEvent;
  try {
    event = JSON.parse(rawBody) as StripeEvent;
  } catch {
    return { status: 400, body: { ok: false, message: "Invalid JSON payload." } };
  }

  if (
    options.expectedLivemode !== undefined &&
    typeof event.livemode === "boolean" &&
    event.livemode !== options.expectedLivemode
  ) {
    return {
      status: 200,
      body: { ok: true, received: true, ignored: true, reason: "livemode-mismatch" },
    };
  }

  if (event.type === "charge.refunded") {
    // Record only. A full refund on a course sale is the owner's cue
    // to revoke the buyer's agent entitlements by hand; the guide
    // download gate keys off live session state, and a refunded
    // session no longer reports payment_status "paid" at retrieval.
    const obj = event.data?.object ?? {};
    const fullRefund =
      obj.refunded === true ||
      (typeof obj.amount === "number" &&
        typeof obj.amount_refunded === "number" &&
        obj.amount_refunded >= obj.amount);
    console.warn(
      `[course-webhook] charge.refunded ${event.id ?? "(no id)"} fullRefund=${fullRefund}, recorded for owner review.`,
    );
    return {
      status: 200,
      body: { ok: true, received: true, recorded: "refund", fullRefund },
    };
  }

  if (event.type !== "checkout.session.completed") {
    return {
      status: 200,
      body: { ok: true, received: true, ignored: true, type: event.type ?? null },
    };
  }

  const session = event.data?.object ?? {};
  const metadata = session.metadata ?? {};

  // Store guard: every endpoint on the shared Stripe account receives
  // every store's events. Only this site's sales fulfill here.
  const saleStore =
    typeof metadata.store === "string" && metadata.store
      ? metadata.store
      : null;
  if (saleStore !== COURSE_STORE_SLUG) {
    return {
      status: 200,
      body: { ok: true, received: true, ignored: true, reason: "store-mismatch" },
    };
  }

  const tier = tierBySlug(
    typeof metadata.tier === "string" ? metadata.tier : undefined,
  );
  if (!tier) {
    console.warn(
      `[course-webhook] checkout.session.completed ${event.id ?? "(no id)"} has unknown tier metadata, no-op.`,
    );
    return {
      status: 200,
      body: { ok: true, received: true, ignored: true, reason: "unknown-tier" },
    };
  }

  // Payment verification: a valid signature proves the event came
  // from Stripe, not that money arrived. Same audit discipline as
  // the flagship: payment_status, currency, and the exact amount
  // from the price table are all checked before anything records.
  if (session.payment_status !== "paid") {
    console.warn(
      `[course-webhook] ${event.id ?? "(no id)"} payment_status="${session.payment_status ?? "(missing)"}", not fulfilling.`,
    );
    return {
      status: 200,
      body: { ok: true, received: true, ignored: true, reason: "payment-not-paid" },
    };
  }
  if (session.currency !== "usd") {
    return {
      status: 200,
      body: { ok: true, received: true, ignored: true, reason: "currency-mismatch" },
    };
  }
  if (session.amount_total !== tier.price * 100) {
    console.warn(
      `[course-webhook] ${event.id ?? "(no id)"} amount_total=${session.amount_total ?? "(missing)"} does not equal the ${tier.slug} price (${tier.price * 100}), not fulfilling.`,
    );
    return {
      status: 200,
      body: { ok: true, received: true, ignored: true, reason: "amount-mismatch" },
    };
  }

  const buyerEmail =
    session.customer_details?.email || session.customer_email || "";
  const fulfillment: CourseFulfillment = {
    tier: tier.slug,
    agentsForLife: tier.agentsForLife,
    buyerEmail,
    sessionId: session.id ?? "",
    amountTotalCents: session.amount_total,
  };
  // The fulfillment record. On Vercel this lands in the function log
  // for the owner's Stripe sales view; the buyer-facing delivery is
  // the success page, which re-verifies the same session server-side.
  console.log(
    `[course-webhook] FULFILLMENT ${JSON.stringify(fulfillment)}`,
  );
  return {
    status: 200,
    body: { ok: true, received: true, fulfillment },
  };
}
