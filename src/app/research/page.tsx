import type { Metadata } from "next";
import { ResearchWizard } from "@/components/research/ResearchWizard";

export const metadata: Metadata = {
  title: "Research — Scalera AI",
  description:
    "Clarify research intent through conversation, then generate audience personas.",
};

export default function ResearchPage() {
  return <ResearchWizard />;
}
