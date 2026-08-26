import type { Metadata } from "next";
import { IntroductionExperience } from "@/components/IntroductionExperience";

export const metadata: Metadata = {
  title: "Introduction - Scalera AI",
  description:
    "We’re on a mission to reframe how we all see the world. Welcome to the Age of Simulation.",
};

/**
 * Mirrors https://simudyne.com/introduction/ —
 * a full-viewport locked page that embeds the brandstory WebGL experience.
 */
export default function IntroductionPage() {
  return <IntroductionExperience />;
}
