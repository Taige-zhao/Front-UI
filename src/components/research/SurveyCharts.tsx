"use client";

import type { ReactNode } from "react";

export const CHART_COLORS = [
  "#c4a35a",
  "#1a1d24",
  "#e8c97a",
  "#6b5a3a",
  "#d4b896",
  "#8a7a58",
  "#3d3a34",
  "#f0d9a0",
];

export type Slice = { label: string; count: number; share: number };

function polar(cx: number, cy: number, r: number, angle: number) {
  const a = ((angle - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function donutSlice(
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  start: number,
  end: number,
) {
  const large = end - start > 180 ? 1 : 0;
  const a0 = polar(cx, cy, outer, start);
  const a1 = polar(cx, cy, outer, end);
  const b0 = polar(cx, cy, inner, end);
  const b1 = polar(cx, cy, inner, start);
  return `M ${a0.x} ${a0.y} A ${outer} ${outer} 0 ${large} 1 ${a1.x} ${a1.y} L ${b0.x} ${b0.y} A ${inner} ${inner} 0 ${large} 0 ${b1.x} ${b1.y} Z`;
}

export function PieChart({
  slices,
  donut = false,
}: {
  slices: Slice[];
  donut?: boolean;
}) {
  const total = slices.reduce((sum, s) => sum + Math.max(s.count, 0), 0) || 1;
  let angle = 0;
  const outer = 78;
  const inner = donut ? 46 : 0;
  const paths = slices.map((slice, i) => {
    const sweep = (Math.max(slice.count, 0) / total) * 360;
    const start = angle;
    const end = angle + sweep;
    angle = end;
    if (sweep <= 0.2) return null;
    return (
      <path
        key={slice.label}
        d={donutSlice(90, 90, outer, inner, start, end)}
        fill={CHART_COLORS[i % CHART_COLORS.length]}
      />
    );
  });

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <svg viewBox="0 0 180 180" className="h-32 w-32">
        {paths}
      </svg>
      <ul className="w-full space-y-1 text-[12px]">
        {slices.map((slice, i) => (
          <li key={slice.label} className="flex items-start gap-1.5">
            <span
              className="mt-1 h-2 w-2 shrink-0 rounded-sm"
              style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
            />
            <span className="min-w-0 flex-1 leading-snug">{slice.label}</span>
            <span className="shrink-0 tabular-nums text-black/55">
              {slice.count.toLocaleString()} · {(slice.share * 100).toFixed(0)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HBarChart({
  slices,
  color = "#c4a35a",
}: {
  slices: Slice[];
  color?: string;
}) {
  const max = Math.max(...slices.map((s) => s.count), 1);
  return (
    <div className="max-w-md space-y-2">
      {slices.map((slice) => {
        const pct = Math.round((slice.count / max) * 100);
        return (
          <div key={slice.label}>
            <div className="mb-0.5 flex items-baseline justify-between gap-2 text-[12px]">
              <span className="leading-snug text-black/70">{slice.label}</span>
              <span className="shrink-0 tabular-nums text-black/45">
                {slice.count.toLocaleString()} · {Math.round(slice.share * 100)}%
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-sm bg-black/5">
              <div
                className="h-full rounded-r-sm"
                style={{ width: `${pct}%`, background: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="h-fit rounded-2xl border border-black/8 bg-white px-4 py-4">
      <h3 className="text-[14px] font-semibold leading-snug">{title}</h3>
      {subtitle ? (
        <p className="mt-0.5 text-[12px] text-black/45">{subtitle}</p>
      ) : null}
      <div className="mt-3">{children}</div>
    </div>
  );
}
