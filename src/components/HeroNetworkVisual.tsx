"use client";

import { useEffect, useRef } from "react";

type Node = {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  orbit: number;
};

/**
 * Brand-fit hero motion: amber network on graphite.
 * Replaces the previous purple/blue Simudyne datavis video.
 */
export function HeroNetworkVisual() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let raf = 0;
    let start = performance.now();

    const nodes: Node[] = [];
    const edges: Array<[number, number]> = [];
    const NODE_COUNT = 42;

    const seedNodes = () => {
      nodes.length = 0;
      edges.length = 0;
      let s = 42;
      const rand = () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
      };
      for (let i = 0; i < NODE_COUNT; i++) {
        nodes.push({
          x: 0.06 + rand() * 0.88,
          y: 0.1 + rand() * 0.8,
          r: 1.6 + rand() * 2.4,
          phase: rand() * Math.PI * 2,
          speed: 0.35 + rand() * 0.9,
          orbit: 0.006 + rand() * 0.014,
        });
      }
      for (let i = 0; i < NODE_COUNT; i++) {
        const ranked = nodes
          .map((n, j) => ({
            j,
            d: Math.hypot(n.x - nodes[i].x, n.y - nodes[i].y),
          }))
          .filter((x) => x.j !== i)
          .sort((a, b) => a.d - b.d)
          .slice(0, 3);
        for (const { j } of ranked) {
          if (i < j) edges.push([i, j]);
        }
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent?.clientWidth || 1280;
      height = parent?.clientHeight || 720;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    seedNodes();
    resize();
    const onResize = () => resize();
    window.addEventListener("resize", onResize);

    const AMBER = { r: 196, g: 163, b: 90 };

    const draw = (now: number) => {
      const t = ((now - start) / 1000) % 8;
      const u = t / 8;

      ctx.fillStyle = "#0e1014";
      ctx.fillRect(0, 0, width, height);

      // soft amber atmosphere
      for (let k = 0; k < 3; k++) {
        const cx = (0.22 + 0.28 * k + 0.03 * Math.sin(u * Math.PI * 2 + k)) * width;
        const cy = (0.38 + 0.18 * Math.cos(u * Math.PI * 2 * 0.7 + k)) * height;
        const rad = 160 + 50 * Math.sin(u * Math.PI * 2 + k);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        g.addColorStop(0, `rgba(${AMBER.r},${AMBER.g},${AMBER.b},0.14)`);
        g.addColorStop(1, `rgba(${AMBER.r},${AMBER.g},${AMBER.b},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      const pos = nodes.map((n) => {
        const ox = n.orbit * Math.cos(u * Math.PI * 2 * n.speed + n.phase);
        const oy = n.orbit * Math.sin(u * Math.PI * 2 * n.speed * 0.85 + n.phase);
        return { x: (n.x + ox) * width, y: (n.y + oy) * height, r: n.r };
      });

      for (const [i, j] of edges) {
        const a = pos[i];
        const b = pos[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y) / width;
        if (d > 0.28) continue;
        const pulse = 0.55 + 0.45 * Math.sin(u * Math.PI * 4 + i * 0.35);
        const alpha = Math.max(0.08, (1 - d / 0.28) * 0.45 * pulse);
        ctx.strokeStyle = `rgba(${AMBER.r},${AMBER.g},${AMBER.b},${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      for (const p of pos) {
        const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        glow.addColorStop(0, `rgba(${AMBER.r},${AMBER.g},${AMBER.b},0.35)`);
        glow.addColorStop(1, `rgba(${AMBER.r},${AMBER.g},${AMBER.b},0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${AMBER.r},${AMBER.g},${AMBER.b},0.95)`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(255,242,214,0.95)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1, p.r * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full"
      aria-hidden
    />
  );
}
