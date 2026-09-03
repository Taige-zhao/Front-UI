"use client";

import { useEffect, useRef, useState } from "react";
import { HeroNetworkVisual } from "@/components/HeroNetworkVisual";
import { ScrollReveal } from "@/hooks/use-scroll-reveal";
import { cn } from "@/lib/utils";

const FRAME_COUNT = 53; // every 2nd frame 0..104
const FRAME_PATHS = Array.from({ length: FRAME_COUNT }, (_, i) => {
  const n = String(i * 2).padStart(3, "0");
  return `/images/hero/logoanim/frame_${n}.png`;
});

export function HeroSection() {
  const [infoOpen, setInfoOpen] = useState(false);
  const [frame, setFrame] = useState(0);
  const parallaxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let last = 0;
    const tick = (t: number) => {
      if (t - last > 40) {
        setFrame((f) => (f + 1) % FRAME_COUNT);
        last = t;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = parallaxRef.current;
      if (!el) return;
      const y = window.scrollY * 0.4;
      el.style.transform = `translate3d(0px, ${y}px, 0px)`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <ScrollReveal variant="straight">
      <section className="page-header relative h-[calc(100vh-92px)] min-h-[560px] max-h-[780px] overflow-hidden md:h-[690px]">
        <div
          ref={parallaxRef}
          className="parallax-container absolute inset-0 z-[-1] will-change-transform"
        >
          <div className="absolute inset-0 bg-simu-bg" />

          {/* Full-bleed brand network visual */}
          <div className="absolute inset-0 overflow-hidden">
            <HeroNetworkVisual />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-simu-bg via-simu-bg/50 to-simu-bg/10" />

          {/* Dimensional logo animation (theme Seq07) */}
          <div className="pointer-events-none absolute top-[18%] left-[8%] z-[2] hidden h-[70px] w-[70px] md:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={FRAME_PATHS[frame]}
              alt=""
              className="h-[70px] w-[70px] object-contain"
            />
          </div>
        </div>

        <div
          className="video-info absolute top-1/2 right-[30px] z-[99] hidden md:block"
          onMouseEnter={() => setInfoOpen(true)}
          onMouseLeave={() => setInfoOpen(false)}
        >
          <div className="info-icon flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white text-[13px] leading-[17px]">
            i
          </div>
          <div
            className={cn(
              "pointer-events-none absolute top-0 right-[30px] w-[300px] -translate-y-1/2 p-5 transition-opacity duration-500",
              infoOpen ? "opacity-100" : "opacity-0",
            )}
          >
            <div className="absolute inset-0 -z-10 rounded bg-simu-blue" />
            <p className="text-[14px] leading-relaxed text-simu-ink">
              An abstract visualization of connected systems and decision
              pathways
            </p>
          </div>
        </div>

        <div className="content-row relative z-[3] !mx-auto !my-0 flex h-full items-center">
          <div className="col-offset-2 col-12 flex flex-col justify-center py-10">
            <div className="section-header !mb-0 flex flex-col items-start !opacity-100">
              <span className="text-[13px] tracking-[1px] text-white uppercase opacity-75">
                Reality
              </span>
              <span className="spacer-line" />
              <span className="text-[13px] tracking-[1px] text-white uppercase opacity-75">
                Re-engineered
              </span>
            </div>

            <h1 className="mt-10 max-w-[780px] text-[44px] leading-[1.06] tracking-[-1.4px] text-white md:mt-14 md:text-[72px] md:leading-[1.02] md:tracking-[-2px]">
              Win the market
              <br />
              before you enter it.
            </h1>

            <p className="mt-7 max-w-[720px] text-[17px] leading-[1.65] text-white/55 md:mt-8 md:text-[20px] md:leading-[1.6]">
              Not a report — a sandbox. Scalera AI runs large-scale agent
              simulations of society: thousands of AI agents with their own
              stakes, memories and strategies, playing out your market before
              you commit a dollar to it.
            </p>

            <div className="mt-10 md:mt-12">
              <a
                href="https://agentsociety-sandbox.onrender.com/app"
                className="group inline-flex items-center gap-4 border border-[#c4a35a] bg-[#c4a35a] px-8 py-3.5 text-[13px] tracking-[0.18em] text-[#12141a] uppercase transition-colors duration-200 hover:bg-transparent hover:text-[#c4a35a]"
              >
                Enter
                <span
                  aria-hidden
                  className="translate-x-0 transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </ScrollReveal>
  );
}
