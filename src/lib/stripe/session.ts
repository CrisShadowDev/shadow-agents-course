// Live Stripe Checkout Session creator for the Shadow Agents Course.
// Mirrors the flagship store's session.ts (wired there Nov 16, 2026):
// this is the only module that talks to Stripe's API, through the
// official `stripe` SDK authenticated with STRIPE_SECRET_KEY.
//
// Honest-when-unconfigured contract (same as the flagship):
// - The checkout route injects this creator ONLY when
//   STRIPE_SECRET_KEY is set. Without a key, the handler returns 501
//   stripe_not_configured before any creator is consulted.
// - If this creator is somehow called without a key, it throws. It
//   never fabricates a session id or URL.
// - If Stripe answers without a checkout URL, it throws; the handler
//   turns that into a 502 and nothing is delivered.
import Stripe from "stripe";

export interface CourseSessionParams {
  mode: "payment";
  success_url: string;
  cancel_url: string;
  customer_email?: string;
  metadata: {
    /** Tier slug from src/data/course.ts (course, course-plus-3,
     *  course-plus-10). The webhook and the delivery gate key off it. */
    tier: string;
    /** Store tag: one Stripe account serves the whole fleet, this is
     *  how course sales are attributed and how the webhook knows a
     *  completed session belongs to this site. */
    store: string;
    storeName: string;
  };
  line_items: { price: string; quantity: number }[];
}

export type CreateCourseCheckoutSessionFn = (
  params: CourseSessionParams,
) => Promise<{ id: string; url: string }>;

/** The minimal slice of the Stripe SDK this module uses. The real
 *  `stripe.checkout.sessions` resource satisfies it structurally;
 *  tests inject a fake so no network or key is involved. */
export interface CheckoutSessionsApi {
  create: (
    params: Stripe.Checkout.SessionCreateParams,
  ) => Promise<{ id: string; url: string | null }>;
  retrieve: (
    id: string,
  ) => Promise<Stripe.Checkout.Session>;
}

export function makeCreateCourseCheckoutSession(
  sessions: CheckoutSessionsApi,
): CreateCourseCheckoutSessionFn {
  return async (params: CourseSessionParams) => {
    const session = await sessions.create(
      params as unknown as Stripe.Checkout.SessionCreateParams,
    );
    if (!session.url) {
      throw new Error(
        `Stripe created session ${session.id} without a checkout URL.`,
      );
    }
    return { id: session.id, url: session.url };
  };
}

let cachedClient: Stripe | null = null;

function stripeClient(secretKey: string): Stripe {
  if (!cachedClient) {
    // Fetch-based HTTP client, same patch as the flagship (Nov 17,
    // 2026): the SDK's default Node HTTP client can be answered with
    // a non-TLS response behind some egress gateways, surfacing as a
    // misleading StripeConnectionError. The fetch client connects
    // cleanly in those environments.
    const createFetchHttpClient = (
      Stripe as unknown as {
        createFetchHttpClient: () => Stripe.HttpClient;
      }
    ).createFetchHttpClient;
    cachedClient = new Stripe(secretKey, {
      httpClient: createFetchHttpClient(),
    });
  }
  return cachedClient;
}

function requireKey(): string {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error(
      "STRIPE_SECRET_KEY is not set, refusing to talk to Stripe.",
    );
  }
  return secretKey;
}

/** The production session creator, injected by POST /api/checkout
 *  when STRIPE_SECRET_KEY is present. */
export const createLiveCourseCheckoutSession: CreateCourseCheckoutSessionFn =
  async (params) => {
    const stripe = stripeClient(requireKey());
    return makeCreateCourseCheckoutSession(
      stripe.checkout.sessions as unknown as CheckoutSessionsApi,
    )(params);
  };

/** Retrieve one Checkout Session for the delivery gate (success page
 *  and guide download). Returns null when Stripe has no such session;
 *  throws on transport errors so callers can fail closed. */
export async function retrieveCourseSession(
  sessionId: string,
): Promise<Stripe.Checkout.Session | null> {
  const stripe = stripeClient(requireKey());
  try {
    return await stripe.checkout.sessions.retrieve(sessionId);
  } catch (err) {
    if (
      err instanceof Stripe.errors.StripeInvalidRequestError &&
      err.statusCode === 404
    ) {
      return null;
    }
    throw err;
  }
}
