import type { PersonaRole, ScriptQuestion } from "@/types/research";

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

  const items: Array<{ category: string; text: string }> = [
    {
      category: "CONTEXT",
      text: `Can you tell me a bit about your most recent ${search}?`,
    },
    {
      category: "MOTIVATION",
      text: `What prompted you to start looking for ${isCar ? "a car" : subject} at that time?`,
    },
    {
      category: "PROCESS",
      text: "Walk me through the steps you took from the moment you decided to buy until you actually made the purchase.",
    },
    {
      category: "INFORMATION SOURCES",
      text: `How did you decide where to look for ${isCar ? "cars" : subject}, and which sources did you use?`,
    },
    {
      category: "DECISION DRIVERS",
      text: `What factors were most important to you as you compared different ${isCar ? "cars or vendors" : "options or providers"}?`,
    },
    {
      category: "DECISION POINTS",
      text: "Can you describe any moments during the process when you hesitated or reconsidered your options?",
    },
    {
      category: "POSITIVE EXPERIENCE",
      text: "Tell me about a time during your search or purchase when something worked better than you expected.",
    },
    {
      category: "INFLUENCERS",
      text: "Did you involve anyone else in your decision-making? How did their input influence your choices?",
    },
    {
      category: "COMPARISON",
      text: isCar
        ? "What did you notice about the differences between buying from dealerships, online platforms, or private sellers?"
        : `What differences did you notice between the main options you considered for ${subject}?`,
    },
    {
      category: "TRANSACTION PROCESS",
      text: isCar
        ? "How did you handle paperwork, financing, or registration, and what stood out to you about those steps?"
        : "How did you handle the purchase or signup process, and what stood out to you about those steps?",
    },
    {
      category: "REFLECTION",
      text: `Thinking back, is there anything you wish had been different about your ${journey} experience?`,
    },
    {
      category: "META",
      text: `Is there anything else about your ${journey} journey that stands out to you or that you think I haven't asked about?`,
    },
  ];

  return items.map((item, i) => ({
    id: `q-${i}`,
    category: item.category,
    text: item.text,
  }));
}

export const SCRIPT_CATEGORIES = [
  "CONTEXT",
  "MOTIVATION",
  "PROCESS",
  "INFORMATION SOURCES",
  "DECISION DRIVERS",
  "DECISION POINTS",
  "POSITIVE EXPERIENCE",
  "INFLUENCERS",
  "COMPARISON",
  "TRANSACTION PROCESS",
  "REFLECTION",
  "META",
] as const;

export function formatTime(date = new Date()): string {
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}
