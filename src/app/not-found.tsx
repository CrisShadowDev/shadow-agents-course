export default function NotFound() {
  return (
    <main>
      <section className="hero">
        <span className="eyebrow">404</span>
        <h1>
          This page is <span className="glow-word">not in the catalog.</span>
        </h1>
        <p className="lede">
          The page you asked for does not exist on the course site. The course
          itself is very much here.
        </p>
        <div className="hero-cta">
          <a className="btn" href="/">
            Back to the course
          </a>
          <a className="btn ghost" href="/#pricing">
            See the pricing
          </a>
        </div>
      </section>
    </main>
  );
}
