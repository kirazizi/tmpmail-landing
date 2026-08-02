"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import {
  Bell,
  BellRing,
  Check,
  Mail,
  RefreshCcw,
  ShieldCheck,
  Timer,
  Zap,
  type LucideIcon,
} from "lucide-react";
import Tilt from "@/components/Tilt";

const EASE = [0.22, 1, 0.36, 1] as const;
const inView = { once: true, margin: "-5%" as const };

/* ---------- animated numbers ---------- */

function useCountOnView(target: number, duration = 1500, decelerate = true) {
  const ref = useRef<HTMLElement | null>(null);
  const [val, setVal] = useState(decelerate ? target : 0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVal(decelerate ? 0 : target);
      return;
    }
    setVal(decelerate ? target : 0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t: number) => {
          const k = Math.min(1, (t - t0) / duration);
          const eased = 1 - Math.pow(1 - k, 3);
          setVal(Math.round(decelerate ? target * (1 - eased) : target * eased));
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [target, duration, decelerate]);

  return { ref, val };
}

function SpamCounter() {
  const { ref, val } = useCountOnView(128, 1600, true);
  return (
    <p ref={ref as React.RefObject<HTMLParagraphElement>} className="mt-4 text-3xl font-bold tabular-nums text-white">
      {val} spam
    </p>
  );
}

function BlockedPercent() {
  const { ref, val } = useCountOnView(98, 1500, false);
  return (
    <p ref={ref as React.RefObject<HTMLParagraphElement>} className="text-3xl font-bold tabular-nums text-white">
      −{val}%
    </p>
  );
}

/* ---------- card shells ---------- */

function CardShell({
  children,
  sheenDelay = 0,
  className = "",
}: {
  children: ReactNode;
  sheenDelay?: number;
  className?: string;
}) {
  return (
    <div
      className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-[#141118]/90 p-6 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] transition-[border-color,box-shadow,backdrop-filter] duration-300 hover:border-white/25 hover:shadow-[0_35px_90px_-15px_rgba(139,92,246,0.5)] md:backdrop-blur-sm md:hover:backdrop-blur-md ${className}`}
    >
      <span
        aria-hidden
        className="animate-sheen pointer-events-none absolute inset-y-0 left-1/4 w-1/2 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent"
        style={{ animationDelay: `${sheenDelay}s` }}
      />
      {children}
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  iconAnim,
  title,
  text,
  sheenDelay,
}: {
  icon: LucideIcon;
  iconAnim: string;
  title: string;
  text: string;
  sheenDelay: number;
}) {
  return (
    <CardShell sheenDelay={sheenDelay} className="w-[15.625rem]">
      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/5 text-violet-200">
        <Icon size="1.125rem" className={iconAnim} />
      </span>
      <h3 className="mt-4 text-base font-semibold leading-snug text-white">{title}</h3>
      <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">{text}</p>
    </CardShell>
  );
}

function EmailCard({
  from,
  subject,
  body,
  sheenDelay,
}: {
  from: string;
  subject: string;
  body: string;
  sheenDelay: number;
}) {
  return (
    <CardShell sheenDelay={sheenDelay} className="w-[16.25rem] !p-5">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/25 text-violet-300">
          <Mail size="0.875rem" className="animate-icon-bob" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-white">{from}</p>
          <p className="truncate text-[10px] text-zinc-500">to brave-falcon-42@…</p>
        </div>
        <span className="ml-auto text-[9px] text-zinc-600">now</span>
      </div>
      <p className="mt-3 text-sm font-medium text-white">{subject}</p>
      <p className="mt-1 text-xs leading-relaxed text-zinc-400">{body}</p>
    </CardShell>
  );
}

function AvatarCard({
  initials,
  name,
  tag,
  small,
}: {
  initials: string;
  name: string;
  tag: string;
  small?: boolean;
}) {
  return (
    <CardShell className={small ? "w-[10.625rem] !p-4" : "w-[13.125rem] !p-5"}>
      <div className="flex items-center gap-3">
        <span
          className={`animate-icon-bob flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-fuchsia-500 font-bold text-zinc-950 ${
            small ? "h-9 w-9 text-xs" : "h-11 w-11 text-sm"
          }`}
        >
          {initials}
        </span>
        <div className="min-w-0">
          <p className="truncate font-mono text-xs text-white">{name}</p>
          <span className="mt-1 inline-block rounded-full border border-violet-400/30 bg-violet-500/15 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-violet-300">
            {tag}
          </span>
        </div>
      </div>
    </CardShell>
  );
}

function NotifCard() {
  return (
    <CardShell className="w-[15rem] !p-4">
      <div className="flex items-center gap-3">
        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-violet-300">
          <Bell size="0.9375rem" className="animate-icon-swing" />
          <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-violet-400" />
          </span>
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-white">New message</p>
          <p className="truncate text-[11px] text-zinc-400">GitHub · Your code is 924-118</p>
        </div>
      </div>
    </CardShell>
  );
}

function AnalyticsCard() {
  return (
    <CardShell sheenDelay={5} className="w-[14.375rem] !p-5">
      <p className="text-[11px] uppercase tracking-widest text-zinc-500">Spam reaching you</p>
      <div className="mt-2 flex items-end justify-between gap-3">
        <BlockedPercent />
        <svg viewBox="0 0 100 44" fill="none" className="w-20">
          <path
            d="M4 6 C 28 10, 40 26, 62 34 S 90 41, 96 42"
            pathLength={220}
            className="animate-draw-line"
            stroke="#a78bfa"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <p className="mt-1 text-[11px] text-zinc-500">since switching to tmp mail</p>
    </CardShell>
  );
}

function SecurityCard() {
  return (
    <CardShell sheenDelay={7} className="w-[14.375rem] !p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
          <ShieldCheck size="1.125rem" className="animate-icon-pulse" />
        </span>
        <div>
          <p className="text-sm font-semibold text-white">Zero-trace</p>
          <p className="text-[11px] text-zinc-400">No logs. No metadata.</p>
        </div>
      </div>
    </CardShell>
  );
}

function SuccessCard() {
  return (
    <CardShell className="w-[11.875rem] !p-4">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-zinc-950">
          <Check size="0.875rem" className="animate-icon-pulse" />
        </span>
        <div>
          <p className="text-xs font-semibold text-white">Code copied</p>
          <p className="text-[10px] text-zinc-500">verified · 0.4s</p>
        </div>
      </div>
    </CardShell>
  );
}

function TagBadge({ label }: { label: string }) {
  return (
    <span className="animate-breathe inline-block rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-white shadow-lg shadow-black/40 backdrop-blur-md">
      {label}
    </span>
  );
}

function PushBadge() {
  return (
    <div className="group relative overflow-hidden rounded-3xl bg-violet-500 p-5 shadow-[0_30px_60px_-15px_rgba(76,29,149,0.7)] transition-shadow duration-300 hover:shadow-[0_35px_90px_-10px_rgba(139,92,246,0.9)]">
      <span
        aria-hidden
        className="animate-sheen pointer-events-none absolute inset-y-0 left-1/4 w-1/2 bg-gradient-to-r from-transparent via-white/10 to-transparent"
        style={{ animationDelay: "4.5s" }}
      />
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-950/80 text-violet-300">
        <BellRing size="1.125rem" className="animate-icon-swing" />
      </span>
      <p className="animate-breathe mt-3 rounded-full bg-zinc-950/70 px-3 py-1 text-center text-[11px] font-semibold text-white">
        Push Alerts
      </p>
    </div>
  );
}

/* ---------- composition ---------- */

type CardDef = {
  left: string;
  top: string;
  depth: number; // scroll speed multiplier (foreground > 1, background < 1)
  driftX: number; // horizontal drift over the scroll, px
  drift: string;
  dur: string;
  rock?: boolean;
  mobile?: boolean; // include in the mobile stacked list
  node: ReactNode;
};

const CARDS: CardDef[] = [
  { left: "3%", top: "15%", depth: 1.1, driftX: -24, drift: "animate-card-drift-a", dur: "6s", mobile: true,
    node: (
      <CardShell className="w-[11.875rem]">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-400 text-zinc-950">
          <Check size="1.125rem" className="animate-icon-pulse" />
        </span>
        <SpamCounter />
        <p className="text-sm text-zinc-500">in your real inbox</p>
      </CardShell>
    ) },
  { left: "58%", top: "14%", depth: 0.9, driftX: 28, drift: "animate-card-drift-b", dur: "7.5s", rock: true, mobile: true,
    node: (
      <EmailCard
        from="GitHub"
        subject="Your verification code"
        body="924-118 — expires in 10 minutes. Never shared with your real address."
        sheenDelay={1.5}
      />
    ) },
  { left: "34%", top: "18%", depth: 0.75, driftX: 12, drift: "animate-card-drift-c", dur: "5s",
    node: <SuccessCard /> },
  { left: "80%", top: "25%", depth: 1.3, driftX: 36, drift: "animate-card-drift-a", dur: "4.5s", mobile: true,
    node: <NotifCard /> },
  { left: "74%", top: "16%", depth: 1.35, driftX: 30, drift: "animate-card-drift-b", dur: "8s",
    node: <TagBadge label="1-hour TTL" /> },
  { left: "18%", top: "28%", depth: 1.2, driftX: -32, drift: "animate-card-drift-c", dur: "6.5s", rock: true, mobile: true,
    node: (
      <FeatureCard
        icon={Zap}
        iconAnim="animate-icon-pulse"
        title="One click, zero forms"
        text="A fresh private address instantly — no signup, no personal data."
        sheenDelay={3}
      />
    ) },
  { left: "66%", top: "40%", depth: 1.15, driftX: 26, drift: "animate-card-drift-a", dur: "7s", mobile: true,
    node: <AnalyticsCard /> },
  { left: "6%", top: "46%", depth: 0.8, driftX: -16, drift: "animate-card-drift-b", dur: "5.5s", mobile: true,
    node: <AvatarCard initials="BF" name="brave-falcon-42" tag="anonymous" /> },
  { left: "90%", top: "38%", depth: 1.05, driftX: 24, drift: "animate-card-drift-c", dur: "6s",
    node: <AvatarCard initials="QL" name="quiet-lynx-77" tag="no identity" small /> },
  { left: "47%", top: "52%", depth: 0.4, driftX: 0, drift: "animate-card-drift-b", dur: "8s", mobile: true,
    node: <PushBadge /> },
  { left: "30%", top: "56%", depth: 1.4, driftX: -38, drift: "animate-card-drift-a", dur: "4s",
    node: <TagBadge label="no signup" /> },
  { left: "10%", top: "66%", depth: 1.0, driftX: -26, drift: "animate-card-drift-c", dur: "7.5s", rock: true, mobile: true,
    node: (
      <FeatureCard
        icon={Timer}
        iconAnim="animate-icon-swing"
        title="The clock runs"
        text="Sixty minutes on the timer — the deadline does the cleanup."
        sheenDelay={6}
      />
    ) },
  { left: "32%", top: "72%", depth: 0.9, driftX: 18, drift: "animate-card-drift-b", dur: "6.5s", mobile: true,
    node: <SecurityCard /> },
  { left: "56%", top: "76%", depth: 1.25, driftX: -22, drift: "animate-card-drift-c", dur: "5s", rock: true,
    node: (
      <EmailCard
        from="Figma"
        subject="Confirm your email address"
        body="One click and you're in. This inbox self-destructs either way."
        sheenDelay={8}
      />
    ) },
  { left: "82%", top: "64%", depth: 0.7, driftX: 20, drift: "animate-card-drift-a", dur: "8s", mobile: true,
    node: (
      <FeatureCard
        icon={RefreshCcw}
        iconAnim="animate-icon-spin"
        title="Vanish & repeat"
        text="Everything wiped without a trace. A new identity is one click away."
        sheenDelay={9.5}
      />
    ) },
];

function FloatingCard({
  card,
  index,
  progress,
}: {
  card: CardDef;
  index: number;
  progress: MotionValue<number>;
}) {
  const y = useTransform(progress, [0, 1], [0, -220 * card.depth]);
  const x = useTransform(progress, [0, 1], [0, card.driftX]);
  const entryRotate = ((index * 37) % 13) - 6; // deterministic -6..6

  return (
    <motion.div
      className="absolute"
      style={{ left: card.left, top: card.top, y, x, zIndex: Math.round(card.depth * 10) }}
    >
      <motion.div
        initial={{ opacity: 0, y: 180, scale: 0.9, rotate: entryRotate, filter: "blur(8px)" }}
        whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0, filter: "blur(0px)" }}
        viewport={inView}
        transition={{ duration: 0.9, delay: 0.35 + index * 0.12, ease: EASE }}
      >
        <div className={card.drift} style={{ animationDuration: card.dur }}>
          <div className={card.rock ? "animate-card-rock" : ""}>
            <div className="relative">
              <span
                aria-hidden
                className="animate-glow-breathe pointer-events-none absolute -inset-3 rounded-[2rem] bg-violet-600/25 blur-2xl"
                style={{ animationDelay: `${index * 0.6}s` }}
              />
              <Tilt lift={10} scale={1.03} max={8}>
                {card.node}
              </Tilt>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Upgrade() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const headY = useTransform(scrollYProgress, [0, 1], [26, -50]);
  const exitOpacity = useTransform(scrollYProgress, [0.72, 0.96], [1, 0]);

  return (
    <section id="how" ref={sectionRef} className="relative bg-black md:h-[190vh]">
      <motion.div
        style={{ opacity: exitOpacity }}
        className="relative py-24 md:sticky md:top-0 md:h-dvh md:py-0"
      >
        {/* Desktop Oversized background typography */}
        <div className="relative hidden md:flex h-full flex-col justify-center px-[4vw]">
          <motion.h2
            initial={{ opacity: 0, scale: 0.96, filter: "blur(10px)" }}
            whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            viewport={inView}
            transition={{ duration: 1, ease: EASE }}
            style={{ y: headY }}
            className="whitespace-nowrap text-[clamp(3.5rem,10.5vw,11rem)] font-medium leading-none tracking-tight text-white"
          >
            Upgrade Your
          </motion.h2>
          <motion.span
            initial={{ opacity: 0, filter: "blur(8px)" }}
            whileInView={{ opacity: 0.8, filter: "blur(0px)" }}
            viewport={inView}
            transition={{ duration: 1, delay: 0.35, ease: EASE }}
            style={{ y: headY }}
            className="pointer-events-none absolute right-[5%] top-[54%] font-normal italic text-zinc-600 font-[family-name:var(--font-playfair)] text-[clamp(3rem,9.5vw,10rem)] leading-none"
          >
            Inbox
          </motion.span>
        </div>

        {/* Floating cards — desktop scatter */}
        <div className="absolute inset-0 hidden md:block">
          {CARDS.map((card, i) => (
            <FloatingCard key={i} card={card} index={i} progress={scrollYProgress} />
          ))}
        </div>

        {/* Mobile Layout — Unified Dark Violet & Zinc Hub */}
        <div className="flex flex-col gap-6 px-5 py-8 md:hidden">
          {/* Mobile Header */}
          <motion.div
            initial={{ opacity: 0, y: 28, filter: "blur(8px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={inView}
            transition={{ duration: 0.7, ease: EASE }}
            className="text-center"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-violet-300">
              <Zap size="0.75rem" /> Next-Gen Privacy
            </span>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-white font-[family-name:var(--font-space-grotesk)]">
              Upgrade Your <span className="text-violet-400 font-normal italic font-[family-name:var(--font-playfair)]">Inbox</span>
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400 max-w-xs mx-auto">
              Stop exposing your primary email address to data leaks, spam, and trackers.
            </p>
          </motion.div>

          {/* Glassmorphic Comparison Card */}
          <motion.div
            initial={{ opacity: 0, y: 32, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={inView}
            transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
            className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#141118]/90 p-5 shadow-2xl backdrop-blur-xl"
          >
            <div className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-violet-600/15 blur-2xl" />

            <div className="space-y-3">
              {/* Permanent Email (Exposed) */}
              <div className="relative rounded-2xl border border-white/10 bg-[#0a0a0c] p-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[10px] text-zinc-400">✕</span>
                    Permanent Email
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[9px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Exposed
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-zinc-500">
                  Breached in data leaks, tracked across sites, and permanently spammed.
                </p>
              </div>

              {/* Tmp Mail (Protected) */}
              <div className="relative rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-violet-400 text-zinc-950 font-bold text-[10px]">✓</span>
                    Tmp Mail Inbox
                  </span>
                  <span className="rounded-full border border-violet-400/30 bg-violet-500/20 px-2 py-0.5 text-[9px] font-semibold text-violet-300 uppercase tracking-wider">
                    Protected
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-violet-200/80">
                  Single-use disposable address. All mail and server logs self-destruct after 60 mins.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Unified Bento Stats Grid */}
          <motion.div
            initial={{ opacity: 0, y: 32, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={inView}
            transition={{ duration: 0.8, delay: 0.25, ease: EASE }}
            className="grid grid-cols-2 gap-3"
          >
            {/* Card 1 */}
            <div className="rounded-2xl border border-white/10 bg-[#141118]/90 p-4">
              <span className="text-xs font-mono font-medium text-violet-400 uppercase tracking-wider block mb-1">
                Privacy
              </span>
              <p className="text-2xl font-bold tracking-tight text-white font-mono">100%</p>
              <p className="text-[11px] text-zinc-500 mt-1">Anonymous</p>
            </div>

            {/* Card 2 */}
            <div className="rounded-2xl border border-white/10 bg-[#141118]/90 p-4">
              <span className="text-xs font-mono font-medium text-violet-400 uppercase tracking-wider block mb-1">
                Duration
              </span>
              <p className="text-2xl font-bold tracking-tight text-violet-300 font-mono">60 Min</p>
              <p className="text-[11px] text-zinc-500 mt-1">Auto-Purging</p>
            </div>

            {/* Card 3 */}
            <div className="rounded-2xl border border-white/10 bg-[#141118]/90 p-4">
              <span className="text-xs font-mono font-medium text-violet-400 uppercase tracking-wider block mb-1">
                Speed
              </span>
              <p className="text-2xl font-bold tracking-tight text-white font-mono">&lt; 1 sec</p>
              <p className="text-[11px] text-zinc-500 mt-1">OTP Delivery</p>
            </div>

            {/* Card 4 */}
            <div className="rounded-2xl border border-white/10 bg-[#141118]/90 p-4">
              <span className="text-xs font-mono font-medium text-violet-400 uppercase tracking-wider block mb-1">
                Security
              </span>
              <p className="text-2xl font-bold tracking-tight text-violet-300 font-mono">0</p>
              <p className="text-[11px] text-zinc-500 mt-1">Logs Retained</p>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
