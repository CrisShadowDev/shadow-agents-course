export const metadata = { title: "Billing and Refunds · Shadow Agents Course" };

export default function RefundsPage() {
  return (
    <main className="legal">
      <h1>Billing &amp; Refunds</h1>
      <p>
        <b>Billing.</b> The course and both Extended tiers are one time
        payments. There is no subscription and no monthly charge on any tier
        of this site. The agents sold by the flagship store are monthly
        products and are billed under that store&apos;s terms, not these.
      </p>
      <p>
        <b>Refunds.</b> The refund terms for the course are confirmed in the
        checkout terms when enrollment opens, before any payment is taken.
        No charge can happen on this site until Stripe wiring is live, and
        the enrollment buttons state that plainly until then.
      </p>
    </main>
  );
}
