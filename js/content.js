import { assetUrl } from "./assets.js";
import { PROJECTS, FEATURED, MORE_WORK } from "./projects.js";

// Section copy only; where each section lives is decided by the landscape (landscapes.js).
const byId = new Map(PROJECTS.map((p) => [p.id, p]));

function projectEntry(project) {
  return {
    title: project.title,
    text: project.blurb,
    meta: project.tech.slice(0, 4).join(" · "),
    action: `open:${project.id}`,
  };
}

function workSection(id, title, ids) {
  return {
    id,
    label: "Work",
    blocks: [
      { type: "title", text: title },
      {
        type: "entries",
        items: ids
          .filter((i) => byId.has(i))
          .map((i) => projectEntry(byId.get(i))),
      },
    ],
  };
}

const PROFILE = {
  id: "profile",
  label: "Profile",
  blocks: [
    { type: "title", text: "Wired for patterns" },
    {
      type: "text",
      text: "I'm a full-stack engineer and a percussionist at heart, driven by rhythm and pattern recognition. I see it in code, in systems, in people and in nature.",
    },
    {
      type: "text",
      text: "Before WRG, I spent six years building data tools and dashboards for legal teams, ran a 33-acre farm, and coordinated logistics across 320+ nonprofit agencies, living in the gap between messy real-world data and the systems meant to handle it.",
    },
    { type: "meta", text: "Charlotte, NC · English & Español" },
    { type: "links", links: [["Read the full profile", "open:profile"]] },
  ],
};

const CURRENT = {
  id: "current",
  label: "Current",
  blocks: [
    { type: "title", text: "What I'm building" },
    {
      type: "entries",
      items: [
        {
          title: "World Racing Group",
          text: "Company dashboard, data pipelines and the NE points engine.",
        },
        {
          title: "Spiritual nonprofit platform",
          text: "Hardening a global WordPress platform with custom code.",
        },
        {
          title: "Messages from the Magi",
          text: "53-card numerology oracle with an AI reading layer.",
        },
        {
          title: "Real Estate + Financial Planning",
          text: "Every alert in one place, checked against what you can afford.",
          action: "open:real-estate",
        },
      ],
    },
  ],
};

const TECH_STACK = {
  id: "tech-stack",
  label: "Tech Stack",
  blocks: [
    { type: "title", text: "Tools & tech" },
    {
      type: "entries",
      items: [
        {
          title: "Languages",
          text: "TypeScript · JavaScript · Python · PHP · SQL",
        },
        {
          title: "Frontend",
          text: "React · Next.js · TanStack Query · Tailwind",
        },
        {
          title: "Backend",
          text: "Node · Express · REST · GraphQL · JWT · Meteor",
        },
        { title: "Data", text: "PostgreSQL · MongoDB · MariaDB · Supabase" },
        {
          title: "Cloud",
          text: "AWS Lambda · DynamoDB · SNS/SQS · Vercel · CI/CD",
        },
        { title: "AI", text: "Claude API · OpenAI · RAG · Groq · Llama 3.3" },
      ],
    },
  ],
};

export const CONTACT_LINKS = [
  ["Email", "mailto:james.holden.moore@gmail.com"],
  [
    "Resume",
    "https://drive.google.com/file/d/1F1sTa-pVEGQhBesWYsBdfo6o3c1uy0dy/view?usp=sharing",
  ],
  ["LinkedIn", "https://www.linkedin.com/in/jholdenm"],
  ["GitHub", "https://github.com/jhm323"],
];

const GREETINGS = {
  id: "greetings",
  label: "Greetings",
  blocks: [
    { type: "title", text: "Let's build something" },
    {
      type: "text",
      text: "Open to full-stack roles, freelance builds and collaborations where execution matters.",
    },
    { type: "meta", text: "james.holden.moore@gmail.com" },
    { type: "links", links: CONTACT_LINKS },
  ],
};

export function buildSections() {
  return [
    GREETINGS,
    PROFILE,
    TECH_STACK,
    CURRENT,
    workSection("work", "Projects part 1", FEATURED),
    workSection("work-more", "Projects part 2", MORE_WORK),
  ];
}

// Long-form content shown in the drawer.
const PROFILE_DETAIL = {
  id: "profile",
  kind: "profile",
  eyebrow: "Profile",
  title: "James Holden Moore",
  paragraphs: [
    "I've spent 5+ years designing, building and managing data-based tools. I specialize in full-stack engineering, AI-assisted tooling, and the internal systems that quietly make everything else work better: TypeScript, React, Node.js, PostgreSQL, MongoDB and AWS, end to end.",
    "I'm a percussionist at heart, driven by rhythm and wired for pattern recognition. I see it in code, in systems, in people, in nature, and in communication.",
    "Along the way I managed a 33-acre farm, coordinated logistics across 320+ nonprofit agencies, and spent six years at Dispute Resolution Data in the gap between messy real-world data and the systems supposed to handle it.",
    "I do my best work in collaboration, with teams who want someone who can hold the whole system in their head, not just close tickets.",
  ],
  focus: [
    "AI-integrated experiences people enjoy using",
    "Beautiful UX/UI and widgets that bring a smile",
    "Clean architecture, strong bias toward shipping",
    "Automating the grunt work",
  ],
};

export function buildDetails() {
  const details = new Map([[PROFILE_DETAIL.id, PROFILE_DETAIL]]);
  PROJECTS.forEach((project) => {
    details.set(project.id, {
      id: project.id,
      kind: "project",
      eyebrow: "Project",
      title: project.title,
      image: project.image ? assetUrl(project.image) : null,
      project,
    });
  });
  return details;
}
