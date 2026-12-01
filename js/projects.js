// Portfolio projects. Draft copy: each one says what problem it solves, what it
// does, and the one decision that shaped it.
export const PROJECTS = [
  {
    id: "reallife",
    title: "REALLIFE",
    blurb: "Turns an Android phone into a minimal phone. Only the essentials get through.",
    summary:
      "An Android app that replaces the phone's home screen with seven essentials: maps, music, calls and messages, email, AI chat, camera and simple tools. Everything else is blocked.",
    problem:
      "Phones are built to pull attention. Minimal phones exist, but they mean buying and carrying a second device. REALLIFE does it in software, on the phone you already own.",
    decision:
      "Friction instead of a hard lock. Turning blocking off takes a deliberate 10-minute wait (with a practice run first), so leaving is always possible but never impulsive.",
    features: [
      "Registers as the Android home screen and shows only the allowed app categories",
      "A native Kotlin service watches which app opens and covers blocked apps with a REALLIFE screen",
      "Comes back after a restart, so blocking can't be dodged with a reboot",
      "Guided setup that walks through permissions and choosing the home screen",
      "Built-in weather, so the home screen stays useful",
    ],
    tech: ["React Native", "Expo", "TypeScript", "Kotlin", "Android UsageStats", "EAS Build"],
    status: "Beta, in testing on Android. iOS is planned through Apple's Screen Time APIs.",
  },
  {
    id: "coderef-ai",
    title: "CodeRef AI",
    blurb: "Ask a building code a question; get the exact section back, cited word for word.",
    summary:
      "A retrieval tool for architects, engineers and builders. Upload a building code PDF, ask in plain English, and get the exact code text back with section citations.",
    problem:
      "Building codes run to hundreds of pages of cross-referenced sections. Professionals need precise answers fast, and a paraphrased code requirement isn't one they can rely on.",
    decision:
      "Verbatim answers only. The model finds and cites the sections word for word instead of summarizing them, which removes the risk of a made-up requirement.",
    features: [
      "Turns an 800-page code PDF into 7,000+ searchable chunks, in the browser",
      "Returns exact code text with section citations",
      "Expands cross-referenced sections so a requirement can be traced across the document",
      "Llama 3.3 70B through Groq for near-instant answers",
    ],
    tech: ["JavaScript", "PDF.js", "RAG", "Groq API", "Llama 3.3 70B", "Tailwind CSS"],
    live: "https://jhm323.github.io/-AEC-building-code-research-tool/",
    repo: "https://github.com/Jhm323/-AEC-building-code-research-tool",
    image: "assets/thumbs/coderef-ai.jpg",
  },
  {
    id: "real-estate",
    title: "Real Estate + Financial Planning",
    blurb: "Every listing from every alert in one place, checked against what you can afford.",
    summary:
      "A private web app for a household shopping for a home. It gathers listings from every source they arrive from, puts them on one page and a map, and checks each against the household's finances.",
    problem:
      "House hunting is spread across Redfin alerts, agent emails and MLS saved searches. Each has its own format and its own copy of the same homes, and none of them know what you can afford.",
    decision:
      "Read the alert emails people already get instead of scraping listing sites. A daily job parses each sender's format and merges duplicates by address, keeping every home's price history and sources.",
    features: [
      "Daily read-only Gmail sync of Redfin, agent and MLS alert emails",
      "One listing per house, with price and status history from every source",
      "Map of every home, placed with the US Census geocoder",
      "Financial outlook per home: monthly payment, cash to close and what's left over",
      "Hearts, notes, edits, and a Deleted tab that future syncs respect",
      "200+ automated tests",
    ],
    tech: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Gmail API", "MapLibre GL", "Vercel Cron", "Vitest"],
    repo: "https://github.com/Jhm323/real-estate-financial-planning",
    status: "In daily use for our own search. Next up: an MCP server for AI Q&A across the listings, and a public demo with sample data.",
  },
  {
    id: "ally-spend-alerts",
    title: "Ally Spend Alerts",
    blurb: "Serverless spend alerts on AWS: transaction in, rules checked, alert out.",
    summary:
      "A serverless alert system that receives bank transaction webhooks, checks them against each user's spending rules, and raises alerts when a limit is crossed. A small React app submits transactions and browses alert history.",
    problem:
      "Transactions arrive one at a time and unpredictably, and people want to know the moment spending in a category passes their limit.",
    decision:
      "Keep checking and alerting apart. Rule checks publish to SNS, and a queue with a dead-letter queue feeds a separate function, so a slow or failing alert never holds up incoming transactions.",
    features: [
      "Webhook through API Gateway into a rule-checking Lambda",
      "Per-user, per-category spending rules in DynamoDB",
      "SNS fan-out to SQS, with a dead-letter queue for failed alerts",
      "Alert history per user, newest first, through a DynamoDB index",
      "Infrastructure as code with AWS SAM",
    ],
    tech: ["TypeScript", "AWS Lambda", "API Gateway", "DynamoDB", "SNS", "SQS", "AWS SAM", "S3", "React"],
    repo: "https://github.com/Jhm323/ally-spend-alerts",
  },
  {
    id: "wrg-site-demo",
    title: "DIRTcar Homepage Concept",
    blurb: "A motorsports homepage redesign, from static prototype to WordPress theme.",
    summary:
      "A homepage redesign concept for a dirt-track racing series, built twice: first as a static prototype, then as an installable WordPress theme.",
    problem:
      "A racing homepage has to serve race-day fans fast (next race, results, standings, tickets) across several series that share one brand system.",
    decision:
      "One codebase, many brands. A token system re-skins the colors and wordmark per series, and the WordPress theme exposes it as a single Customizer setting.",
    features: [
      "Layered layout: a fixed race-data rail and nav over a fixed background, with content scrolling between",
      "Winner carousel, podium standings, season stats that count up, and a sideways news feed",
      "Season route map in MapLibre, from GeoJSON generated out of the race database",
      "WordPress theme with template parts, menus and a swappable data layer",
    ],
    tech: ["HTML", "CSS", "JavaScript", "WordPress", "PHP", "MapLibre GL", "Python", "MariaDB"],
    live: "https://wrg-site-demo.vercel.app",
    repo: "https://github.com/Jhm323/wrg-site-demo",
    image: "assets/thumbs/wrg-site-demo.jpg",
    status: "A redesign concept, not the series' live site.",
  },
];

export const FEATURED = ["reallife", "coderef-ai", "real-estate"];
export const MORE_WORK = ["ally-spend-alerts", "wrg-site-demo"];
