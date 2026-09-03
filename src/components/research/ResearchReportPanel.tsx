"use client";

import { useMemo, useState } from "react";
import { AnalysisReportView } from "@/components/research/AnalysisReportView";
import {
  ChartCard,
  HBarChart,
  PieChart,
} from "@/components/research/SurveyCharts";
import {
  buildResearchReport,
  buildSurveyDashboard,
  downloadHtmlFile,
  renderResearchReportHtml,
  renderSurveyDashboardHtml,
} from "@/lib/research-report";
import type { PersonaRole, SampleTierId, ScriptQuestion } from "@/types/research";
import { cn } from "@/lib/utils";

type Props = {
  goal: string;
  personas: PersonaRole[];
  questions: ScriptQuestion[];
  sampleSize: number;
  sampleTier: SampleTierId;
  onBack: () => void;
};

function compact(n: number) {
  if (n >= 1000) {
    const k = n / 1000;
    return `${k >= 10 ? k.toFixed(1) : k.toFixed(2).replace(/0+$/, "").replace(/\.$/, "")}K`;
  }
  return n.toLocaleString();
}

export function ResearchReportPanel({
  goal,
  personas,
  questions,
  sampleSize,
  sampleTier,
  onBack,
}: Props) {
  const [view, setView] = useState<"dashboard" | "report">("dashboard");
  const dashboard = useMemo(
    () =>
      buildSurveyDashboard({
        goal,
        personas,
        questions,
        sampleSize,
        sampleTier,
      }),
    [goal, personas, questions, sampleSize, sampleTier],
  );

  const categorySlices = useMemo(() => {
    const map = new Map<string, number>();
    dashboard.questions.forEach((q) => {
      map.set(q.category, (map.get(q.category) ?? 0) + 1);
    });
    const total = dashboard.questionCount || 1;
    return [...map.entries()].map(([label, count]) => ({
      label,
      count,
      share: count / total,
    }));
  }, [dashboard]);

  const typeSlices = [
    { label: "Single choice", count: dashboard.singleCount, share: 0 },
    { label: "Multiple choice", count: dashboard.multipleCount, share: 0 },
    { label: "Open-ended", count: dashboard.openCount, share: 0 },
  ]
    .filter((s) => s.count > 0)
    .map((s) => ({
      ...s,
      share: dashboard.questionCount ? s.count / dashboard.questionCount : 0,
    }));

  const partial = Math.max(
    0,
    Math.round(dashboard.participantCount * (1 - dashboard.completionRate)),
  );
  const avgMinutes = (
    4.2 +
    (dashboard.openCount / Math.max(dashboard.questionCount, 1)) * 3.1
  ).toFixed(2);

  const report = useMemo(
    () =>
      buildResearchReport({
        goal,
        personas,
        questions,
        sampleSize,
        sampleTier,
      }),
    [goal, personas, questions, sampleSize, sampleTier],
  );

  const downloadCurrent = () => {
    if (view === "dashboard") {
      downloadHtmlFile(
        renderSurveyDashboardHtml(dashboard, goal),
        "survey-dashboard.html",
      );
      return;
    }
    downloadHtmlFile(
      renderResearchReportHtml(report, goal),
      "research-report.html",
    );
  };

  return (
    <div className="mx-auto w-full pb-28">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#1a1d24] px-4 py-3">
        <div className="flex rounded-lg bg-white/10 p-1">
          <button
            type="button"
            onClick={() => setView("dashboard")}
            className={cn(
              "rounded-md px-4 py-2 text-[13px] font-semibold transition",
              view === "dashboard"
                ? "bg-[#c4a35a] text-[#1a1a1a]"
                : "text-white/80 hover:text-white",
            )}
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => setView("report")}
            className={cn(
              "rounded-md px-4 py-2 text-[13px] font-semibold transition",
              view === "report"
                ? "bg-[#c4a35a] text-[#1a1a1a]"
                : "text-white/80 hover:text-white",
            )}
          >
            Analysis report
          </button>
        </div>
        <button
          type="button"
          onClick={downloadCurrent}
          className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-[13px] font-semibold text-white transition hover:bg-white/10"
        >
          Download HTML
        </button>
      </header>

      {view === "report" ? (
        <AnalysisReportView report={report} />
      ) : (
        <>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Kpi label="Questions" value={String(dashboard.questionCount)} />
        <Kpi
          label="Collectors"
          value={String(dashboard.participants.length)}
        />
        <Kpi label="Responses" value={compact(dashboard.participantCount)} />
        <Kpi label="Partial responses" value={compact(partial)} />
        <Kpi label="Avg time taken (mins)" value={avgMinutes} />
        <Kpi
          label="Survey completion rate"
          value={`${(dashboard.completionRate * 100).toFixed(2)}%`}
          bar={dashboard.completionRate}
        />
      </div>

      <div className="mb-4 grid items-start gap-3 lg:grid-cols-2">
        <ChartCard title="Questions by category">
          <PieChart slices={categorySlices} />
        </ChartCard>
        <ChartCard title="Question type distribution">
          <PieChart slices={typeSlices} donut />
        </ChartCard>
      </div>

      <section className="mb-8 rounded-2xl border border-black/8 bg-white px-4 py-4">
        <h2 className="text-[15px] font-semibold">Survey summary</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-black/60">
          {goal || "Simulated interview study from the current script and sample plan."}
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {dashboard.participants.map((row) => (
            <div
              key={row.role}
              className="rounded-xl border border-black/6 bg-[#f7f7f5] px-3 py-2"
            >
              <p className="text-[13px] font-medium">{row.role}</p>
              <p className="text-[12px] text-black/45">
                {row.count.toLocaleString()} · {Math.round(row.share * 100)}%
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-[20px] font-semibold tracking-tight">
          Question results
        </h2>
        <div className="grid items-start gap-3 lg:grid-cols-2">
          {dashboard.questions.map((q, index) => {
            const typeLabel =
              q.type === "open"
                ? "Open-ended · theme mix"
                : q.type === "single"
                  ? "Single choice · share"
                  : "Multiple choice · share";
            const usePie = q.type === "single" && q.bars.length <= 5;
            return (
              <ChartCard
                key={q.id}
                title={`Q${index + 1}. ${q.prompt}`}
                subtitle={`${typeLabel} · ${q.answered.toLocaleString()} answers`}
              >
                {q.type === "open" ? (
                  <HBarChart slices={q.bars} color="#c4b0d4" />
                ) : usePie ? (
                  <PieChart slices={q.bars} donut={index % 2 === 0} />
                ) : (
                  <HBarChart
                    slices={q.bars}
                    color={q.type === "multiple" ? "#6b5a3a" : "#c4a35a"}
                  />
                )}
              </ChartCard>
            );
          })}
        </div>
      </section>
        </>
      )}

      <button
        type="button"
        className="mt-8 text-[13px] text-[#b8860b] underline"
        onClick={onBack}
      >
        Back to Interviews
      </button>
    </div>
  );
}

function Kpi({
  label,
  value,
  bar,
}: {
  label: string;
  value: string;
  bar?: number;
}) {
  return (
    <div className="rounded-xl border border-black/8 bg-white px-3 py-3">
      <p className="text-[11px] text-black/45">{label}</p>
      <p className="mt-1 text-[22px] font-semibold tracking-tight">{value}</p>
      {bar != null ? (
        <div className="mt-2 h-2 overflow-hidden rounded-sm bg-black/5">
          <div
            className="h-full rounded-sm bg-[#c4a35a]"
            style={{ width: `${Math.min(100, Math.round(bar * 100))}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}
