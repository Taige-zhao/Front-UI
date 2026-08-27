import type {
  PersonaRole,
  SampleTierId,
  ScriptQuestion,
} from "@/types/research";
import { getSampleTier } from "@/lib/research-flow";

export type EvidenceLevel = "Strong" | "Moderate" | "Emerging";

export type ReportFinding = {
  title: string;
  body: string;
  implication: string;
  quote?: string;
};

export type ScoreRow = {
  problem: string;
  looksLike: string;
  evidence: EvidenceLevel;
  implication: string;
};

export type ProblemRow = {
  problem: string;
  manifestation: string;
  adaptation: string;
  risk: string;
};

export type ThemeBlock = {
  name: string;
  share: number;
  summary: string;
  quotes: { text: string; role: string }[];
};

export type ClosedQuestionResult = {
  id: string;
  category: string;
  prompt: string;
  type: "single" | "multiple";
  bars: { label: string; count: number; share: number }[];
};

export type RoleSlice = {
  role: string;
  count: number;
  share: number;
  lens: string;
};

export type OpportunityRow = {
  area: string;
  need: string;
  score: string;
  why: string;
};

export type ResearchReport = {
  participantCount: number;
  questionCount: number;
  themeCount: number;
  findings: ReportFinding[];
  scoreTable: ScoreRow[];
  adaptations: string[];
  bottomLine: string;
  problemsTable: ProblemRow[];
  participants: RoleSlice[];
  sampleNote: string;
  themes: ThemeBlock[];
  closedQuestions: ClosedQuestionResult[];
  whatChangesMinds: string[];
  opportunityTable: OpportunityRow[];
  methodology: string[];
};

const THEMES = [
  {
    name: "Biased or filtered access",
    looksLike: "Samples skew toward easy, already-warm voices",
    implication: "Negotiate who can be reached before fieldwork starts",
    adaptation: "Supplement with lost deals, reviews, and support language",
    risk: "False confidence and weak strategic decisions",
  },
  {
    name: "Decision fog / unclear job",
    looksLike: "People gather texture but cannot name what must change",
    implication: "Name the decision, audience slice, and success threshold first",
    adaptation: "Scope around a choice, then collect only evidence that moves it",
    risk: "Interesting themes with no direction",
  },
  {
    name: "Trust and reassurance theater",
    looksLike: "People want proof, not a polished story",
    implication: "Put raw language and concrete proof in the readout",
    adaptation: "Use transcripts, comparisons, and concrete next-step proof",
    risk: "Research becomes alignment theater instead of truth-seeking",
  },
  {
    name: "Process and timing friction",
    looksLike: "Signup, paperwork, or next steps stall the decision",
    implication: "Treat process clarity as a conversion problem, not a footnote",
    adaptation: "Map the journey and cut steps that create hesitation",
    risk: "Late, thinner signal after people have already stalled",
  },
  {
    name: "Social and comparison pressure",
    looksLike: "Choices are made with others or against a consideration set",
    implication: "Design for the real decision unit, not a lone buyer",
    adaptation: "Equip the influencer and the comparison moment",
    risk: "Messaging talks to the wrong person at the wrong time",
  },
  {
    name: "Value and price justification",
    looksLike: "People stall until cost feels explainable",
    implication: "Make value concrete before asking for commitment",
    adaptation: "Pair price with proof of outcome and reduced hassle",
    risk: "Price objections hide a clarity or trust gap",
  },
] as const;

const OPEN_QUOTES: Record<string, string[]> = {
  "Biased or filtered access": [
    "Most of the people I was pointed to already liked the brand. It felt like a loyalty tour, not a real sample.",
    "I only heard the success story back. Nobody who walked away was in the mix.",
    "The easy conversations were the friendly ones. The skeptical ones never showed up.",
  ],
  "Decision fog / unclear job": [
    "I had plenty of comments, but nothing that told me: change this, kill that, lean into this.",
    "I started collecting texture, not direction. The brief never named what had to change.",
    "I still cannot tell you what decision this was supposed to unlock.",
  ],
  "Trust and reassurance theater": [
    "They said they wanted discovery, but it sounded like they wanted reassurance.",
    "The summary was too smooth. The raw comments were where the truth was.",
    "One honest conversation killed a bad assumption faster than any deck.",
  ],
  "Process and timing friction": [
    "The process was the product. I just wanted to know what happens next.",
    "I almost stopped because nobody could explain how long it would take.",
    "It was fine until paperwork and waiting made the whole thing feel risky.",
  ],
  "Social and comparison pressure": [
    "I was not deciding alone. I needed something I could take to someone else.",
    "I kept another option open until I could compare apples to apples.",
    "Reviews mattered more than the sales conversation, because I could reuse them.",
  ],
  "Value and price justification": [
    "Price was the pause, but the real issue was I could not explain the value.",
    "I could not tell if I was paying for the outcome or for a smoother process.",
    "I needed a reason that would still make sense a week later.",
  ],
};

function hashString(input: string) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), t | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng: () => number, list: string[]) {
  return list[Math.floor(rng() * list.length)] ?? list[0] ?? "";
}

function evidenceFor(share: number): EvidenceLevel {
  if (share >= 0.34) return "Strong";
  if (share >= 0.2) return "Moderate";
  return "Emerging";
}

function optionWeight(option: string, index: number, role: string) {
  const text = `${role} ${option}`.toLowerCase();
  let w = 1.1 - index * 0.08;
  if (/skeptic|hesitant|lost|recent/.test(role.toLowerCase())) {
    if (/trust|unclear|confusing|reviews|compare/.test(text)) w += 0.45;
  }
  if (/first|active|shopper/.test(role.toLowerCase())) {
    if (/search|recommend|price|partner/.test(text)) w += 0.35;
  }
  if (/champion|enthusiast/.test(role.toLowerCase())) {
    if (/quality|feature|premium|brand/.test(text)) w += 0.4;
  }
  return Math.max(0.15, w);
}

function roleThemeBias(role: string, theme: string) {
  const r = role.toLowerCase();
  if (theme.includes("Biased") && /recent|champion/.test(r)) return 1.25;
  if (theme.includes("fog") && /first|active|family/.test(r)) return 1.2;
  if (theme.includes("Trust") && /skeptic|hesitant|lost/.test(r)) return 1.35;
  if (theme.includes("Process") && /family|urban|remote/.test(r)) return 1.2;
  if (theme.includes("Social") && /family|first/.test(r)) return 1.3;
  if (theme.includes("Value") && /budget|eco|skeptic/.test(r)) return 1.25;
  return 1;
}

function allocate(total: number, weights: number[]) {
  const sum = weights.reduce((a, b) => a + b, 0) || 1;
  const exact = weights.map((w) => (w / sum) * total);
  const counts = exact.map((value) => Math.floor(value));
  let leftover = total - counts.reduce((a, b) => a + b, 0);
  const order = exact
    .map((value, i) => ({ i, r: value - Math.floor(value) }))
    .sort((a, b) => b.r - a.r);
  for (let k = 0; leftover > 0; k += 1, leftover -= 1) {
    counts[order[k % order.length].i] += 1;
  }
  return counts;
}

export function questionKind(
  question: ScriptQuestion,
): "open" | "single" | "multiple" {
  if (question.choiceType && question.options.length > 0) return question.choiceType;
  return "open";
}

export type DashboardQuestion = {
  id: string;
  category: string;
  prompt: string;
  type: "open" | "single" | "multiple";
  answered: number;
  bars: { label: string; count: number; share: number }[];
  quotes: { text: string; role: string }[];
};

export type SurveyDashboard = {
  participantCount: number;
  questionCount: number;
  singleCount: number;
  multipleCount: number;
  openCount: number;
  completionRate: number;
  participants: RoleSlice[];
  questions: DashboardQuestion[];
};

function sampleRoles(
  personas: PersonaRole[],
  sampleSize: number,
): { n: number; roleSet: PersonaRole[] } {
  const roles = personas.filter((p) => p.selected && p.count > 0);
  const n = roles.reduce((sum, p) => sum + p.count, 0) || sampleSize || 1;
  const roleSet = roles.length
    ? roles
    : [
        {
          id: "all",
          title: "Participant",
          description: "Simulated respondent in this sample plan",
          selected: true,
          count: n,
        },
      ];
  return { n, roleSet };
}

function simulateClosed(
  questions: ScriptQuestion[],
  roleSet: PersonaRole[],
  n: number,
  rng: () => number,
): ClosedQuestionResult[] {
  return questions
    .filter((q) => questionKind(q) !== "open")
    .map((q) => {
      const kind = questionKind(q) as "single" | "multiple";
      const counts = new Array(q.options.length).fill(0);
      for (const role of roleSet) {
        const weights = q.options.map((opt, i) =>
          optionWeight(opt, i, role.title),
        );
        if (kind === "single") {
          allocate(role.count, weights).forEach((c, i) => {
            counts[i] += c;
          });
        } else {
          const avg = 1.8 + rng() * 0.6;
          allocate(
            Math.max(role.count, Math.round(role.count * avg)),
            weights,
          ).forEach((c, i) => {
            counts[i] += c;
          });
        }
      }
      return {
        id: q.id,
        category: q.category,
        prompt: q.text,
        type: kind,
        bars: q.options.map((label, i) => ({
          label,
          count: counts[i],
          share: n ? counts[i] / n : 0,
        })),
      };
    });
}

export function buildSurveyDashboard(input: {
  goal: string;
  personas: PersonaRole[];
  questions: ScriptQuestion[];
  sampleSize: number;
  sampleTier: SampleTierId;
}): SurveyDashboard {
  const { n, roleSet } = sampleRoles(input.personas, input.sampleSize);
  const rng = mulberry32(
    hashString(
      `dash|${input.goal}|${input.sampleTier}|${n}|${input.questions.map((q) => q.id).join(",")}`,
    ),
  );
  const closed = simulateClosed(input.questions, roleSet, n, rng);
  const closedById = new Map(closed.map((q) => [q.id, q]));
  const questions: DashboardQuestion[] = input.questions.map((q) => {
    const type = questionKind(q);
    if (type !== "open") {
      const item = closedById.get(q.id)!;
      return {
        id: q.id,
        category: q.category,
        prompt: q.text,
        type,
        answered: n,
        bars: item.bars,
        quotes: [],
      };
    }
    const keywordWeights = THEMES.map(
      (theme) =>
        roleSet.reduce(
          (sum, p) => sum + p.count * roleThemeBias(p.title, theme.name),
          0,
        ) +
        rng() * n * 0.05,
    );
    const keywordCounts = allocate(n, keywordWeights);
    const bars = THEMES.map((theme, i) => ({
      label: theme.name,
      count: keywordCounts[i],
      share: n ? keywordCounts[i] / n : 0,
    })).sort((a, b) => b.count - a.count);
    const quotes = bars.slice(0, 3).map((bar) => ({
      text: pick(rng, OPEN_QUOTES[bar.label] ?? []),
      role: pick(
        rng,
        roleSet.map((p) => p.title),
      ),
    }));
    return {
      id: q.id,
      category: q.category,
      prompt: q.text,
      type: "open",
      answered: n,
      bars,
      quotes,
    };
  });
  const kinds = questions.map((q) => q.type);
  return {
    participantCount: n,
    questionCount: questions.length,
    singleCount: kinds.filter((k) => k === "single").length,
    multipleCount: kinds.filter((k) => k === "multiple").length,
    openCount: kinds.filter((k) => k === "open").length,
    completionRate: 0.96 + rng() * 0.03,
    participants: roleSet.map((p) => ({
      role: p.title,
      count: p.count,
      share: n ? p.count / n : 0,
      lens: p.description,
    })),
    questions,
  };
}

export function buildResearchReport(input: {
  goal: string;
  personas: PersonaRole[];
  questions: ScriptQuestion[];
  sampleSize: number;
  sampleTier: SampleTierId;
}): ResearchReport {
  const roles = input.personas.filter((p) => p.selected && p.count > 0);
  const n =
    roles.reduce((sum, p) => sum + p.count, 0) || input.sampleSize || 1;
  const seed = hashString(
    `${input.goal}|${input.sampleTier}|${n}|${input.questions.map((q) => q.id).join(",")}`,
  );
  const rng = mulberry32(seed);
  const goal = input.goal || "this buying decision";
  const topic = goal.replace(/\s+/g, " ").slice(0, 140);

  const fallbackRole = {
    id: "all",
    title: "Participant",
    description: "Simulated respondent in this sample plan",
    selected: true,
    count: n,
  };

  const roleSet = roles.length ? roles : [fallbackRole];

  const participants: RoleSlice[] = roleSet.map((p) => ({
    role: p.title,
    count: p.count,
    share: n ? p.count / n : 0,
    lens: p.description,
  }));

  const themeWeights = THEMES.map(
    (theme) =>
      roleSet.reduce(
        (sum, p) => sum + p.count * roleThemeBias(p.title, theme.name),
        0,
      ) +
      rng() * n * 0.04,
  );
  const themeCounts = allocate(n, themeWeights);
  const themes: ThemeBlock[] = THEMES.map((theme, i) => ({
    name: theme.name,
    share: n ? themeCounts[i] / n : 0,
    summary: `${theme.looksLike}. In this study, that showed up while people described ${topic.toLowerCase()}.`,
    quotes: [0, 1].map(() => ({
      text: pick(rng, OPEN_QUOTES[theme.name] ?? []),
      role: pick(
        rng,
        roleSet.map((p) => p.title),
      ),
    })),
  })).sort((a, b) => b.share - a.share);

  const closedQuestions: ClosedQuestionResult[] = input.questions
    .filter((q) => questionKind(q) !== "open")
    .map((q) => {
      const kind = questionKind(q) as "single" | "multiple";
      const counts = new Array(q.options.length).fill(0);
      for (const role of roleSet) {
        const weights = q.options.map((opt, i) =>
          optionWeight(opt, i, role.title),
        );
        if (kind === "single") {
          allocate(role.count, weights).forEach((c, i) => {
            counts[i] += c;
          });
        } else {
          const avg = 1.8 + rng() * 0.6;
          allocate(
            Math.max(role.count, Math.round(role.count * avg)),
            weights,
          ).forEach((c, i) => {
            counts[i] += c;
          });
        }
      }
      return {
        id: q.id,
        category: q.category,
        prompt: q.text,
        type: kind,
        bars: q.options.map((label, i) => ({
          label,
          count: counts[i],
          share: n ? counts[i] / n : 0,
        })),
      };
    });

  const rankedThemes = themes.slice(0, 4);
  const findings: ReportFinding[] = rankedThemes.map((theme, i) => {
    const closedHit = closedQuestions
      .flatMap((q) => q.bars.map((b) => ({ q, b })))
      .sort((a, b) => b.b.share - a.b.share)[i];
    const extra = closedHit
      ? ` Closed-ended items point the same way: “${closedHit.b.label}” led ${closedHit.q.category.toLowerCase()} (${Math.round(Math.min(closedHit.b.share, 1) * 100)}%).`
      : "";
    return {
      title: theme.name,
      body: `${theme.summary}${extra}`,
      implication:
        THEMES.find((t) => t.name === theme.name)?.implication ??
        "Treat this as a commercial risk to manage upfront.",
      quote: theme.quotes[0]?.text,
    };
  });

  const scoreTable: ScoreRow[] = rankedThemes.slice(0, 3).map((theme) => {
    const meta = THEMES.find((t) => t.name === theme.name)!;
    return {
      problem: theme.name,
      looksLike: meta.looksLike,
      evidence: evidenceFor(theme.share),
      implication: meta.implication,
    };
  });

  const problemsTable: ProblemRow[] = rankedThemes.slice(0, 3).map((theme) => {
    const meta = THEMES.find((t) => t.name === theme.name)!;
    return {
      problem: theme.name,
      manifestation: meta.looksLike,
      adaptation: meta.adaptation,
      risk: meta.risk,
    };
  });

  const opportunityTable: OpportunityRow[] = [
    {
      area: "Unfiltered recruitment",
      need: "Reach mixed voices, not only warm accounts",
      score: evidenceFor(themes[0]?.share ?? 0) === "Strong" ? "5/5" : "4/5",
      why: "Stops false confidence from curated access",
    },
    {
      area: "Decision-first scoping",
      need: "Name what must change before choosing methods",
      score: "5/5",
      why: "Turns texture into a choice the team can act on",
    },
    {
      area: "Hybrid evidence stack",
      need: "Combine interviews with reviews, support, and comparisons",
      score: "4/5",
      why: "Matches how people actually decided in this sample",
    },
    {
      area: "Evidence-preserving readouts",
      need: "Keep raw language next to the recommendation",
      score: "4/5",
      why: "Smooth summaries were easier to dismiss than verbatim proof",
    },
  ];

  const tier = getSampleTier(input.sampleTier);

  return {
    participantCount: n,
    questionCount: input.questions.length,
    themeCount: themes.filter((t) => t.share >= 0.12).length,
    findings,
    scoreTable,
    adaptations: [
      "Reframe claims when the sample is too friendly: directional, not strategic proof.",
      "Stack interviews with comparison, review, and process evidence instead of waiting for a perfect panel.",
      "Bring interim patterns in before creative or sales hardens around the wrong idea.",
      "Lead with raw language. Summaries alone were too smooth to change minds.",
    ],
    bottomLine: `This simulated sample of ${n.toLocaleString()} interviews suggests the work fails less on method choice than on who gets heard, whether a decision is named, and whether findings survive internal politics. The useful version of this study is a fast, decision-shaping system—not a standalone proof artifact.`,
    problemsTable,
    participants,
    sampleNote: `${tier.label} plan (${tier.min}–${tier.max}). Best read as a view into how these roles experience the decision, not as a census of the whole market.`,
    themes,
    closedQuestions,
    whatChangesMinds: [
      "Raw quotes beat polished synthesis when a team is already attached to a story.",
      "A small number of direct conversations still redirected assumptions faster than extra slides.",
      "Hybrid evidence (interviews + comparisons + process friction) was more credible than any single method.",
      "Matching claim strength to sample quality preserved trust when access was imperfect.",
    ],
    opportunityTable,
    methodology: [
      `Responses are simulated from the current interview script (${input.questions.length} items: open-ended, single-choice, and multiple-choice).`,
      `n = ${n.toLocaleString()} across ${roleSet.length} role${roleSet.length === 1 ? "" : "s"} in the ${tier.label.toLowerCase()} sample plan.`,
      "Closed-ended items are allocated with role-biased weights. Open-ended items are synthesized into recurring themes with illustrative verbatim-style quotes.",
      "Read findings as directional patterns for this study design, not as observed fieldwork or a claim about statistical prevalence.",
    ],
  };
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderResearchReportHtml(report: ResearchReport, goal: string) {
  const findings = report.findings
    .map(
      (finding, i) => `
      <li>
        <p><strong>${i + 1}. ${escapeHtml(finding.title)}.</strong> ${escapeHtml(finding.body)}</p>
        <p class="muted">Implication: ${escapeHtml(finding.implication)}</p>
        ${finding.quote ? `<blockquote>“${escapeHtml(finding.quote)}”</blockquote>` : ""}
      </li>`,
    )
    .join("");

  const scoreRows = report.scoreTable
    .map(
      (row) => `
      <tr>
        <td><strong>${escapeHtml(row.problem)}</strong></td>
        <td>${escapeHtml(row.looksLike)}</td>
        <td>${escapeHtml(row.evidence)}</td>
        <td>${escapeHtml(row.implication)}</td>
      </tr>`,
    )
    .join("");

  const problemRows = report.problemsTable
    .map(
      (row) => `
      <tr>
        <td><strong>${escapeHtml(row.problem)}</strong></td>
        <td>${escapeHtml(row.manifestation)}</td>
        <td>${escapeHtml(row.adaptation)}</td>
        <td>${escapeHtml(row.risk)}</td>
      </tr>`,
    )
    .join("");

  const participantRows = report.participants
    .map(
      (row) => `
      <tr>
        <td>${escapeHtml(row.role)}</td>
        <td>${row.count.toLocaleString()}</td>
        <td>${Math.round(row.share * 100)}%</td>
        <td>${escapeHtml(row.lens)}</td>
      </tr>`,
    )
    .join("");

  const themeBlocks = report.themes
    .map(
      (theme) => `
      <section class="card">
        <h3>${escapeHtml(theme.name)} <span class="muted">${Math.round(theme.share * 100)}%</span></h3>
        <p>${escapeHtml(theme.summary)}</p>
        ${theme.quotes
          .map(
            (quote) =>
              `<blockquote>“${escapeHtml(quote.text)}”<cite>${escapeHtml(quote.role)}</cite></blockquote>`,
          )
          .join("")}
      </section>`,
    )
    .join("");

  const closedBlocks = report.closedQuestions
    .map((q) => {
      const bars = q.bars
        .map((bar) => {
          const pct = Math.min(100, Math.round(bar.share * 100));
          return `<p>${escapeHtml(bar.label)} — ${bar.count.toLocaleString()} (${pct}%)</p>
            <div class="bar"><span style="width:${pct}%"></span></div>`;
        })
        .join("");
      return `<section class="card">
        <p class="kicker">${escapeHtml(q.category)} · ${q.type === "single" ? "Single choice" : "Multiple choice"}</p>
        <h3>${escapeHtml(q.prompt)}</h3>
        ${bars}
      </section>`;
    })
    .join("");

  const opportunityRows = report.opportunityTable
    .map(
      (row) => `
      <tr>
        <td><strong>${escapeHtml(row.area)}</strong></td>
        <td>${escapeHtml(row.need)}</td>
        <td>${escapeHtml(row.score)}</td>
        <td>${escapeHtml(row.why)}</td>
      </tr>`,
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Research report</title>
  <style>
    body { font-family: Georgia, "Times New Roman", serif; color: #1a1a1a; max-width: 860px; margin: 40px auto; padding: 0 24px 80px; line-height: 1.55; }
    h1 { font-size: 32px; margin: 8px 0 12px; }
    h2 { font-size: 22px; margin: 36px 0 12px; }
    h3 { font-size: 16px; margin: 0 0 8px; }
    .kicker { letter-spacing: .16em; font-size: 11px; color: #b8860b; text-transform: uppercase; font-weight: 700; font-family: Helvetica, Arial, sans-serif; }
    .muted { color: #666; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 24px 0 32px; }
    .stat { border: 1px solid #e8e8e4; border-radius: 12px; padding: 12px 14px; }
    .stat b { display: block; font-size: 26px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; font-family: Helvetica, Arial, sans-serif; }
    th, td { border-top: 1px solid #ecece8; padding: 10px 8px; vertical-align: top; text-align: left; }
    th { color: #777; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; }
    blockquote { border-left: 2px solid #e8b84a; margin: 8px 0; padding: 0 0 0 12px; color: #444; font-style: italic; }
    cite { display: block; font-style: normal; font-size: 11px; color: #888; letter-spacing: .08em; text-transform: uppercase; margin-top: 4px; }
    .card { border: 1px solid #ecece8; border-radius: 16px; padding: 16px; margin: 12px 0; }
    .bar { height: 6px; background: #f1f1ee; border-radius: 99px; margin: 0 0 10px; }
    .bar span { display: block; height: 6px; background: #c4a35a; border-radius: 99px; }
    .callout { background: #fff8e8; padding: 14px 16px; border-radius: 12px; }
    ul { padding-left: 18px; }
  </style>
</head>
<body>
  <p class="kicker">Research report</p>
  <h1>Simulated interview analysis</h1>
  <p class="muted">${escapeHtml(goal || "Simulated responses from the current interview script.")}</p>
  <div class="stats">
    <div class="stat"><span class="muted">Participants</span><b>${report.participantCount.toLocaleString()}</b></div>
    <div class="stat"><span class="muted">Questions</span><b>${report.questionCount}</b></div>
    <div class="stat"><span class="muted">Themes</span><b>${report.themeCount}</b></div>
    <div class="stat"><span class="muted">Closed-ended</span><b>${report.closedQuestions.length}</b></div>
  </div>
  <h2>1. Executive summary</h2>
  <ol>${findings}</ol>
  <table>
    <thead><tr><th>Biggest problem</th><th>What it looks like</th><th>Evidence</th><th>Implication</th></tr></thead>
    <tbody>${scoreRows}</tbody>
  </table>
  <h3>What still makes the research useful</h3>
  <ul>${report.adaptations.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
  <p class="callout"><strong>Bottom line.</strong> ${escapeHtml(report.bottomLine)}</p>
  <h2>2. Problems and practical adaptations</h2>
  <table>
    <thead><tr><th>Problem</th><th>How it shows up</th><th>Adaptation</th><th>Risk if ignored</th></tr></thead>
    <tbody>${problemRows}</tbody>
  </table>
  <h2>3. Study participants</h2>
  <p>${escapeHtml(report.sampleNote)}</p>
  <table>
    <thead><tr><th>Role</th><th>n</th><th>Share</th><th>Lens</th></tr></thead>
    <tbody>${participantRows}</tbody>
  </table>
  <h2>4. Themes from open-ended answers</h2>
  ${themeBlocks}
  ${closedBlocks ? `<h2>5. Closed-ended results</h2>${closedBlocks}` : ""}
  <h2>6. What actually changes minds</h2>
  <ul>${report.whatChangesMinds.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
  <h2>7. Implications and opportunity</h2>
  <table>
    <thead><tr><th>Opportunity</th><th>Unmet need</th><th>Score</th><th>Why it matters</th></tr></thead>
    <tbody>${opportunityRows}</tbody>
  </table>
  <h2>8. Methodology and study notes</h2>
  <ul>${report.methodology.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
</body>
</html>`;
}

export function renderSurveyDashboardHtml(dashboard: SurveyDashboard, goal: string) {
  const mix = dashboard.participants
    .map((row) => {
      const pct = Math.round(row.share * 100);
      return `<p><strong>${escapeHtml(row.role)}</strong> — ${row.count.toLocaleString()} (${pct}%)</p>
        <div class="bar"><span style="width:${pct}%"></span></div>`;
    })
    .join("");

  const categoryMap = new Map<string, number>();
  dashboard.questions.forEach((q) => {
    categoryMap.set(q.category, (categoryMap.get(q.category) ?? 0) + 1);
  });
  const categoryMix = [...categoryMap.entries()]
    .map(([label, count]) => {
      const pct = dashboard.questionCount
        ? Math.round((count / dashboard.questionCount) * 1000) / 10
        : 0;
      return `<p>${escapeHtml(label)} — ${pct}%</p><div class="bar"><span style="width:${pct}%"></span></div>`;
    })
    .join("");

  const questions = dashboard.questions
    .map((q, index) => {
      const typeLabel =
        q.type === "open"
          ? "Open-ended · theme mix"
          : q.type === "single"
            ? "Single choice · share"
            : "Multiple choice · share";
      const body = q.bars
        .map((bar) => {
          const pct = Math.min(100, Math.round(bar.share * 100));
          return `<p>${escapeHtml(bar.label)} — ${bar.count.toLocaleString()} (${pct}%)</p>
            <div class="bar"><span style="width:${pct}%"></span></div>`;
        })
        .join("");
      return `<section class="card">
        <p class="kicker">Q${index + 1} · ${typeLabel}</p>
        <h3>${escapeHtml(q.prompt)}</h3>
        <p class="muted">${q.answered.toLocaleString()} answers</p>
        ${body}
      </section>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Survey dashboard</title>
  <style>
    body { font-family: Helvetica, Arial, sans-serif; color: #1a1a1a; max-width: 860px; margin: 40px auto; padding: 0 24px 80px; line-height: 1.5; }
    h1 { font-size: 32px; margin: 8px 0 12px; }
    h2 { font-size: 20px; margin: 32px 0 12px; }
    h3 { font-size: 16px; margin: 0 0 8px; }
    .kicker { letter-spacing: .16em; font-size: 11px; color: #b8860b; text-transform: uppercase; font-weight: 700; }
    .muted { color: #666; }
    .stats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; margin: 24px 0 32px; }
    .stat { border: 1px solid #e8e8e4; border-radius: 12px; padding: 12px 14px; }
    .stat b { display: block; font-size: 24px; }
    .card { border: 1px solid #ecece8; border-radius: 16px; padding: 16px; margin: 12px 0; }
    .bar { height: 6px; background: #f1f1ee; border-radius: 99px; margin: 0 0 10px; }
    .bar span { display: block; height: 6px; background: #e8b84a; border-radius: 99px; }
    blockquote { border-left: 2px solid #e8b84a; margin: 8px 0; padding: 0 0 0 12px; color: #444; font-style: italic; }
    cite { display: block; font-style: normal; font-size: 11px; color: #888; letter-spacing: .08em; text-transform: uppercase; margin-top: 4px; }
  </style>
</head>
<body>
  <p class="kicker">Survey dashboard</p>
  <h1>Interview results</h1>
  <p class="muted">${escapeHtml(goal || "Simulated answers for each question in the current script.")}</p>
  <div class="stats">
    <div class="stat"><span class="muted">Questions</span><b>${dashboard.questionCount}</b></div>
    <div class="stat"><span class="muted">Collectors</span><b>${dashboard.participants.length}</b></div>
    <div class="stat"><span class="muted">Responses</span><b>${dashboard.participantCount.toLocaleString()}</b></div>
    <div class="stat"><span class="muted">Completion</span><b>${(dashboard.completionRate * 100).toFixed(2)}%</b></div>
    <div class="stat"><span class="muted">Single / Multi / Open</span><b>${dashboard.singleCount} / ${dashboard.multipleCount} / ${dashboard.openCount}</b></div>
  </div>
  <h2>Questions by category</h2>
  ${categoryMix}
  <h2>Survey summary</h2>
  <p>${escapeHtml(goal || "Simulated interview study from the current script and sample plan.")}</p>
  ${mix}
  <h2>Question results</h2>
  ${questions}
</body>
</html>`;
}

export function downloadHtmlFile(html: string, filename: string) {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function downloadResearchReportHtml(
  html: string,
  filename = "research-report.html",
) {
  downloadHtmlFile(html, filename);
}
