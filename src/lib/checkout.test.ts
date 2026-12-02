import { test } from "node:test";
import assert from "node:assert";
import {
  buildCourseSessionParams,
  handleCourseCheckout,
} from "./checkout.ts";
import { tierBySlug } from "../data/course.ts";
import type { CourseSessionParams } from "./stripe/session.ts";

test("checkout gate: valid tier without Stripe wiring returns honest 501", async () => {
  const res = await handleCourseCheckout({ tier: "course" }, {});
  assert.equal(res.status, 501);
  assert.equal(res.body.error, "stripe_not_configured");
  assert.equal(res.body.tier, "course");
});

test("checkout gate: a key alone does not open checkout", async () => {
  const res = await handleCourseCheckout(
    { tier: "course-plus-10" },
    { stripeSecretKey: "sk_test_placeholder_not_a_real_key" }
  );
  assert.equal(res.status, 501);
  assert.equal(res.body.error, "stripe_not_configured");
});

test("checkout gate: key and creator without the tier price ID stays closed", async () => {
  const res = await handleCourseCheckout(
    { tier: "course-plus-3" },
    {
      stripeSecretKey: "sk_test_placeholder_not_a_real_key",
      priceIds: { course: "price_fake_course_only" },
      createCheckoutSession: async () => ({
        id: "cs_fake",
        url: "https://checkout.stripe.com/fake",
      }),
    }
  );
  assert.equal(res.status, 501);
  assert.equal(res.body.error, "stripe_not_configured");
});

test("checkout gate: unknown tier is a 400, never a charge", async () => {
  const res = await handleCourseCheckout({ tier: "everything-free" }, {});
  assert.equal(res.status, 400);
  assert.equal(res.body.error, "unknown_tier");
  const empty = await handleCourseCheckout(null, {});
  assert.equal(empty.status, 400);
});

test("wired checkout: builds a one-time payment session from the tier price ID", async () => {
  let captured: CourseSessionParams | null = null;
  const res = await handleCourseCheckout(
    { tier: "course-plus-3" },
    {
      stripeSecretKey: "sk_test_placeholder_not_a_real_key",
      priceIds: { "course-plus-3": "price_fake_three" },
      successUrl: "https://example.test/success?session_id={CHECKOUT_SESSION_ID}",
      cancelUrl: "https://example.test/?checkout=cancelled",
      createCheckoutSession: async (params) => {
        captured = params;
        return { id: "cs_test_123", url: "https://checkout.stripe.com/cs_test_123" };
      },
    }
  );
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
  assert.equal(res.body.url, "https://checkout.stripe.com/cs_test_123");
  assert.equal(res.body.tier, "course-plus-3");
  assert.ok(captured);
  const params: CourseSessionParams = captured;
  assert.equal(params.mode, "payment");
  assert.deepEqual(params.line_items, [
    { price: "price_fake_three", quantity: 1 },
  ]);
  assert.equal(params.metadata.tier, "course-plus-3");
  assert.equal(params.metadata.store, "shadow-agents-course");
  assert.equal(
    params.success_url,
    "https://example.test/success?session_id={CHECKOUT_SESSION_ID}"
  );
});

test("session params: every tier maps to its own price ID slot", () => {
  for (const slug of ["course", "course-plus-3", "course-plus-10"]) {
    const tier = tierBySlug(slug);
    assert.ok(tier);
    const params = buildCourseSessionParams(tier, `price_for_${slug}`);
    assert.equal(params.line_items[0].price, `price_for_${slug}`);
    assert.equal(params.metadata.tier, slug);
  }
});

test("wired checkout: a Stripe failure is a 502, nothing faked", async () => {
  const res = await handleCourseCheckout(
    { tier: "course" },
    {
      stripeSecretKey: "sk_test_placeholder_not_a_real_key",
      priceIds: { course: "price_fake_course" },
      createCheckoutSession: async () => {
        throw new Error("stripe is down");
      },
    }
  );
  assert.equal(res.status, 502);
  assert.equal(res.body.error, "stripe_checkout_failed");
});
