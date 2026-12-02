import {
  CHAPTERS,
  FAQS,
  FLAGSHIP_URL,
  OUTCOMES,
  PRODUCT_MENU,
  TIERS,
  formatUSD,
} from "@/data/course";
import CheckoutButton from "@/components/CheckoutButton";

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="hero-grid">
          <div>
            <span className="eyebrow">Shadow Agents Course · 2026 Edition</span>
            <h1>
              Learn to build AI agents.{" "}
              <span className="glow-word">Then sell them like a business.</span>
            </h1>
            <p className="lede">
              This is the complete guide to building and selling AI agents for
              local businesses, written from a fleet that actually runs:{" "}
              <b>35 live agent stores</b>, real prices, real outreach, real
              content systems. Not a theory course. A working manual, converted
              and deepened from the old guide, with everything that made the
              old one not worth it taken out.
            </p>
            <div className="hero-cta">
              <a className="btn" href="#pricing">
                See the pricing
              </a>
              <a className="btn ghost" href="#curriculum">
                Read the curriculum
              </a>
            </div>
            <p className="hero-note">
              The honest payback line, up front:{" "}
              <b>it pays for itself with the first agent you sell.</b> No week,
              no month, no clock. With the first sale.
            </p>
          </div>
          <figure className="hero-cover">
            <img
              src="/course-cover.webp"
              alt="A builder at a workbench assembling a glowing AI agent out of light, in the dark blue and green Shadow style"
              width={880}
              height={1100}
            />
            <figcaption>
              The course, at the bench: an agent, assembled by hand, out of light.
            </figcaption>
          </figure>
        </div>
      </section>

      <div className="proof-strip" aria-label="Facts about the fleet behind the course">
        <div className="proof-card">
          <b>35 live stores</b>
          <span>The fleet this course is drawn from, running today on one hand built scaffold.</span>
        </div>
        <div className="proof-card">
          <b>141 emails, 2 days</b>
          <span>Sent by the outreach system in Chapter 6 when it first ran, every one written differently.</span>
        </div>
        <div className="proof-card">
          <b>20 clips a day</b>
          <span>Produced by the content system in Chapter 4, across four channels, banked days ahead.</span>
        </div>
        <div className="proof-card">
          <b>No API needed</b>
          <span>The agents are built on a scaffold the operator controls, so costs stay flat and margins stay yours.</span>
        </div>
      </div>

      <section className="honesty glass">
        <h2>
          The honesty note, <span className="h2-mark">up front</span>
        </h2>
        <p>
          Most courses in this space open with a promise. This one opens with
          the opposite. <strong>This course makes no income claims.</strong>{" "}
          It does not promise you a dollar figure, a timeline, or a result.
          The product it replaces promised a path from zero to a million, and
          that framing is deleted, permanently, because the person who built
          the system this course teaches actually ran the system, and the real
          system does not need a fantasy wrapped around it.
        </p>
        <p>
          What you get instead is a description of what exists, at the fleet
          reference prices: a single agent at <strong>$4,000 per month</strong>,
          any trio at <strong>$7,000 per month</strong>, a separate setup fee
          paid day one, and every engagement starting on a{" "}
          <strong>7 day free trial</strong>. Build your own version of it.
        </p>
      </section>

      <section>
        <h2>
          What you will <span className="h2-mark">build</span>
        </h2>
        <p className="section-lede">
          By the end of the course you will know how to do each of these, in
          order, with the fleet version as the worked example at every step.
        </p>
        <ol className="outcomes">
          {OUTCOMES.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ol>
      </section>

      <section id="curriculum">
        <h2>
          The curriculum: <span className="h2-mark">10 chapters</span>
        </h2>
        <p className="section-lede">
          Read it in order the first time. Mindset, math, the build, traffic,
          leads, outreach, stack, pricing, scale. Skipping to outreach before
          the math is how people burn a sender account in their first week.
          After the first read, it is a bench manual.
        </p>
        <div className="chapter-grid">
          {CHAPTERS.map((c) => (
            <article className="chapter-card" key={c.n}>
              <span className="chapter-num">Chapter {c.n}</span>
              <h3>{c.title}</h3>
              <p>{c.promise}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="products">
        <h2>
          Finale: <span className="h2-mark">Products You Can Make</span>
        </h2>
        <p className="section-lede">
          The course does not end at knowledge. It ends at a menu. Each product
          below is an agent you can build on the scaffold from Chapter 3 and
          sell at the fleet reference prices: <b>$4,000 per month</b> for one
          agent, <b>$7,000 per month</b> for any three, setup separate, trial
          first. Build one. Sell it. Then build the second with the first
          one&apos;s revenue and lessons behind you.
        </p>
        <div className="product-grid">
          {PRODUCT_MENU.map((p) => (
            <article className="product-card" key={p.name}>
              <h3>{p.name}</h3>
              <p>{p.does}</p>
              <p className="buyer">
                <b>Who buys it:</b> {p.buyer}
              </p>
            </article>
          ))}
        </div>
      </section>

      <a
        className="banner-link"
        href={FLAGSHIP_URL}
        aria-label="Visit Shadow Agents, the flagship store, where the finished agents are sold"
      >
        <img
          src="/shadow-agents-banner.webp"
          alt="Shadow Agents: a hooded figure in deep blue and green screen light. The finished agents, working now."
          width={1600}
          height={686}
        />
        <span className="banner-caption">
          <span>Want the finished agents instead? Shadow Agents is live.</span>
          <span className="banner-go">Visit the flagship store →</span>
        </span>
      </a>
      <p className="banner-note">
        The banner above is the course site&apos;s cross promotion for the
        flagship: the same agents this course teaches you to make, sold as
        finished monthly products.
      </p>

      <section id="pricing">
        <h2>
          Pricing: <span className="h2-mark">three doors</span>
        </h2>
        <p className="section-lede">
          The course alone teaches you to make the agents yourself. The two
          Extended tiers add agents of your own, for life, plus the deepest
          teaching in the catalog on how your picked agents are made. In both
          tiers the agents are inside the price. There is no separate agent
          bill, and no monthly after it.
        </p>
        <div className="price-strip">
          {TIERS.map((t) => (
            <article
              className={t.featured ? "price-card featured" : "price-card"}
              key={t.slug}
            >
              <span className="tag">{t.tag}</span>
              <h3>{t.name}</h3>
              <span className="amount">{formatUSD(t.price)}</span>
              <span className="once">
                {t.agentsForLife > 0
                  ? "One time. No monthly. Agents for life."
                  : "One time. The complete course."}
              </span>
              <p className="blurb">{t.blurb}</p>
              <ul>
                {t.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <CheckoutButton
                tier={t.slug}
                label={`Enroll: ${t.name}`}
                ghost={!t.featured}
              />
            </article>
          ))}
        </div>
        <p className="section-lede">
          <b>What the Extended Version is not:</b> it is not a done for you
          build of your whole business, and it is not all 35 of the fleet&apos;s
          agent types. Buyers who want to build everything themselves stay
          with the $997 course and lose nothing essential. Buyers who want the
          head start take a tier. The comparisons above are arithmetic against
          the fleet&apos;s live monthly rates, not a guarantee of anything.
        </p>
      </section>

      <section>
        <h2>
          Questions, <span className="h2-mark">answered plainly</span>
        </h2>
        <div className="faq">
          {FAQS.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="flagship-out glass" aria-label="The primary store">
        <img
          src="/hood-emblem.webp"
          alt="Shadow Agents hooded figure emblem, traced in blue and green light"
          width={58}
          height={58}
        />
        <div className="flagship-copy">
          <b>Prefer the agents themselves, monthly?</b>
          <span>
            The primary website where these agents are sold as monthly
            products is the flagship store: every agent working, every agent
            with a live demo, $4,000 per month each or any 3 for $7,000 per
            month, starting with a 7 day free trial.
          </span>
        </div>
        <a className="btn" href={FLAGSHIP_URL}>
          Go to ShadowDev AI Agents
        </a>
      </section>
    </main>
  );
}
