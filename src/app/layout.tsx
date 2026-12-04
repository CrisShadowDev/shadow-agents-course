import type { Metadata } from "next";
import "./globals.css";
import FloatingPixels from "@/components/FloatingPixels";
import { FLAGSHIP_URL } from "@/data/course";

export const metadata: Metadata = {
  title: "Shadow Agents Course: Build and sell AI agents for local businesses",
  description:
    "The complete guide to building and selling AI agents for local businesses, written from a live fleet of 35 agent stores. Course $997. Extended tiers with agents for life at $10,000 and $20,000.",
  openGraph: {
    title: "Shadow Agents Course: Build and sell AI agents for local businesses",
    description:
      "Learn to make the agents yourself, from the fleet that runs 35 live agent stores. No paid API key needed. No income claims, just the system.",
    type: "website",
    images: ["/course-cover.webp"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <video
          className="bg-video"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/shadow-poster.webp"
          aria-hidden="true"
        >
          <source src="/shadow-bg.mp4" type="video/mp4" />
        </video>
        <div className="bg-dim" aria-hidden="true" />
        <FloatingPixels />
        <div className="top-banner" role="note">
          <img src="/hood-emblem.webp" alt="" width={30} height={30} />
          <span>
            <span className="banner-mark">◆</span> Written from a live fleet of 35
            agent stores. <a href="/#pricing">See the course pricing</a>{" "}
            <span className="banner-mark">◆</span>
          </span>
        </div>
        <div className="wrap">
          <header className="top">
            <a className="brand" href="/">
              <img src="/hood-emblem.webp" alt="Shadow Agents hooded figure emblem, traced in blue and green light" width={42} height={42} />
              Shadow Agents <span>Course</span>
            </a>
            <nav>
              <a href="/#curriculum">Curriculum</a>
              <a href="/#products">Products you can make</a>
              <a href="/#pricing">Pricing</a>
              <a href={FLAGSHIP_URL}>The flagship store</a>
            </nav>
          </header>
          {children}
          <footer>
            <div className="footer-hood">
              <img src="/hood-emblem.webp" alt="Shadow Agents hooded figure emblem, traced in blue and green light" width={46} height={46} />
              <span>
                <b>The hood stays up.</b> Shadow Agents builds in the dark, so
                your business can run in the light.
              </span>
            </div>
            Built by ShadowDev. The Shadow Agents Course teaches the system
            behind the fleet of 35 live agent stores. Prefer the agents
            themselves, sold as monthly products?{" "}
            <a href={FLAGSHIP_URL}>Visit the flagship store, ShadowDev AI Agents</a>.
            <br />
            <a href="/terms">Terms of Service</a>
            {" · "}
            <a href="/privacy">Privacy Policy</a>
            {" · "}
            <a href="/refunds">Billing &amp; Refunds</a>
            {" · "}
            <a href="mailto:criswebsdev@gmail.com">Support: criswebsdev@gmail.com</a>
          </footer>
        </div>
      </body>
    </html>
  );
}
