// Delivery gate for the Shadow Agents Course.
// The success page and the guide download both pass through here:
// the buyer's Checkout Session is retrieved from Stripe server-side
// and delivery opens only when the session proves, on Stripe's own
// record, that this store sold a tier and the money actually landed.
// Nothing in a URL the buyer controls is trusted on its own; the
// session id is only a lookup key.
import { tierBySlug, type Tier } from "../../data/course.ts";
import { COURSE_STORE_SLUG } from "../checkout.ts";
import { retrieveCourseSession } from "./session.ts";

export interface DeliveryGrant {
  tier: Tier;
  buyerEmail: string;
  sessionId: string;
}

export type DeliveryCheck =
  | { ok: true; grant: DeliveryGrant }
  | { ok: false; reason: string };

export async function verifyCourseDelivery(
  sessionId: string | null | undefined,
): Promise<DeliveryCheck> {
  if (!sessionId || typeof sessionId !== "string") {
    return { ok: false, reason: "missing-session" };
  }
  if (!process.env.STRIPE_SECRET_KEY) {
    return { ok: false, reason: "stripe-not-configured" };
  }

  let session;
  try {
    session = await retrieveCourseSession(sessionId);
  } catch (err) {
    console.error("[course-delivery] session retrieval failed:", err);
    return { ok: false, reason: "retrieval-failed" };
  }
  if (!session) return { ok: false, reason: "unknown-session" };

  const metadata = session.metadata ?? {};
  if (metadata.store !== COURSE_STORE_SLUG) {
    return { ok: false, reason: "store-mismatch" };
  }
  const tier = tierBySlug(metadata.tier);
  if (!tier) return { ok: false, reason: "unknown-tier" };

  // The same payment proof the webhook demands: paid, USD, and the
  // exact tier amount. A refunded or disputed session stops
  // reporting "paid" at retrieval time, which closes this gate too.
  if (session.payment_status !== "paid") {
    return { ok: false, reason: "payment-not-paid" };
  }
  if (session.currency !== "usd") {
    return { ok: false, reason: "currency-mismatch" };
  }
  if (session.amount_total !== tier.price * 100) {
    return { ok: false, reason: "amount-mismatch" };
  }

  return {
    ok: true,
    grant: {
      tier,
      buyerEmail:
        session.customer_details?.email || session.customer_email || "",
      sessionId: session.id,
    },
  };
}
