"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function IntroductionExperience() {
  const [ready, setReady] = useState(false);

  const goHome = () => {
    window.location.assign("/");
  };

  return (
    <div className="intro-page fixed inset-0 z-[200] h-full w-full overflow-hidden bg-simu-bg">
      <div
        className={cn(
          "absolute inset-0 z-10 flex items-center justify-center bg-simu-bg transition-opacity duration-500",
          ready
            ? "pointer-events-none opacity-0"
            : "pointer-events-auto opacity-100",
        )}
        aria-hidden={ready}
      >
        <div className="relative flex h-14 w-14 items-center justify-center">
          <span className="absolute inset-0 animate-spin rounded-full border-2 border-[#c4a35a]/20 border-t-[#c4a35a] border-r-[#c4a35a]/65" />
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#c4a35a] shadow-[0_0_18px_rgba(196,163,90,0.55)]" />
        </div>
      </div>

      <button
        type="button"
        onClick={goHome}
        className="absolute top-5 right-10 z-30 cursor-pointer rounded bg-[#c4a35a] px-3 py-1 text-[11px] tracking-[0.92px] text-[#12141a] uppercase transition hover:bg-[#a8893f]"
      >
        close
      </button>

      <iframe
        src="/brandstory/index.html"
        title="Scalera AI Introduction"
        className="absolute inset-0 z-0 h-full w-full border-0 bg-simu-bg"
        allow="autoplay"
        onLoad={() => {
          window.setTimeout(() => setReady(true), 600);
        }}
      />
    </div>
  );
}
