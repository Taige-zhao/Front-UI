import type {
  PersonaRole,
  SampleTierId,
  ScriptQuestion,
} from "@/types/research";

export const RESEARCH_STEPS = [
  { id: "context", label: "Context" },
  { id: "personas", label: "Personas" },
  { id: "script", label: "Script" },
  { id: "interviews", label: "Interviews" },
  { id: "report", label: "Report" },
] as const;

/** Scripted clarifying questions (assistant turns after each user reply). */
export const CONTEXT_QUESTIONS = [
  "What is the business service you're selling (what exactly do you do/provide)?",
  "What are you trying to learn from potential customers—whether they'd buy from you at all, what would make them choose you over others, or something else?",
  "Who do you want to talk to for this research—people currently shopping, people who bought recently, or both?",
  "Do you have any demographic preferences for who we talk to (age range, gender, location), or no preference?",
] as const;

export function buildResearchGoal(answers: string[]): string {
  const service = answers[1] || "your business service";
  const learn = answers[2] || "buying intent and decision drivers";
  const who = answers[3] || "relevant customers";
  const demo = answers[4] || "no specific demographic constraints";

  return `You want to understand ${learn.toLowerCase()} for ${service}, by talking to ${who.toLowerCase()}, with ${demo.toLowerCase()}. This is to understand whether they'd buy from you and what would influence their decision versus other options. Does this capture what you're looking for?`;
}

export function buildPersonas(answers: string[]): PersonaRole[] {
  const topic = (answers[1] || "product").toLowerCase();
  const isCar = /car|auto|vehicle|dealer/.test(topic);

  if (isCar) {
    return [
      {
        id: "first-time",
        title: "FIRST-TIME BUYER",
        description:
          "Someone shopping for their first car, offering insights into initial motivations, anxieties, and decision criteria.",
        selected: true,
        count: 3,
      },
      {
        id: "recent",
        title: "RECENT BUYER",
        description:
          "A person who purchased a car in the past 6–12 months, providing retrospective feedback on the buying journey and dealer choice.",
        selected: true,
        count: 3,
      },
      {
        id: "family",
        title: "FAMILY CAR SHOPPER",
        description:
          "Someone looking for a car for family use, focused on safety, space, value, and long-term ownership costs.",
        selected: true,
        count: 1,
      },
      {
        id: "enthusiast",
        title: "CAR ENTHUSIAST",
        description:
          "A knowledgeable buyer focused on features, brands, and performance, with higher expectations of specialization.",
        selected: false,
        count: 0,
      },
      {
        id: "urban",
        title: "URBAN COMMUTER",
        description:
          "City-based shoppers prioritizing efficiency, parking, and daily commute practicality.",
        selected: false,
        count: 0,
      },
      {
        id: "remote",
        title: "REMOTE WORKER",
        description:
          "Buyers whose criteria shifted due to home-based work, valuing different usage patterns than traditional commuters.",
        selected: false,
        count: 0,
      },
      {
        id: "eco",
        title: "ECO-CONSCIOUS SHOPPER",
        description:
          "Shoppers focused on sustainability, emissions, and fuel or energy efficiency.",
        selected: false,
        count: 0,
      },
    ];
  }

  return [
    {
      id: "active-shopper",
      title: "ACTIVE SHOPPER",
      description: `Someone actively evaluating options related to ${topic}, focused on purchase intent and comparison criteria.`,
      selected: true,
      count: 3,
    },
    {
      id: "recent-customer",
      title: "RECENT CUSTOMER",
      description:
        "A person who bought recently and can reflect on what drove their choice and satisfaction.",
      selected: true,
      count: 3,
    },
    {
      id: "skeptical",
      title: "SKEPTICAL EVALUATOR",
      description:
        "Someone interested but hesitant, useful for uncovering objections and trust barriers.",
      selected: true,
      count: 2,
    },
    {
      id: "champion",
      title: "CATEGORY CHAMPION",
      description:
        "An experienced buyer who understands the category deeply and can articulate trade-offs.",
      selected: false,
      count: 0,
    },
  ];
}

/** Interview script intents + questions, tailored from context answers. */
export function buildInterviewScript(answers: string[]): ScriptQuestion[] {
  const topic = answers[1] || "your product or service";
  const topicLower = topic.toLowerCase();
  const isCar = /car|auto|vehicle|dealer/.test(topicLower);
  const subject = isCar ? "car" : topic;
  const journey = isCar ? "car buying" : `buying ${topic}`;
  const search = isCar
    ? "car search or purchase"
    : `search or purchase related to ${topic}`;

  const items: Array<{
    category: string;
    text: string;
    choiceType?: "single" | "multiple";
    options?: string[];
  }> = [
    {
      category: "CONTEXT",
      text: `Can you tell me a bit about your most recent ${search}?`,
    },
    {
      category: "CONTEXT",
      text: `What was the main reason you started looking for ${isCar ? "a car" : subject}?`,
      choiceType: "single",
      options: [
        "A change in my situation or needs",
        "The previous option stopped working",
        "A recommendation from someone I trust",
        "I saw something that sparked interest",
        "Price, timing, or an offer",
      ],
    },
    {
      category: "JOURNEY",
      text: "Walk me through the steps you took from the moment you decided to buy until you actually made the purchase.",
    },
    {
      category: "INFLUENCE",
      text: `Which sources did you use while looking for ${isCar ? "cars" : subject}? Select all that apply.`,
      choiceType: "multiple",
      options: [
        "Search engines",
        "Review sites or forums",
        "Friends, family, or colleagues",
        "Social media",
        "Brand or sales websites",
        "In-person visits or calls",
      ],
    },
    {
      category: "DECISION",
      text: `Which factors mattered most as you compared ${isCar ? "cars or vendors" : "options or providers"}? Select all that apply.`,
      choiceType: "multiple",
      options: [
        "Price and total cost",
        "Trust and credibility",
        "Quality or features",
        "Speed and convenience",
        "Support after purchase",
        "Recommendation or social proof",
      ],
    },
    {
      category: "DECISION",
      text: "When you hesitated, what was the biggest reason?",
      choiceType: "single",
      options: [
        "Unclear next steps or process",
        "I did not fully trust the information",
        "Price felt hard to justify",
        "I wanted another option to compare",
        "I needed someone else's input",
      ],
    },
    {
      category: "REFLECTION",
      text: "Tell me about a time during your search or purchase when something worked better than you expected.",
    },
    {
      category: "INFLUENCE",
      text: "Who had the most influence on your decision?",
      choiceType: "single",
      options: [
        "I decided on my own",
        "A partner or family member",
        "A colleague or peer",
        "A salesperson or advisor",
        "Online reviews or creators",
      ],
    },
    {
      category: "DECISION",
      text: isCar
        ? "Where did you compare options most seriously?"
        : `Where did you compare the main options for ${subject}?`,
      choiceType: "multiple",
      options: isCar
        ? ["Dealerships", "Online marketplaces", "Private sellers", "Brand sites"]
        : ["Incumbent / current provider", "A cheaper alternative", "A premium alternative", "Doing nothing"],
    },
    {
      category: "JOURNEY",
      text: isCar
        ? "How did paperwork, financing, or registration feel?"
        : "How did the purchase or signup process feel?",
      choiceType: "single",
      options: [
        "Straightforward and clear",
        "Fine, but slower than expected",
        "Confusing or poorly explained",
        "Stressful enough that I almost stopped",
      ],
    },
    {
      category: "REFLECTION",
      text: `Thinking back, is there anything you wish had been different about your ${journey} experience?`,
    },
    {
      category: "REFLECTION",
      text: `Is there anything else about your ${journey} journey that stands out, or that you think I haven't asked about?`,
    },
  ];

  return items.map((item, i) => ({
    id: `q-${i}`,
    category: item.category,
    text: item.text,
    choiceType: item.choiceType ?? null,
    options: item.options ?? [],
  }));
}

export const SCRIPT_CATEGORIES = [
  "CONTEXT",
  "JOURNEY",
  "INFLUENCE",
  "DECISION",
  "REFLECTION",
] as const;

export function formatTime(date = new Date()): string {
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export const SAMPLE_TIERS: Array<{
  id: SampleTierId;
  label: string;
  description: string;
  min: number;
  max: number;
  defaultSize: number;
}> = [
  {
    id: "small",
    label: "Small",
    description: "Core buyer types only — a focused first pass.",
    min: 6,
    max: 50,
    defaultSize: 20,
  },
  {
    id: "medium",
    label: "Medium",
    description: "Core plus adjacent segments for comparison.",
    min: 51,
    max: 500,
    defaultSize: 150,
  },
  {
    id: "large",
    label: "Large",
    description: "Broad mix across all suggested roles.",
    min: 501,
    max: 5000,
    defaultSize: 1000,
  },
];

const GENERIC_TIER_WEIGHTS: Record<SampleTierId, Record<string, number>> = {
  small: { "active-shopper": 3, "recent-customer": 2, skeptical: 2 },
  medium: {
    "active-shopper": 3,
    "recent-customer": 2,
    skeptical: 2,
    champion: 2,
  },
  large: {
    "active-shopper": 3,
    "recent-customer": 3,
    skeptical: 2,
    champion: 2,
  },
};

const CAR_TIER_WEIGHTS: Record<SampleTierId, Record<string, number>> = {
  small: { "first-time": 3, recent: 3, family: 2 },
  medium: {
    "first-time": 3,
    recent: 3,
    family: 2,
    enthusiast: 2,
    urban: 2,
  },
  large: {
    "first-time": 3,
    recent: 3,
    family: 2,
    enthusiast: 2,
    urban: 2,
    remote: 1,
    eco: 1,
  },
};

export function getSampleTier(id: SampleTierId) {
  return SAMPLE_TIERS.find((t) => t.id === id) ?? SAMPLE_TIERS[0];
}

export function clampSampleSize(tier: SampleTierId, size: number) {
  const spec = getSampleTier(tier);
  if (!Number.isFinite(size)) return spec.defaultSize;
  return Math.min(spec.max, Math.max(spec.min, Math.round(size)));
}

function weightsForTier(personas: PersonaRole[], tier: SampleTierId) {
  const ids = new Set(personas.map((p) => p.id));
  const table = ids.has("first-time") ? CAR_TIER_WEIGHTS : GENERIC_TIER_WEIGHTS;
  return Object.entries(table[tier])
    .filter(([id]) => ids.has(id))
    .map(([id, weight]) => ({ id, weight }));
}

/** Largest-remainder allocation so integer counts always sum to `total`. */
export function applySamplePlan(
  personas: PersonaRole[],
  tier: SampleTierId,
  size: number,
): PersonaRole[] {
  const total = clampSampleSize(tier, size);
  const weights = weightsForTier(personas, tier);
  if (weights.length === 0) {
    return personas.map((p) => ({ ...p, selected: false, count: 0 }));
  }

  const weightSum = weights.reduce((sum, w) => sum + w.weight, 0);
  const shares = weights.map((w) => {
    const exact = (w.weight / weightSum) * total;
    const count = Math.floor(exact);
    return { id: w.id, count, remainder: exact - count };
  });

  let leftover = total - shares.reduce((sum, s) => sum + s.count, 0);
  const ranked = [...shares].sort((a, b) => b.remainder - a.remainder);
  for (let i = 0; leftover > 0; i += 1, leftover -= 1) {
    ranked[i % ranked.length].count += 1;
  }

  const counts = new Map(shares.map((s) => [s.id, s.count]));
  return personas.map((p) => {
    const count = counts.get(p.id) ?? 0;
    return { ...p, count, selected: count > 0 };
  });
}
