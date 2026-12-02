import { test } from "node:test";
import assert from "node:assert";
import {
  CHAPTERS,
  COURSE_PRICE,
  FLEET_SINGLE_MONTHLY,
  PRODUCT_MENU,
  TIER_TEN_PRICE,
  TIER_THREE_PRICE,
  TIERS,
  formatUSD,
  tierBySlug,
} from "./course.ts";

test("course prices match the owner decided ladder", () => {
  assert.equal(COURSE_PRICE, 997);
  assert.equal(TIER_THREE_PRICE, 10000);
  assert.equal(TIER_TEN_PRICE, 20000);
  assert.equal(TIERS.length, 3);
  assert.deepEqual(
    TIERS.map((t) => t.price),
    [997, 10000, 20000]
  );
});

test("extended tiers carry the right agent counts", () => {
  assert.equal(tierBySlug("course")?.agentsForLife, 0);
  assert.equal(tierBySlug("course-plus-3")?.agentsForLife, 3);
  assert.equal(tierBySlug("course-plus-10")?.agentsForLife, 10);
  assert.equal(tierBySlug("nope"), null);
  assert.equal(tierBySlug(42), null);
});

test("curriculum and menu are complete", () => {
  assert.equal(CHAPTERS.length, 10);
  assert.equal(CHAPTERS[0].n, 1);
  assert.equal(CHAPTERS[9].n, 10);
  assert.equal(PRODUCT_MENU.length, 10);
});

test("fleet reference price is the live single agent price", () => {
  assert.equal(FLEET_SINGLE_MONTHLY, 4000);
  assert.equal(formatUSD(20000), "$20,000");
  assert.equal(formatUSD(997), "$997");
});
