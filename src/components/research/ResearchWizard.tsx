"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { InterviewScriptPanel } from "@/components/research/InterviewScriptPanel";
import {
  buildInterviewScript,
  buildPersonas,
  buildResearchGoal,
  CONTEXT_QUESTIONS,
  formatTime,
  RESEARCH_STEPS,
} from "@/lib/research-flow";
import type {
  ChatMessage,
  PersonaRole,
  ResearchGoal,
  ResearchStep,
  ScriptQuestion,
} from "@/types/research";
import { cn } from "@/lib/utils";

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function ResearchWizard() {
  const [step, setStep] = useState<ResearchStep>("context");
  const [maxReachedIndex, setMaxReachedIndex] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "seed-user",
      role: "user",
      text: "I want to test people who want to buy a business service",
      time: formatTime(),
    },
    {
      id: "seed-assistant",
      role: "assistant",
      text: CONTEXT_QUESTIONS[0],
      time: formatTime(),
    },
  ]);
  const [answers, setAnswers] = useState<string[]>([
    "I want to test people who want to buy a business service",
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [goal, setGoal] = useState<ResearchGoal | null>(null);
  const [personas, setPersonas] = useState<PersonaRole[]>([]);
  const [script, setScript] = useState<ScriptQuestion[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);

  const questionIndex = answers.length - 1;
  const contextComplete = Boolean(goal);
  const personasComplete = script.length > 0;
  const selectedCount = personas.filter((p) => p.selected && p.count > 0).length;
  const showContextUi = step === "context" || step === "personas";
  const stepIndex = RESEARCH_STEPS.findIndex((s) => s.id === step);

  const goToStep = (next: ResearchStep) => {
    const i = RESEARCH_STEPS.findIndex((s) => s.id === next);
    if (i < 0 || i > maxReachedIndex) return;
    if (next === "personas" && !goal?.approved) return;
    if (next === "script" && script.length === 0) return;
    if (next === "report") return;
    if (next === step) return;
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const advanceTo = (next: ResearchStep) => {
    const i = RESEARCH_STEPS.findIndex((s) => s.id === next);
    if (i < 0) return;
    setMaxReachedIndex((prev) => Math.max(prev, i));
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  useEffect(() => {
    if (showContextUi) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, goal, personas, step, showContextUi]);

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || busy || goal?.approved) return;

    setBusy(true);
    const nextAnswers = [...answers, text];
    setAnswers(nextAnswers);
    setMessages((prev) => [
      ...prev,
      { id: uid(), role: "user", text, time: formatTime() },
    ]);
    setInput("");

    await new Promise((r) => setTimeout(r, 450));

    if (nextAnswers.length - 1 < CONTEXT_QUESTIONS.length) {
      setMessages((prev) => [
        ...prev,
        {
          id: uid(),
          role: "assistant",
          text: CONTEXT_QUESTIONS[nextAnswers.length - 1],
          time: formatTime(),
        },
      ]);
      setBusy(false);
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        id: uid(),
        role: "assistant",
        text: "Perfect! I've captured your research goal.",
        time: formatTime(),
      },
    ]);
    setGoal({ summary: buildResearchGoal(nextAnswers), approved: false });
    setBusy(false);
  };

  const approveGoal = () => {
    if (!goal) return;
    setGoal({ ...goal, approved: true });
    setPersonas((prev) => (prev.length > 0 ? prev : buildPersonas(answers)));
    advanceTo("personas");
  };

  const goToScript = () => {
    setScript((prev) =>
      prev.length > 0 ? prev : buildInterviewScript(answers),
    );
    advanceTo("script");
  };

  const togglePersona = (id: string) => {
    setPersonas((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              selected: !p.selected,
              count: !p.selected ? Math.max(p.count, 1) : 0,
            }
          : p,
      ),
    );
  };

  const setCount = (id: string, delta: number) => {
    setPersonas((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const count = Math.max(0, p.count + delta);
        return { ...p, count, selected: count > 0 };
      }),
    );
  };

  return (
    <div className="research-app flex min-h-screen flex-col bg-[#f7f7f5] text-[#1a1a1a]">
      <header className="sticky top-0 z-20 border-b border-black/5 bg-[#f7f7f5]/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 md:px-6">
          <nav className="flex flex-1 items-center justify-center gap-1 overflow-x-auto md:gap-2">
            {RESEARCH_STEPS.map((s, i) => {
              const done =
                i < stepIndex ||
                (s.id === "context" && contextComplete) ||
                (s.id === "personas" && personasComplete);
              const active = s.id === step;
              const clickable =
                i <= maxReachedIndex &&
                s.id !== "report" &&
                !(s.id === "personas" && !goal?.approved) &&
                !(s.id === "script" && script.length === 0);
              return (
                <div key={s.id} className="flex items-center gap-1 md:gap-2">
                  {i > 0 && (
                    <span className="mx-1 hidden h-px w-6 bg-black/15 sm:block md:w-10" />
                  )}
                  <button
                    type="button"
                    disabled={!clickable}
                    onClick={() => goToStep(s.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[12px] md:text-[13px]",
                      active && "font-medium text-[#1a1a1a]",
                      !active && done && "text-[#1a1a1a]",
                      !active && !done && "text-black/35",
                      clickable && !active && "cursor-pointer hover:bg-black/5",
                      !clickable && "cursor-default",
                    )}
                  >
                    {done ? (
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#2f9e6b] text-[10px] text-white">
                        ✓
                      </span>
                    ) : (
                      <span
                        className={cn(
                          "inline-block h-1.5 w-1.5 rounded-full",
                          active ? "bg-[#e8b84a]" : "bg-black/20",
                        )}
                      />
                    )}
                    {s.label}
                  </button>
                </div>
              );
            })}
          </nav>
          <Link
            href="/"
            className="ml-3 inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-[13px] text-black/55 hover:text-black"
          >
            <ExitIcon />
            Exit
          </Link>
        </div>
      </header>

      <main
        className={cn(
          "relative mx-auto flex w-full flex-1 flex-col px-4 pb-36 pt-8 md:px-6",
          step === "script" ? "max-w-3xl" : "max-w-3xl",
        )}
      >
        {showContextUi && (
          <div className="flex flex-col gap-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "flex",
                  m.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed shadow-sm",
                    m.role === "user"
                      ? "bg-[#ead9c0] text-[#1a1a1a]"
                      : "border border-black/8 bg-white text-[#1a1a1a]",
                  )}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                  <p className="mt-1 text-right text-[11px] text-black/35">
                    {m.time}
                  </p>
                </div>
              </div>
            ))}

            {goal && (
              <div className="overflow-hidden rounded-2xl border border-[#e8b84a]/70 bg-white shadow-sm">
                <div className="flex items-center gap-2 border-b border-[#e8b84a]/40 bg-[#fff8e8] px-4 py-3">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#2f9e6b] text-[11px] text-white">
                    ✓
                  </span>
                  <h2 className="text-[15px] font-semibold">
                    Generated research goal
                  </h2>
                </div>
                <div className="px-4 py-4 text-[15px] leading-relaxed text-[#333]">
                  {goal.summary}
                </div>
                <div className="px-4 pb-4">
                  {goal.approved ? (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#ead9c0] px-3 py-1.5 text-[13px] font-medium">
                      <span>✓</span> Approved
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={approveGoal}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#ead9c0] px-3 py-1.5 text-[13px] font-medium transition hover:brightness-95"
                    >
                      Approve
                    </button>
                  )}
                </div>
              </div>
            )}

            {step === "personas" && goal?.approved && personas.length > 0 && (
              <section className="mt-2">
                <div className="mb-3 flex items-center gap-2 text-[12px] font-semibold tracking-[0.08em] text-black/55 uppercase">
                  <UsersIcon />
                  Suggested roles for your study
                </div>
                <div className="flex flex-col gap-2">
                  {personas.map((p) => (
                    <div
                      key={p.id}
                      className={cn(
                        "flex items-start gap-3 rounded-xl border px-3 py-3 transition",
                        p.selected
                          ? "border-[#e8b84a]/60 bg-[#fff8e8]"
                          : "border-black/8 bg-white",
                      )}
                    >
                      <button
                        type="button"
                        aria-label={`Toggle ${p.title}`}
                        onClick={() => togglePersona(p.id)}
                        className={cn(
                          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-[11px]",
                          p.selected
                            ? "border-[#e8b84a] bg-[#e8b84a] text-black"
                            : "border-black/20 bg-white text-transparent",
                        )}
                      >
                        ✓
                      </button>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[13px] font-semibold tracking-wide uppercase">
                          {p.title}
                        </h3>
                        <p className="mt-1 text-[13px] leading-snug text-black/60">
                          {p.description}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1 rounded-lg border border-black/10 bg-white px-1 py-0.5">
                        <button
                          type="button"
                          className="h-7 w-7 rounded text-[16px] text-black/50 hover:bg-black/5"
                          onClick={() => setCount(p.id, -1)}
                        >
                          −
                        </button>
                        <span className="w-5 text-center text-[13px] font-medium">
                          {p.count}
                        </span>
                        <button
                          type="button"
                          className="h-7 w-7 rounded text-[16px] text-black/50 hover:bg-black/5"
                          onClick={() => setCount(p.id, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <div ref={bottomRef} />
          </div>
        )}

        {step === "script" && (
          <InterviewScriptPanel questions={script} onChange={setScript} />
        )}

        {step === "interviews" && (
          <div className="rounded-2xl border border-black/8 bg-white p-8 text-center shadow-sm">
            <h1 className="text-[24px] font-semibold">Interviews (demo)</h1>
            <p className="mt-2 text-[14px] text-black/50">
              Interview runs will be connected in the next iteration.
            </p>
            <button
              type="button"
              className="mt-4 text-[13px] text-[#b8860b] underline"
              onClick={() => goToStep("script")}
            >
              Back to Script
            </button>
          </div>
        )}
      </main>

      {!goal && step === "context" && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-white/95 px-4 py-3 backdrop-blur md:px-6">
          <form
            className="mx-auto flex max-w-3xl gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void send(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                questionIndex < CONTEXT_QUESTIONS.length
                  ? "Type your answer…"
                  : "Type a message…"
              }
              disabled={busy}
              className="min-h-11 flex-1 rounded-xl border border-black/10 bg-[#f7f7f5] px-4 text-[15px] outline-none focus:border-[#e8b84a]"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              className="rounded-xl bg-[#e8b84a] px-5 text-[14px] font-medium text-[#1a1a1a] disabled:opacity-40"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {step === "personas" && goal?.approved && selectedCount > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-30 flex justify-center px-4">
          <div className="pointer-events-auto flex w-full max-w-xl items-center justify-between gap-4 rounded-2xl border border-black/8 bg-white px-5 py-3 shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
            <div>
              <p className="text-[14px] font-semibold">Profiles selected</p>
              <p className="text-[13px] text-black/50">
                Your audience profiles are ready — continue to the next step
              </p>
            </div>
            <button
              type="button"
              onClick={goToScript}
              className="shrink-0 rounded-xl bg-[#e8b84a] px-5 py-2.5 text-[14px] font-semibold text-[#1a1a1a] transition hover:brightness-95"
            >
              Next →
            </button>
          </div>
        </div>
      )}

      {step === "script" && script.length > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-30 flex justify-center px-4">
          <div className="pointer-events-auto flex w-full max-w-xl items-center justify-between gap-4 rounded-2xl border border-black/8 bg-white px-5 py-3 shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
            <div>
              <p className="text-[14px] font-semibold">Script created</p>
              <p className="text-[13px] text-black/50">
                Your interview script is ready — continue to the next step
              </p>
            </div>
            <button
              type="button"
              onClick={() => advanceTo("interviews")}
              className="shrink-0 rounded-xl bg-[#e8b84a] px-5 py-2.5 text-[14px] font-semibold text-[#1a1a1a] transition hover:brightness-95"
            >
              Next →
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        aria-label="Help"
        className="fixed right-5 bottom-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#e8b84a] text-[#1a1a1a] shadow-lg"
      >
        <ChatIcon />
      </button>
    </div>
  );
}

function ExitIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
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

function ChatIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v8Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}
