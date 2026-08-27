export type ResearchStep =
  | "context"
  | "personas"
  | "script"
  | "interviews"
  | "report";

export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  time: string;
};

export type SampleTierId = "small" | "medium" | "large";

export type PersonaRole = {
  id: string;
  title: string;
  description: string;
  selected: boolean;
  count: number;
};

export type ResearchGoal = {
  summary: string;
  approved: boolean;
};

export type QuestionChoiceType = "single" | "multiple";

export type ScriptQuestion = {
  id: string;
  category: string;
  text: string;
  /** Open-ended when null. Set when the user adds answer options. */
  choiceType: QuestionChoiceType | null;
  options: string[];
};
