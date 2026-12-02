// Post-purchase delivery page.
// Stripe returns the buyer here with ?session_id=... after checkout.
// The page re-verifies that session against Stripe server-side
// (src/lib/stripe/delivery.ts) before it shows anything: a paid,
// amount-exact session for this store unlocks the guide download.
// An unpaid, unknown, or foreign session gets an honest explanation
// and no download. Nothing here trusts the URL alone.
import { verifyCourseDelivery } from "@/lib/stripe/delivery";
import { formatUSD } from "@/data/course";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Your course is ready: Shadow Agents Course",
};

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: { session_id?: string };
}) {
  const sessionId = searchParams.session_id ?? null;
  const check = await verifyCourseDelivery(sessionId);

  if (!check.ok) {
    return (
      <main>
        <section className="hero">
          <p className="eyebrow">Shadow Agents Course</p>
          <h1>We could not verify that purchase yet.</h1>
          <p className="lede">
            This page opens right after a completed checkout, and it
            checks your payment with Stripe before delivering anything.
            If you just paid, give it a moment and reload. If you
            arrived here without checking out, no charge was made and
            there is nothing to download yet.
          </p>
          <div className="hero-cta">
            <a className="btn" href="/#pricing">
              See the course pricing
            </a>
            <a className="btn ghost" href="/">
              Back to the course page
            </a>
          </div>
        </section>
      </main>
    );
  }

  const { tier, buyerEmail } = check.grant;
  const downloadHref = `/api/download?session_id=${encodeURIComponent(check.grant.sessionId)}`;

  return (
    <main>
      <section className="hero">
        <p className="eyebrow">Payment confirmed</p>
        <h1>You are in. Here is your course.</h1>
        <p className="lede">
          You bought <strong>{tier.name}</strong> ({formatUSD(tier.price)},
          one payment). The complete Shadow Agents Course guide is
          ready below. It is the full product: all 10 chapters and the
          Products You Can Make finale, in one file, yours to keep and
          re-read as you build.
          {buyerEmail
            ? ` A receipt from Stripe is on its way to ${buyerEmail}.`
            : ""}
        </p>
        <div className="hero-cta">
          <a className="btn" href={downloadHref}>
            Download the course guide
          </a>
        </div>
        <p className="hero-note">
          Save the file somewhere safe. This page and its download stay
          available from your checkout link; if you lose both, contact
          us with the email you paid with and we will sort it out.
        </p>
      </section>

      {tier.agentsForLife > 0 ? (
        <section className="honesty glass">
          <h2>
            <span className="h2-mark">◆</span> Your {tier.agentsForLife}{" "}
            agents for life: what happens next
          </h2>
          <p>
            Your tier includes {tier.agentsForLife} agents that are
            yours for life, one payment, no monthly. Agents are not
            instant files, so here is exactly how they reach you:
          </p>
          <p>
            <strong>1. You pick them.</strong> Look at the Products You
            Can Make menu in the guide and choose your{" "}
            {tier.agentsForLife} agents.{" "}
            <strong>2. Onboarding follows.</strong> We contact you at
            the email you paid with to confirm your picks and set your
            agents up. <strong>3. They go live for your business</strong>{" "}
            and stay yours for the life of the platform, with no
            monthly bill. The in depth blueprint tutorials for the
            agents you picked are part of your tier, so you learn how
            each one is made while it works for you.
          </p>
          <p>
            No reply from us within two business days? Write back to
            the email on your Stripe receipt and we will pick it up
            from there.
          </p>
        </section>
      ) : (
        <section className="honesty glass">
          <h2>
            <span className="h2-mark">◆</span> Where to start
          </h2>
          <p>
            Read the guide in order the first time, then keep it as a
            bench manual. Chapter 3 builds your first agent end to
            end; the finale menu is where you pick what to build next.
            When you are ready for agents that are simply yours, the
            extended tiers on the pricing page add 3 or 10 agents for
            life to this same course.
          </p>
        </section>
      )}
    </main>
  );
}
