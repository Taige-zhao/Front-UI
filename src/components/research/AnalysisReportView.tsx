"use client";

import type { ResearchReport } from "@/lib/research-report";
import { cn } from "@/lib/utils";

export function AnalysisReportView({ report }: { report: ResearchReport }) {
  return (
    <article className="w-full">
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Participants" value={report.participantCount.toLocaleString()} />
        <Stat label="Questions" value={String(report.questionCount)} />
        <Stat label="Themes" value={String(report.themeCount)} />
        <Stat label="Closed-ended" value={String(report.closedQuestions.length)} />
      </div>

      <Section kicker="01" title="Executive summary">
        <ol className="space-y-4">
          {report.findings.map((finding, i) => (
            <li key={finding.title} className="text-[15px] leading-relaxed text-[#333]">
              <p>
                <span className="font-semibold">
                  {i + 1}. {finding.title}.
                </span>{" "}
                {finding.body}
              </p>
              <p className="mt-1 text-[14px] text-black/55">
                Implication: {finding.implication}
              </p>
              {finding.quote ? (
                <blockquote className="mt-2 border-l-2 border-[#e8b84a] pl-3 text-[14px] italic text-black/70">
                  “{finding.quote}”
                </blockquote>
              ) : null}
            </li>
          ))}
        </ol>
        <Table
          headers={["Biggest problem", "What it looks like", "Evidence", "Implication"]}
          rows={report.scoreTable.map((row) => [
            row.problem,
            row.looksLike,
            row.evidence,
            row.implication,
          ])}
        />
        <h3 className="mt-6 mb-2 text-[16px] font-semibold">
          What still makes the research useful
        </h3>
        <ul className="list-disc space-y-2 pl-5 text-[15px] text-[#333]">
          {report.adaptations.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p className="mt-5 rounded-xl bg-[#fff8e8] px-4 py-3 text-[15px] leading-relaxed">
          <span className="font-semibold">Bottom line. </span>
          {report.bottomLine}
        </p>
      </Section>

      <Section kicker="02" title="Problems and practical adaptations">
        <Table
          headers={["Problem", "How it shows up", "Adaptation", "Risk if ignored"]}
          rows={report.problemsTable.map((row) => [
            row.problem,
            row.manifestation,
            row.adaptation,
            row.risk,
          ])}
        />
      </Section>

      <Section kicker="03" title="Study participants">
        <p className="mb-3 text-[15px] text-[#333]">{report.sampleNote}</p>
        <Table
          headers={["Role", "n", "Share", "Lens"]}
          rows={report.participants.map((row) => [
            row.role,
            row.count.toLocaleString(),
            `${Math.round(row.share * 100)}%`,
            row.lens,
          ])}
        />
      </Section>

      <Section kicker="04" title="Themes from open-ended answers">
        <div className="grid gap-3 lg:grid-cols-2">
          {report.themes.map((theme) => (
            <div
              key={theme.name}
              className="rounded-2xl border border-black/8 bg-white px-4 py-4"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-[15px] font-semibold">{theme.name}</h3>
                <span className="shrink-0 text-[12px] text-[#b8860b]">
                  {Math.round(theme.share * 100)}%
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/5">
                <div
                  className="h-full bg-[#e8b84a]"
                  style={{ width: `${Math.min(100, Math.round(theme.share * 100))}%` }}
                />
              </div>
              <p className="mt-3 text-[14px] leading-relaxed text-[#333]">
                {theme.summary}
              </p>
              {theme.quotes.map((quote) => (
                <blockquote
                  key={quote.text}
                  className="mt-2 border-l-2 border-[#e8b84a] pl-3 text-[13px] text-black/70"
                >
                  “{quote.text}”
                  <span className="mt-1 block text-[11px] text-black/40 uppercase">
                    {quote.role}
                  </span>
                </blockquote>
              ))}
            </div>
          ))}
        </div>
      </Section>

      {report.closedQuestions.length > 0 ? (
        <Section kicker="05" title="Closed-ended results">
          <div className="grid gap-3 lg:grid-cols-2">
            {report.closedQuestions.map((q) => (
              <div
                key={q.id}
                className="rounded-2xl border border-black/8 bg-white px-4 py-4"
              >
                <p className="text-[11px] font-semibold tracking-[0.08em] text-black/40 uppercase">
                  {q.category} · {q.type === "single" ? "Single" : "Multiple"}
                </p>
                <h3 className="mt-1 text-[14px] font-semibold">{q.prompt}</h3>
                <ul className="mt-3 space-y-2">
                  {q.bars.map((bar) => {
                    const pct = Math.min(100, Math.round(bar.share * 100));
                    return (
                      <li key={bar.label}>
                        <div className="mb-0.5 flex justify-between text-[12px]">
                          <span>{bar.label}</span>
                          <span className="text-black/45">{pct}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-sm bg-black/5">
                          <div
                            className="h-full bg-[#c4a35a]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      <Section kicker="06" title="What actually changes minds">
        <ul className="list-disc space-y-2 pl-5 text-[15px] text-[#333]">
          {report.whatChangesMinds.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>

      <Section kicker="07" title="Implications and opportunity">
        <Table
          headers={["Opportunity", "Unmet need", "Score", "Why it matters"]}
          rows={report.opportunityTable.map((row) => [
            row.area,
            row.need,
            row.score,
            row.why,
          ])}
        />
      </Section>

      <Section kicker="08" title="Methodology and study notes">
        <ul className="list-disc space-y-2 pl-5 text-[14px] text-[#333]">
          {report.methodology.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>
    </article>
  );
}

function Section({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-10">
      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#b8860b] uppercase">
        {kicker}
      </p>
      <h2 className="mt-1 mb-4 text-[22px] font-semibold tracking-tight">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-black/8 bg-white px-3 py-3">
      <p className="text-[11px] text-black/40 uppercase">{label}</p>
      <p className="mt-1 text-[22px] font-semibold">{value}</p>
    </div>
  );
}

function Table({
  headers,
  rows,
}: {
  headers: string[];
  rows: string[][];
}) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-black/8">
      <table className="w-full min-w-[640px] text-left text-[13px]">
        <thead className="bg-[#f7f7f5] text-[11px] tracking-[0.06em] text-black/50 uppercase">
          <tr>
            {headers.map((h) => (
              <th key={h} className="px-3 py-2 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-black/8 align-top">
              {row.map((cell, j) => (
                <td
                  key={j}
                  className={cn(
                    "px-3 py-3 text-black/70",
                    j === 0 && "font-medium text-[#1a1a1a]",
                  )}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
