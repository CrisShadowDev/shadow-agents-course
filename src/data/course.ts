// Shadow Agents Course, the single source of truth for the site copy
// that has to stay exact: prices, tiers, chapters, and the product menu.
// Prices were decided by the owner on Dec 2, 2026. Do not change a
// number here without changing it everywhere it is quoted.

export const FLAGSHIP_URL = "https://shadowdev-ai-agents.vercel.app";

export const COURSE_PRICE = 997;
export const TIER_THREE_PRICE = 10000;
export const TIER_TEN_PRICE = 20000;

// Fleet reference prices, the monthly products this course teaches
// students to build and sell. Quoted from the live flagship store.
export const FLEET_SINGLE_MONTHLY = 4000;
export const FLEET_TRIO_MONTHLY = 7000;

export function formatUSD(n: number): string {
  return "$" + n.toLocaleString("en-US");
}

export interface Tier {
  slug: string;
  name: string;
  tag: string;
  price: number;
  agentsForLife: number;
  blurb: string;
  features: string[];
  featured?: boolean;
}

export const TIERS: Tier[] = [
  {
    slug: "course",
    name: "The Course",
    tag: "Learn to make them yourself",
    price: COURSE_PRICE,
    agentsForLife: 0,
    blurb:
      "The complete guide to building and selling AI agents for local businesses, written from a live fleet of 35 agent stores.",
    features: [
      "All 10 chapters, in order, bench manual included",
      "The full Products You Can Make menu",
      "The scaffold, pricing, outreach, and content systems",
      "No paid API key needed to build the agents",
      "Yours to keep and re-read as you build",
    ],
  },
  {
    slug: "course-plus-3",
    name: "Course + 3 Agents for Life",
    tag: "Builder head start",
    price: TIER_THREE_PRICE,
    agentsForLife: 3,
    blurb:
      "The full course, plus three agents that are yours for life. You pick the three, and the teaching goes deep on exactly those three.",
    features: [
      "Everything in the Course",
      "3 agents for life, one payment, no monthly",
      "You pick which three agents",
      "In depth blueprint tutorials for your three picked agents",
      "Three agents at fleet rates cost $12,000 for a single month",
    ],
  },
  {
    slug: "course-plus-10",
    name: "Course + 10 Agents for Life",
    tag: "Maximum head start",
    price: TIER_TEN_PRICE,
    agentsForLife: 10,
    blurb:
      "The full course, plus ten agents that are yours for life, with blueprint level teaching across the agents you pick.",
    features: [
      "Everything in the Course",
      "10 agents for life, one payment, no monthly",
      "You pick which ten agents",
      "In depth blueprint tutorials on the agents you picked",
      "Ten agents at fleet rates cost $40,000 for a single month",
    ],
    featured: true,
  },
];

export function tierBySlug(slug: unknown): Tier | null {
  if (typeof slug !== "string") return null;
  return TIERS.find((t) => t.slug === slug) ?? null;
}

export interface Chapter {
  n: number;
  title: string;
  promise: string;
}

export const CHAPTERS: Chapter[] = [
  {
    n: 1,
    title: "The Developer Mindset",
    promise:
      "Build once, sell many times. The scaffold is the business, configuration beats customization, and every system must earn revenue, cut labor, or improve the next system.",
  },
  {
    n: 2,
    title: "The Math of Selling Agents",
    promise:
      "Unit math before income daydreams: the fleet reference prices, the 2x gross rule, the setup fee, and why five clients you can name beat five hundred you cannot.",
  },
  {
    n: 3,
    title: "Building Your First Agent",
    promise:
      "The full build, end to end: one job sentence, the conversation map, the scaffold storefront, agent configuration, the 30 conversation test bar, and launching behind the trial.",
  },
  {
    n: 4,
    title: "Organic Traffic Engines",
    promise:
      "The content system the fleet actually runs: banked ten second clips, five posts a day per channel, and the store link on the video itself, where people can tap it.",
  },
  {
    n: 5,
    title: "Finding Businesses Legally",
    promise:
      "Clean lead lists from public sources: the five locations or fewer filter, the enrichment pass, the verified email rule, and the tracker that remembers everything.",
  },
  {
    n: 6,
    title: "Agentic Workflows and Cold Outreach",
    promise:
      "The system that sent 141 individually written emails in two days: every message different, the 7 day free trial in every draft, one watched reply inbox, human reviewed first contact.",
  },
  {
    n: 7,
    title: "Hardware and LLM Stacks",
    promise:
      "Spend where quality lives and refuse to spend everywhere else: cloud versus local, reading a model listing, the quantization cheat code, and flat cost discipline.",
  },
  {
    n: 8,
    title: "Pricing Psychology and Packaging",
    promise:
      "The three price zones, anchoring against the job instead of competitors, the trio bundle, and the trial run as pricing machinery, started and ended on schedule.",
  },
  {
    n: 9,
    title: "Scaling, Locations, and Protecting the Net",
    promise:
      "Per location packaging, the 50/50 white label agency lane, tax money set aside the day revenue lands, and growth that does not eat the product.",
  },
  {
    n: 10,
    title: "The Execution Checklist",
    promise:
      "Your weekly operating system: the daily, weekly, and monthly cadence, plus the non negotiables, printed on one chapter you run until it is automatic.",
  },
];

export const OUTCOMES: string[] = [
  "Design an AI agent that does one specific job for one specific kind of local business.",
  "Build it on a reusable scaffold so the second agent costs a fraction of the first.",
  "Put it in a storefront with real checkout, a real trial, and a login gate that protects your margin.",
  "Find real local businesses, legally, and build clean lead lists.",
  "Write cold outreach that gets read because every message is actually different.",
  "Run a short form content system that feeds the storefront every day.",
  "Price the work like a professional and protect the net when the money lands.",
];

export interface ProductIdea {
  name: string;
  does: string;
  buyer: string;
}

export const PRODUCT_MENU: ProductIdea[] = [
  {
    name: "The After Hours Lead Agent",
    does: "Captures, qualifies, and logs every lead that arrives outside business hours, and delivers a clean lead record to the owner before morning.",
    buyer: "Pool companies, home services, realtors, clinics. Any business whose customers shop at night.",
  },
  {
    name: "The Booking Agent",
    does: "Answers availability questions, holds and books appointments, sends confirmations and reminders, and handles rescheduling inside rules the owner sets.",
    buyer: "Salons, barbers, med spas, dental and veterinary offices, trainers, repair shops.",
  },
  {
    name: "The Review Agent",
    does: "Asks for the review at the right moment after a completed job, routes happy customers to the public review page, and routes unhappy ones to the owner privately first.",
    buyer: "Every local business that lives on its rating, which is every business with a map listing.",
  },
  {
    name: "The Front Desk Chat Agent",
    does: "Answers the questions the business gets fifty times a week: hours, location, prices it may quote, policies, what to bring, how long things take.",
    buyer: "Clinics, gyms, offices, any business whose staff lose hours to repetitive questions.",
  },
  {
    name: "The Quote and Estimate Agent",
    does: "Walks a prospect through a structured intake and produces a complete estimate packet for the owner, or a range from an approved pricing table.",
    buyer: "Contractors, cleaning and power washing companies, landscapers, movers, installers.",
  },
  {
    name: "The Follow Up Agent",
    does: "Works the existing list: old estimates that never answered, past customers due again, quotes that went quiet, with polite, spaced, human reviewed sequences.",
    buyer: "Established businesses with a customer list and a memory problem. Trades and clinics especially.",
  },
  {
    name: "The Outreach Prep Agent",
    does: "Builds and enriches lead lists from public sources, drafts individually varied outreach for human review, and tracks sends and replies.",
    buyer: "B2B local services, agencies, wholesalers, anyone whose growth depends on business outreach.",
  },
  {
    name: "The Hiring Screener Agent",
    does: "Takes applications, asks the owner specified screening questions, checks the hard requirements, and delivers a ranked shortlist with summaries.",
    buyer: "Restaurants, trades, warehouses, home care, any business hiring hourly staff in volume.",
  },
  {
    name: "The Reactivation Agent",
    does: "Runs one honest campaign to one list of lapsed customers, with full tracking of who came back. Built for seasons: spring openings, January returns, holiday pushes.",
    buyer: "Seasonal businesses and subscription businesses with churn to win back.",
  },
  {
    name: "The Support Triage Agent",
    does: "Answers known questions from an owner approved knowledge base, and escalates everything else to a human with a summary and the full context attached.",
    buyer: "Any business drowning in repetitive inbound: local retailers, service companies, clinics.",
  },
];

export const FAQS: { q: string; a: string }[] = [
  {
    q: "Do I need a paid API key to build these agents?",
    a: "No. That is a design decision, not a limitation. The fleet this course teaches from runs hand built stores on a custom scaffold with agent logic the operator controls end to end, so your costs stay flat and no platform pricing page can switch your product off.",
  },
  {
    q: "Is the Extended Version a done for you build?",
    a: "No. The tiers hand you real agents that are yours for life, plus the deepest teaching in the catalog on how the agents you picked are made. They do not run your business for you, and they do not remove the work in the chapters.",
  },
  {
    q: "What do I need before I start?",
    a: "A computer, a domain, a Stripe account, a GitHub account, and a Vercel account. The course is read in order the first time, then used as a bench manual.",
  },
  {
    q: "What does for life mean on the agent tiers?",
    a: "One payment, no monthly, and the agents you picked stay yours for the life of the platform that hosts them. The exact legal wording ships in the terms at enrollment, before any money moves.",
  },
  {
    q: "Why is there no income promise on this page?",
    a: "Because outcomes are not ours to promise. This page describes a real system, real prices, and a real fleet. What it earns for you depends on the work you put through it, and anyone who puts a clock or a figure on that is selling you something.",
  },
];
