"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BellRing,
  Check,
  Inbox,
  RefreshCcw,
  Timer,
  Zap,
  type LucideIcon,
} from "lucide-react";

const HEADLINE = "Upgrade Your".split("");
const LETTER_STAGGER = 55;

function InfoCard({
  icon: Icon,
  title,
  text,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
}) {
  return (
    <div className="w-[270px] rounded-3xl border border-white/10 bg-[#141118]/95 p-6 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)]">
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/5 text-violet-200">
        <Icon size={20} />
      </span>
      <h3 className="mt-5 text-lg font-semibold leading-snug text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{text}</p>
    </div>
  );
}

// Each card: horizontal position, extra delay before it enters (vh),
// and its own rising speed for the parallax feel.
const CARDS: { left: string; offset: number; speed: number; node: ReactNode }[] = [
  {
    left: "4%",
    offset: 0,
    speed: 1.5,
    node: (
      <div className="w-[200px] rounded-3xl border border-white/10 bg-[#141118]/95 p-6 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)]">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-400 text-zinc-950">
          <Check size={18} />
        </span>
        <p className="mt-4 text-3xl font-bold text-white">0 spam</p>
        <p className="text-sm text-zinc-500">in your real inbox</p>
      </div>
    ),
  },
  {
    left: "22%",
    offset: 10,
    speed: 1.2,
    node: (
      <InfoCard
        icon={Zap}
        title="One click, zero forms"
        text="A fresh private address instantly — no signup, no personal data."
      />
    ),
  },
  {
    left: "63%",
    offset: 20,
    speed: 1.65,
    node: (
      <InfoCard
        icon={Inbox}
        title="Messages land live"
        text="Real-time inbox with unread badges and full HTML rendering."
      />
    ),
  },
  {
    left: "48%",
    offset: 36,
    speed: 1.3,
    node: (
      <div className="rounded-3xl bg-violet-500 p-5 shadow-[0_30px_60px_-15px_rgba(76,29,149,0.6)]">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-950/80 text-violet-300">
          <BellRing size={18} />
        </span>
        <p className="mt-3 rounded-full bg-zinc-950/70 px-3 py-1 text-center text-[11px] font-semibold text-white">
          Push Alerts
        </p>
      </div>
    ),
  },
  {
    left: "12%",
    offset: 48,
    speed: 1.45,
    node: (
      <InfoCard
        icon={Timer}
        title="The clock runs"
        text="Sixty minutes on the timer — the deadline does the cleanup."
      />
    ),
  },
  {
    left: "72%",
    offset: 60,
    speed: 1.35,
    node: (
      <InfoCard
        icon={RefreshCcw}
        title="Vanish & repeat"
        text="Everything wiped without a trace. A new identity is one click away."
      />
    ),
  },
];

export default function Upgrade() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const [p, setP] = useState(0);
  const [started, setStarted] = useState(false);

  // Letter intro plays on arrival; replays when re-entering from above.
  useEffect(() => {
    const el = stickyRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStarted(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setStarted(true);
        else if (entry.boundingClientRect.top > 0) setStarted(false);
      },
      { threshold: 0.55 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      const el = sectionRef.current;
      if (!el) return;
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      setP(Math.min(1, Math.max(0, -el.getBoundingClientRect().top / total)));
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

  // Exit transition: the whole scene scales down slightly at the end,
  // handing off to the feature grid below.
  const exit = Math.min(1, Math.max(0, (p - 0.85) / 0.15));

  return (
    <section id="how" ref={sectionRef} className="relative h-[280vh] bg-black">
      <div
        ref={stickyRef}
        className="sticky top-0 h-screen overflow-hidden"
        style={{
          transform: `scale(${1 - 0.06 * exit})`,
          opacity: 1 - 0.5 * exit,
          filter: exit > 0 ? `blur(${8 * exit}px)` : "none",
        }}
      >
        {/* Headline — letters type in on arrival */}
        <div className="absolute inset-0 flex flex-col justify-center px-[4vw]">
          <h2 className="whitespace-nowrap text-[clamp(3.5rem,10.5vw,11rem)] font-medium leading-none tracking-tight text-white">
            {HEADLINE.map((ch, i) => (
              <span
                key={i}
                className="inline-block transition-all duration-500 ease-out"
                style={{
                  opacity: started ? 1 : 0,
                  transform: started ? "none" : "translateY(30px)",
                  transitionDelay: started ? `${i * LETTER_STAGGER}ms` : "0ms",
                }}
              >
                {ch === " " ? " " : ch}
              </span>
            ))}
          </h2>
          <span
            className="pointer-events-none absolute right-[5%] top-[54%] font-normal italic text-zinc-600 font-[family-name:var(--font-playfair)] text-[clamp(3rem,9.5vw,10rem)] leading-none transition-opacity duration-1000"
            style={{
              opacity: started ? 0.8 : 0,
              transitionDelay: started ? "1000ms" : "0ms",
            }}
          >
            Inbox
          </span>
        </div>

        {/* Cards floating up through the frame as you scroll */}
        <div className="pointer-events-none absolute inset-0 z-[2]">
          {CARDS.map((card, i) => (
            <div
              key={i}
              className="absolute top-full"
              style={{
                left: card.left,
                transform: `translateY(${card.offset - p * card.speed * 170}vh)`,
              }}
            >
              {card.node}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
