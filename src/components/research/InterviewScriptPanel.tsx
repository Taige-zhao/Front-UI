"use client";

import { useState, type ReactNode } from "react";
import type { ScriptQuestion } from "@/types/research";
import { SCRIPT_CATEGORIES } from "@/lib/research-flow";
import { cn } from "@/lib/utils";

type Props = {
  questions: ScriptQuestion[];
  onChange: (next: ScriptQuestion[]) => void;
};

export function InterviewScriptPanel({ questions, onChange }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const updateText = (id: string, text: string) => {
    onChange(questions.map((q) => (q.id === id ? { ...q, text } : q)));
  };

  const remove = (id: string) => {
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
    };
    const copy = [...questions];
    copy.splice(index + 1, 0, next);
    onChange(copy);
    setEditingId(id);
    setDraft(next.text);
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
                    <span className="inline-block rounded-md bg-[#efefef] px-2 py-0.5 text-[10px] font-semibold tracking-[0.06em] text-[#555] uppercase">
                      {q.category}
                    </span>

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
                              updateText(q.id, draft.trim() || q.text);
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
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        label="Delete question"
                        onClick={() => remove(q.id)}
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

function EditIcon() {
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
