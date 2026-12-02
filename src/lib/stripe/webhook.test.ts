import { test } from "node:test";
import assert from "node:assert";
import {
  handleCourseWebhook,
  signPayload,
  verifyStripeSignature,
} from "./webhook.ts";

const SECRET = "whsec_test_placeholder_not_a_real_secret";

function completedEvent(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    id: "evt_test_1",
    type: "checkout.session.completed",
    livemode: false,
    data: {
      object: {
        id: "cs_test_123",
        metadata: { tier: "course", store: "shadow-agents-course" },
        customer_details: { email: "buyer@example.test" },
        payment_status: "paid",
        amount_total: 99700,
        currency: "usd",
        ...overrides,
      },
    },
  });
}

test("webhook: valid paid course session records a fulfillment", () => {
  const body = completedEvent();
  const res = handleCourseWebhook(body, signPayload(body, SECRET), SECRET, {
    expectedLivemode: false,
  });
  assert.equal(res.status, 200);
  const fulfillment = res.body.fulfillment as Record<string, unknown>;
  assert.equal(fulfillment.tier, "course");
  assert.equal(fulfillment.agentsForLife, 0);
  assert.equal(fulfillment.buyerEmail, "buyer@example.test");
  assert.equal(fulfillment.amountTotalCents, 99700);
});

test("webhook: agent tier fulfillment carries the agent count", () => {
  const body = completedEvent({
    metadata: { tier: "course-plus-10", store: "shadow-agents-course" },
    amount_total: 2000000,
  });
  const res = handleCourseWebhook(body, signPayload(body, SECRET), SECRET);
  assert.equal(res.status, 200);
  const fulfillment = res.body.fulfillment as Record<string, unknown>;
  assert.equal(fulfillment.tier, "course-plus-10");
  assert.equal(fulfillment.agentsForLife, 10);
});

test("webhook: no secret configured fails closed with 400", () => {
  const body = completedEvent();
  const res = handleCourseWebhook(body, signPayload(body, SECRET), undefined);
  assert.equal(res.status, 400);
});

test("webhook: bad signature is a 400", () => {
  const body = completedEvent();
  const res = handleCourseWebhook(
    body,
    "t=1,v1=deadbeef",
    SECRET
  );
  assert.equal(res.status, 400);
});

test("webhook: another store's sale is a 200 no-op", () => {
  const body = completedEvent({
    metadata: { tier: "course", store: "shadowdev-ai-agents" },
  });
  const res = handleCourseWebhook(body, signPayload(body, SECRET), SECRET);
  assert.equal(res.status, 200);
  assert.equal(res.body.ignored, true);
  assert.equal(res.body.reason, "store-mismatch");
});

test("webhook: unpaid session never fulfills", () => {
  const body = completedEvent({ payment_status: "unpaid", amount_total: 0 });
  const res = handleCourseWebhook(body, signPayload(body, SECRET), SECRET);
  assert.equal(res.status, 200);
  assert.equal(res.body.reason, "payment-not-paid");
});

test("webhook: wrong amount never fulfills", () => {
  const body = completedEvent({ amount_total: 100 });
  const res = handleCourseWebhook(body, signPayload(body, SECRET), SECRET);
  assert.equal(res.status, 200);
  assert.equal(res.body.reason, "amount-mismatch");
});

test("webhook: signature verification round trip and tamper check", () => {
  const body = completedEvent();
  const header = signPayload(body, SECRET);
  assert.equal(verifyStripeSignature(body, header, SECRET), true);
  assert.equal(verifyStripeSignature(body + " ", header, SECRET), false);
  assert.equal(verifyStripeSignature(body, header, "whsec_other"), false);
});
