"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, Clock, Copy, Mail } from "lucide-react";
import { Reveal } from "@/components/motion";
import ScrollCue from "@/components/ScrollCue";

// Deterministic particle field (golden-angle spiral) so SSR and client match.
const PARTICLES = Array.from({ length: 26 }, (_, i) => {
  const angle = (i * 137.5 * Math.PI) / 180;
  return {
    x: Math.cos(angle),
    y: Math.sin(angle),
    r: 40 + (i % 5) * 28,
    size: 3 + (i % 3) * 2,
  };
});

export default function Hero() {
  const ref = useRef<HTMLElement | null>(null);
  const [exit, setExit] = useState(0);

  // 0 at rest, 1 once the hero has scrolled away.
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setExit(Math.min(1, Math.max(0, -rect.top / (rect.height * 0.85))));
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Particles bloom mid-exit and fade as the dissolve to black completes.
  const particleLife = 4 * exit * (1 - exit);

  return (
    <section
      id="top"
      ref={ref}
      className="relative h-[100svh] min-h-[680px] overflow-hidden bg-[#07050e]"
    >
      {/* Deep-purple ambience, slowly breathing */}
      <div className="animate-bg-drift absolute inset-[-10%] bg-[radial-gradient(60%_50%_at_50%_45%,rgba(109,40,217,0.4)_0%,rgba(59,15,122,0.22)_45%,transparent_75%)]" />

      {/* Wordmark + tagline, upper center */}
      <div className="relative z-[2] flex flex-col items-center px-4 pt-24 md:pt-28 text-center">
        <Reveal from="down">
          <h1 className="lowercase font-semibold tracking-tight leading-none text-white text-[clamp(3rem,9vw,7rem)] [text-shadow:0_0_45px_rgba(196,181,253,0.45)]">
            tmp mail
          </h1>
        </Reveal>
        <Reveal delay={200}>
          <p className="mt-3 text-base md:text-xl font-medium text-violet-100/85">
            The Disposable Email App
          </p>
        </Reveal>
      </div>

      {/* Pulsating orb dominating the frame, dissolving into particles on exit */}
      <div className="pointer-events-none absolute left-1/2 top-[54%] w-[min(92vw,720px)] -translate-x-1/2 -translate-y-1/2">
        <div
          className="animate-orb-pulse relative"
          style={{ opacity: Math.max(0, 1 - exit * 1.4) }}
        >
          <div className="absolute inset-14 rounded-full bg-violet-400/25 blur-[120px]" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/transparent_gif.gif"
            alt=""
            className="relative w-full h-auto animate-float"
          />
        </div>

        {/* Geometric particles the orb dissolves into */}
        <div className="absolute left-1/2 top-1/2" style={{ opacity: particleLife }}>
          {PARTICLES.map((pt, i) => (
            <span
              key={i}
              className="absolute bg-violet-300"
              style={{
                width: pt.size,
                height: pt.size,
                transform: `translate(${pt.x * (pt.r + exit * 280)}px, ${
                  pt.y * (pt.r + exit * 280)
                }px) rotate(45deg)`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Phone mockup — centered upright, subtle continuous zoom, cropped at the bottom */}
      <div className="absolute left-1/2 top-[44%] z-10 -translate-x-1/2">
        <Reveal from="scale" delay={250}>
          <div className="animate-phone-zoom">
            <div className="relative w-[280px] md:w-[330px] rounded-[3rem] border-[6px] border-zinc-800 bg-zinc-950 shadow-[0_40px_140px_-20px_rgba(30,10,70,0.9)] overflow-hidden">
              {/* Notch */}
              <div className="absolute left-1/2 top-3 z-20 h-6 w-28 -translate-x-1/2 rounded-full bg-zinc-900 border border-zinc-800" />

              {/*
                Placeholder screen — replace this whole block with a real
                screenshot once you have one, e.g.:
                <Image src="/app-screen.png" alt="Tmp Mail app" width={640} height={1380} />
              */}
              <div className="relative h-[600px] md:h-[680px] bg-gradient-to-b from-zinc-950 via-[#120a28] to-[#1a0f3c] px-4 pt-14 pb-6 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-zinc-500">Welcome back</p>
                    <p className="text-sm font-semibold text-white">Your inbox is clean</p>
                  </div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-violet-300">
                    <Bell size={14} />
                  </span>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-widest text-violet-300/70">
                    Your address
                  </p>
                  <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3">
                    <span className="flex-1 truncate font-mono text-xs text-zinc-100">
                      brave-falcon-42@tmpmail.dev
                    </span>
                    <Copy size={13} className="shrink-0 text-violet-300" />
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 p-3">
                  <span className="flex items-center gap-1.5 text-[11px] text-violet-200/70">
                    <Clock size={12} className="text-amber-400" /> Expires in
                  </span>
                  <span className="font-mono text-sm font-bold text-white">42:17</span>
                </div>

                <div className="flex-1 space-y-2">
                  {["GitHub", "Figma", "Netlify", "Vercel"].map((from, i) => (
                    <div
                      key={from}
                      className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 p-2.5"
                    >
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-500/25 text-violet-300">
                        <Mail size={13} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-zinc-100">{from}</p>
                        <p className="truncate text-[10px] text-zinc-400">
                          {i === 0 ? "Your verification code…" : "Confirm your email…"}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex h-11 items-center justify-center rounded-xl bg-violet-500 text-xs font-semibold text-white">
                  New Address
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      <ScrollCue target="statement" />

      {/* Dissolve to black as the hero scrolls away */}
      <div
        className="pointer-events-none absolute inset-0 z-20 bg-black"
        style={{ opacity: exit }}
      />
    </section>
  );
}
