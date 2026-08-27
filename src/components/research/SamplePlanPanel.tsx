"use client";

import { useEffect, useState } from "react";
import {
  SAMPLE_TIERS,
  getSampleTier,
} from "@/lib/research-flow";
import type { PersonaRole, SampleTierId } from "@/types/research";
import { cn } from "@/lib/utils";

type Props = {
  personas: PersonaRole[];
  tier: SampleTierId;
  size: number;
  onTierChange: (tier: SampleTierId) => void;
  onSizeChange: (size: number) => void;
};

export function SamplePlanPanel({
  personas,
  tier,
  size,
  onTierChange,
  onSizeChange,
}: Props) {
  const spec = getSampleTier(tier);
  const [draft, setDraft] = useState(String(size));

  useEffect(() => {
    setDraft(String(size));
  }, [size]);

  const commitSize = (raw: string) => {
    const parsed = Number(raw);
    const next = Number.isFinite(parsed) ? parsed : size;
    const clamped = Math.min(spec.max, Math.max(spec.min, Math.round(next)));
    setDraft(String(clamped));
    onSizeChange(clamped);
  };

  const included = personas.filter((p) => p.selected && p.count > 0);

  return (
    <section className="mt-2 pb-28">
      <div className="mb-3 flex items-center gap-2 text-[12px] font-semibold tracking-[0.08em] text-black/55 uppercase">
        <UsersIcon />
        Suggested roles for your study
      </div>

      <div className="mb-4 grid gap-2 sm:grid-cols-3">
        {SAMPLE_TIERS.map((t) => {
          const active = t.id === tier;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onTierChange(t.id)}
              className={cn(
                "rounded-xl border px-3 py-3 text-left transition",
                active
                  ? "border-[#e8b84a] bg-[#fff8e8]"
                  : "border-black/8 bg-white hover:border-black/15",
              )}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[14px] font-semibold">{t.label}</span>
                <span className="text-[11px] text-black/45">
                  {t.min}–{t.max}
                </span>
              </div>
              <p className="mt-1 text-[12px] leading-snug text-black/50">
                {t.description}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mb-4 rounded-2xl border border-black/8 bg-white px-4 py-4">
        <div className="mb-2 flex items-center justify-between gap-3">
          <label htmlFor="sample-size" className="text-[13px] font-medium">
            Sample size
          </label>
          <input
            id="sample-size"
            type="number"
            min={spec.min}
            max={spec.max}
            value={draft}
            onChange={(e) => {
              const value = e.target.value;
              setDraft(value);
              const parsed = Number(value);
              if (Number.isFinite(parsed) && parsed >= spec.min && parsed <= spec.max) {
                onSizeChange(Math.round(parsed));
              }
            }}
            onBlur={() => commitSize(draft)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.currentTarget.blur();
              }
            }}
            className="h-9 w-20 rounded-lg border border-black/10 bg-[#f7f7f5] px-2 text-center text-[14px] font-medium outline-none focus:border-[#e8b84a]"
          />
        </div>
        <input
          type="range"
          min={spec.min}
          max={spec.max}
          value={size}
          onChange={(e) => onSizeChange(Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-[#e8b84a]"
          aria-label="Sample size"
        />
        <div className="mt-1 flex justify-between text-[11px] text-black/40">
          <span>{spec.min}</span>
          <span>{spec.max} interviews</span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {personas.map((p) => {
          const active = p.selected && p.count > 0;
          return (
            <div
              key={p.id}
              className={cn(
                "flex items-start gap-3 rounded-xl border px-3 py-3",
                active
                  ? "border-[#e8b84a]/60 bg-[#fff8e8]"
                  : "border-black/8 bg-white opacity-70",
              )}
            >
              <div className="min-w-0 flex-1">
                <h3 className="text-[13px] font-semibold tracking-wide uppercase">
                  {p.title}
                </h3>
                <p className="mt-1 text-[13px] leading-snug text-black/60">
                  {p.description}
                </p>
              </div>
              <span
                className={cn(
                  "mt-0.5 inline-flex min-w-8 shrink-0 items-center justify-center rounded-lg px-2 py-1 text-[13px] font-semibold",
                  active ? "bg-[#e8b84a]/30 text-[#1a1a1a]" : "bg-black/5 text-black/35",
                )}
              >
                {p.count}
              </span>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-[12px] text-black/40">
        {included.length} role{included.length === 1 ? "" : "s"} · {size}{" "}
        interviews auto-allocated for the {spec.label.toLowerCase()} plan
      </p>
    </section>
  );
}

function UsersIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
