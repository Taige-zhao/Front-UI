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

export type ScriptQuestion = {
  id: string;
  category: string;
  text: string;
};
