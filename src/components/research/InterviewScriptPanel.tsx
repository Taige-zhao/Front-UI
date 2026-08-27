"use client";

import { useState, type ReactNode } from "react";
import type { QuestionChoiceType, ScriptQuestion } from "@/types/research";
import { SCRIPT_CATEGORIES } from "@/lib/research-flow";
import { cn } from "@/lib/utils";

type Props = {
  questions: ScriptQuestion[];
  onChange: (next: ScriptQuestion[]) => void;
};

const OPTION_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function InterviewScriptPanel({ questions, onChange }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const patch = (id: string, next: Partial<ScriptQuestion>) => {
    onChange(questions.map((q) => (q.id === id ? { ...q, ...next } : q)));
  };

  const removeQuestion = (id: string) => {
    onChange(questions.filter((q) => q.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const regenerate = (id: string) => {
    onChange(
      questions.map((q) =>
        q.id === id
          ? {
              ...q,
              text: `Could you share more about ${q.category.toLowerCase().replace(/_/g, " ")} in your experience?`,
            }
          : q,
      ),
    );
  };

  const addAfter = (index: number) => {
    const id = `q-${Date.now()}`;
    const category =
      SCRIPT_CATEGORIES[Math.min(index + 1, SCRIPT_CATEGORIES.length - 1)] ??
      "CONTEXT";
    const next: ScriptQuestion = {
      id,
      category,
      text: "New interview question — click edit to customize.",
      choiceType: null,
      options: [],
    };
    const copy = [...questions];
    copy.splice(index + 1, 0, next);
    onChange(copy);
    setEditingId(id);
    setDraft(next.text);
  };

  const beginOptions = (id: string) => {
    const q = questions.find((item) => item.id === id);
    patch(id, {
      choiceType: "single",
      options: q && q.options.length > 0 ? q.options : ["", ""],
    });
  };

  const setOption = (id: string, index: number, text: string) => {
    const q = questions.find((item) => item.id === id);
    if (!q) return;
    const options = [...q.options];
    options[index] = text;
    patch(id, { options });
  };

  const addOption = (id: string) => {
    const q = questions.find((item) => item.id === id);
    if (!q) return;
    patch(id, { options: [...q.options, ""] });
  };

  const removeOption = (id: string, index: number) => {
    const q = questions.find((item) => item.id === id);
    if (!q) return;
    const options = q.options.filter((_, i) => i !== index);
    if (options.length === 0) {
      patch(id, { options: [], choiceType: null });
      return;
    }
    patch(id, { options });
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      <h1 className="mb-6 text-[28px] font-semibold tracking-tight text-[#1a1a1a] md:text-[32px]">
        Interview Script
      </h1>

      <div className="flex flex-col gap-3">
        {questions.map((q, index) => {
          const isEditing = editingId === q.id;
          const showAdd = hoveredId === q.id;
          const hasChoices = q.choiceType !== null;

          return (
            <div
              key={q.id}
              className="relative"
              onMouseEnter={() => setHoveredId(q.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <article className="rounded-2xl border border-black/8 bg-white px-4 py-4 shadow-sm md:px-5">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-block rounded-md bg-[#efefef] px-2 py-0.5 text-[10px] font-semibold tracking-[0.06em] text-[#555] uppercase">
                        {q.category}
                      </span>
                      {q.choiceType && (
                        <span className="inline-block rounded-md bg-[#f4ead0] px-2 py-0.5 text-[10px] font-semibold tracking-[0.04em] text-[#7a5c18] uppercase">
                          {q.choiceType === "single"
                            ? "Single choice"
                            : "Multiple choice"}
                        </span>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="mt-3 space-y-2">
                        <textarea
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                          rows={3}
                          className="w-full rounded-xl border border-black/10 bg-[#f7f7f5] px-3 py-2 text-[15px] leading-relaxed outline-none focus:border-[#e8b84a]"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className="rounded-lg bg-[#e8b84a] px-3 py-1.5 text-[13px] font-medium"
                            onClick={() => {
                              patch(q.id, { text: draft.trim() || q.text });
                              setEditingId(null);
                            }}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className="rounded-lg px-3 py-1.5 text-[13px] text-black/50 hover:bg-black/5"
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-2 text-[15px] leading-relaxed text-[#1a1a1a]">
                        {q.text}
                      </p>
                    )}

                    {hasChoices ? (
                      <div className="mt-3 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <TypeToggle
                            value={q.choiceType}
                            onChange={(choiceType) =>
                              patch(q.id, { choiceType })
                            }
                          />
                          <button
                            type="button"
                            className="text-[12px] text-black/40 hover:text-black/70"
                            onClick={() =>
                              patch(q.id, { choiceType: null, options: [] })
                            }
                          >
                            Remove options
                          </button>
                        </div>
                        <ul className="space-y-1.5">
                          {q.options.map((opt, i) => (
                            <li
                              key={`${q.id}-opt-${i}`}
                              className="flex items-center gap-2"
                            >
                              <ChoiceMark
                                type={q.choiceType ?? "single"}
                                letter={OPTION_LETTERS[i] ?? String(i + 1)}
                              />
                              <input
                                value={opt}
                                onChange={(e) =>
                                  setOption(q.id, i, e.target.value)
                                }
                                placeholder={`Option ${OPTION_LETTERS[i] ?? i + 1}`}
                                className="h-9 min-w-0 flex-1 rounded-lg border border-black/10 bg-[#f7f7f5] px-3 text-[14px] outline-none focus:border-[#e8b84a]"
                              />
                              <button
                                type="button"
                                aria-label="Remove option"
                                onClick={() => removeOption(q.id, i)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-black/30 hover:bg-black/5 hover:text-black/70"
                              >
                                <CloseIcon />
                              </button>
                            </li>
                          ))}
                        </ul>
                        <button
                          type="button"
                          onClick={() => addOption(q.id)}
                          className="text-[13px] font-medium text-[#8a7010] hover:underline"
                        >
                          + Add option
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => beginOptions(q.id)}
                        className="mt-3 text-[13px] font-medium text-[#8a7010] hover:underline"
                      >
                        + Add options
                      </button>
                    )}
                  </div>

                  {!isEditing && (
                    <div className="flex shrink-0 items-center gap-0.5 text-black/35">
                      <IconButton
                        label="Suggest rewrite"
                        onClick={() => regenerate(q.id)}
                      >
                        <LightbulbIcon />
                      </IconButton>
                      <IconButton
                        label="Edit question"
                        onClick={() => {
                          setEditingId(q.id);
                          setDraft(q.text);
                        }}
                      >
                        <PencilIcon />
                      </IconButton>
                      <IconButton
                        label="Delete question"
                        onClick={() => removeQuestion(q.id)}
                      >
                        <TrashIcon />
                      </IconButton>
                    </div>
                  )}
                </div>
              </article>

              <div
                className={cn(
                  "flex justify-center transition-all duration-150",
                  showAdd
                    ? "pointer-events-auto h-10 opacity-100"
                    : "pointer-events-none h-0 opacity-0",
                )}
              >
                <button
                  type="button"
                  onClick={() => addAfter(index)}
                  className="mt-1 inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-3 py-1 text-[12px] font-medium text-black/55 shadow-sm hover:border-black/20 hover:text-black"
                >
                  + Add Question
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TypeToggle({
  value,
  onChange,
}: {
  value: QuestionChoiceType | null;
  onChange: (next: QuestionChoiceType) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border border-black/10 bg-[#f7f7f5] p-0.5 text-[12px]">
      {(["single", "multiple"] as const).map((type) => (
        <button
          key={type}
          type="button"
          onClick={() => onChange(type)}
          className={cn(
            "rounded-md px-2.5 py-1 font-medium",
            value === type
              ? "bg-white text-[#1a1a1a] shadow-sm"
              : "text-black/45 hover:text-black/70",
          )}
        >
          {type === "single" ? "Single choice" : "Multiple choice"}
        </button>
      ))}
    </div>
  );
}

function ChoiceMark({
  type,
  letter,
}: {
  type: QuestionChoiceType;
  letter: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-5 w-5 shrink-0 items-center justify-center border border-black/25 text-[9px] font-semibold text-black/45",
        type === "multiple" ? "rounded-[4px]" : "rounded-full",
      )}
      aria-hidden
    >
      {letter}
    </span>
  );
}

function IconButton({
  children,
  label,
  onClick,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-black/5 hover:text-black/70"
    >
      {children}
    </button>
  );
}

function LightbulbIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.8c.6.5 1 1.2 1.1 2V17h4.8v-1.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="12" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
