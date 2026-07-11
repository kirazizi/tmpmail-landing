"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, EyeOff, Mail } from "lucide-react";
import IconBadge from "@/components/IconBadge";
import ScrollText from "@/components/ScrollText";
import WavyBackground from "@/components/WavyBackground";

/** Linear ramp: 0 before `from`, 1 after `to`. */
const ramp = (p: number, from: number, to: number) =>
  Math.min(1, Math.max(0, (p - from) / (to - from)));

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => t * t * (3 - 2 * t);

type Slot = { x: number; y: number; w: number; h: number };

const LETTERS_A = "Inbox".split("");
const LETTERS_B = "Vanish".split("");

// Intro choreography (ms after the section becomes visible).
const LINE1_DELAY = 0;
const LETTERS_DELAY = 450;
const LETTER_STAGGER = 70;
const LINE3_DELAY = 900;
const BADGE_DELAYS = [900, 1400, 1900];
// Last badge finishes opening ~700ms after its delay starts.
const INTRO_TOTAL = 2600;

export default function Statement() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const slotARef = useRef<HTMLSpanElement | null>(null); // badge slot in the headline
  const slotBRef = useRef<HTMLSpanElement | null>(null); // badge slot next to big "Trace"
  const wordARef = useRef<HTMLSpanElement | null>(null); // "Trace" word in the headline
  const wordBRef = useRef<HTMLSpanElement | null>(null); // big "Trace" word bottom-right
  const [p, setP] = useState(0);
  const [started, setStarted] = useState(false);
  const [slots, setSlots] = useState<{ a: Slot; b: Slot; wA: Slot; wB: Slot } | null>(
    null
  );

  // Autoplay trigger: the intro runs on arrival, no scrolling needed.
  // Replays if you leave upward and come back.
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

  // Hold the page still while the intro plays so it can't be skipped:
  // block wheel/touch/keyboard scrolling and settle the scene into frame,
  // then release once the last badge has opened.
  useEffect(() => {
    if (!started) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Desktop-only: blocking touchmove fights native mobile scrolling and
    // can leave the page feeling stuck.
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const section = sectionRef.current;
    if (section) {
      window.scrollTo({
        top: section.getBoundingClientRect().top + window.scrollY,
        behavior: "smooth",
      });
    }

    const block = (e: Event) => e.preventDefault();
    const blockKeys = (e: KeyboardEvent) => {
      if ([" ", "ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(e.key)) {
        e.preventDefault();
      }
    };
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", blockKeys);

    const release = () => {
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", blockKeys);
    };
    const id = setTimeout(release, INTRO_TOTAL);
    return () => {
      clearTimeout(id);
      release();
    };
  }, [started]);

  useEffect(() => {
    let frame = 0;

    const toSlot = (r: DOMRect, host: DOMRect): Slot => ({
      x: r.left - host.left,
      y: r.top - host.top,
      w: r.width,
      h: r.height,
    });

    const measure = () => {
      const el = sectionRef.current;
      const host = stickyRef.current;
      if (!el || !host) return;
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      setP(Math.min(1, Math.max(0, -el.getBoundingClientRect().top / total)));

      // The pill itself is IconBadge's root element (skip the wrapper's margins).
      const pillA = slotARef.current?.firstElementChild;
      const pillB = slotBRef.current;
      const wordA = wordARef.current;
      const wordB = wordBRef.current;
      if (pillA && pillB && wordA && wordB) {
        const hostRect = host.getBoundingClientRect();
        setSlots({
          a: toSlot(pillA.getBoundingClientRect(), hostRect),
          b: toSlot(pillB.getBoundingClientRect(), hostRect),
          wA: toSlot(wordA.getBoundingClientRect(), hostRect),
          wB: toSlot(wordB.getBoundingClientRect(), hostRect),
        });
      }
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

  // The intro is time-driven; scrolling drives only the handoff:
  // headline fades up and out while the third badge detaches and flies to
  // the bottom-right "Trace" slot, then the paragraph lights up word by word.
  const headlineOut = ramp(p, 0.08, 0.2);
  const phaseB = ramp(p, 0.18, 0.32);
  const textProgress = ramp(p, 0.3, 0.85);

  const t = easeInOut(ramp(p, 0.08, 0.32)); // flight spans the handover
  const flying = t > 0.001 && slots !== null;
  const flightDone = t >= 0.999;

  // Cross-fade out: the whole scene blurs and dims at the very end,
  // handing off to the floating-cards section below.
  const sceneOut = ramp(p, 0.9, 1);

  const lineStyle = (delay: number, hidden: string) => ({
    opacity: started ? 1 : 0,
    transform: started ? "none" : hidden,
    transitionDelay: started ? `${delay}ms` : "0ms",
  });

  return (
    <section id="statement" ref={sectionRef} className="relative h-[220vh] bg-black">
      <div
        ref={stickyRef}
        className="sticky top-0 h-dvh overflow-hidden"
        style={{
          opacity: 1 - 0.7 * sceneOut,
          filter: sceneOut > 0 ? `blur(${8 * sceneOut}px)` : "none",
        }}
      >
        {/* Glow bridging the hero's bottom edge into this section */}
        <div className="pointer-events-none absolute -top-10 left-1/2 h-48 w-[70%] -translate-x-1/2 rounded-full bg-violet-600/15 blur-[6.875rem]" />

        <WavyBackground className="absolute -top-40 -right-40 hidden h-[35rem] w-[35rem] md:block" />
        <WavyBackground className="absolute -bottom-40 -left-40 hidden h-[35rem] w-[35rem] rotate-180 md:block" />

        {/* Phase A — headline, plays on arrival */}
        <div
          className="relative z-[1] flex h-full flex-col justify-center px-6 md:px-10"
          style={{
            opacity: 1 - headlineOut,
            transform: `translateY(${headlineOut * -60}px)`,
            pointerEvents: headlineOut > 0.5 ? "none" : "auto",
          }}
        >
          <div className="mx-auto flex w-full max-w-5xl flex-col items-start gap-3 md:gap-6 text-[clamp(2.25rem,7.5vw,5.25rem)] font-medium leading-[1.05] tracking-tight text-white [text-shadow:0_0_28px_rgba(196,181,253,0.28)]">
            {/* Line 1 — slides in from the left */}
            <div
              style={lineStyle(LINE1_DELAY, "translateX(-80px)")}
              className="ml-[6%] flex items-center gap-3 md:gap-4 transition-all duration-700 ease-out"
            >
              <span>Own</span>
              <IconBadge open={started} delay={BADGE_DELAYS[0]}>
                <Mail size="1.25rem" />
              </IconBadge>
              <span>Your</span>
            </div>

            {/* Line 2 — letter-by-letter reveal */}
            <div className="ml-[28%] flex items-center gap-3 md:gap-4">
              <span aria-label="Inbox">
                {LETTERS_A.map((ch, i) => (
                  <span
                    key={i}
                    aria-hidden
                    className="transition-opacity duration-300"
                    style={{
                      opacity: started ? 1 : 0,
                      transitionDelay: started
                        ? `${LETTERS_DELAY + i * LETTER_STAGGER}ms`
                        : "0ms",
                    }}
                  >
                    {ch}
                  </span>
                ))}
              </span>
              <IconBadge open={started} delay={BADGE_DELAYS[1]}>
                <Clock size="1.25rem" />
              </IconBadge>
              <span
                aria-label="Vanish"
                className="font-normal italic text-zinc-500 font-[family-name:var(--font-playfair)]"
              >
                {LETTERS_B.map((ch, i) => (
                  <span
                    key={i}
                    aria-hidden
                    className="transition-opacity duration-300"
                    style={{
                      opacity: started ? 1 : 0,
                      transitionDelay: started
                        ? `${LETTERS_DELAY + (LETTERS_A.length + i) * LETTER_STAGGER}ms`
                        : "0ms",
                    }}
                  >
                    {ch}
                  </span>
                ))}
              </span>
            </div>

            {/* Line 3 — slides up from the bottom */}
            <div
              style={lineStyle(LINE3_DELAY, "translateY(70px)")}
              className="ml-[12%] flex items-center gap-3 md:gap-4 transition-all duration-700 ease-out"
            >
              <span>Every</span>
              {/* Hidden once the flying badge takes over */}
              <span
                ref={slotARef}
                className="inline-flex"
                style={{ opacity: flying ? 0 : 1 }}
              >
                <IconBadge open={started} delay={BADGE_DELAYS[2]}>
                  <EyeOff size="1.25rem" />
                </IconBadge>
              </span>
              <span ref={wordARef} style={{ opacity: flying ? 0 : 1 }}>
                Trace
              </span>
            </div>
          </div>
        </div>

        {/* Phase B — paragraph above, the flown badge + word bottom-right */}
        <div
          className="absolute inset-0 z-[2]"
          style={{
            opacity: phaseB,
            pointerEvents: phaseB > 0.5 ? "auto" : "none",
          }}
        >
          <div className="mx-auto flex h-full max-w-6xl flex-col justify-between px-6 pb-20 pt-32 md:pb-28 md:pt-40">
            <ScrollText
              progress={textProgress}
              text="Your inbox doesn't need to remember you — Tmp Mail makes sure it can't. One click creates a private address, every message lands in real time, and when the hour is up the address, the messages and every trace of you are gone. No account ever existed. Nothing left to leak, sell or subpoena."
              className="max-w-3xl text-xl font-medium leading-relaxed md:text-3xl"
            />
            <div className="flex items-center gap-5 self-end md:gap-7">
              {/* Landing slots — the flying badge and word park exactly here */}
              <span ref={slotBRef} className="inline-flex h-20 w-20 md:h-28 md:w-28" />
              <span
                ref={wordBRef}
                className="text-6xl font-medium leading-none tracking-tight text-white md:text-8xl"
                style={{ opacity: flying && !flightDone ? 0 : 1 }}
              >
                Trace
              </span>
            </div>
          </div>
        </div>

        {/* The word "Trace", flying and scaling from headline to bottom-right */}
        {flying && !flightDone && slots && (
          <div
            className="pointer-events-none absolute z-[3] origin-top-left"
            style={{
              left: lerp(slots.wA.x, slots.wB.x, t),
              top: lerp(slots.wA.y, slots.wB.y, t),
              transform: `scale(${lerp(
                slots.wA.h / Math.max(1, slots.wB.h),
                1,
                t
              )})`,
            }}
          >
            <span className="block text-6xl font-medium leading-none tracking-tight text-white md:text-8xl">
              Trace
            </span>
          </div>
        )}

        {/* The shared badge, flying from its headline slot to the "Trace" slot */}
        {flying && slots && (
          <div
            className="pointer-events-none absolute z-[3]"
            style={{
              left: lerp(slots.a.x, slots.b.x, t),
              top: lerp(slots.a.y, slots.b.y, t),
              width: lerp(slots.a.w, slots.b.w, t),
              height: lerp(slots.a.h, slots.b.h, t),
            }}
          >
            <span
              className="relative flex h-full w-full items-center justify-center border border-violet-400/40 bg-white/5 shadow-[0_0_30px_-6px_rgba(167,139,250,0.65)]"
              style={{ borderRadius: `${lerp(1, 1.75, t)}rem` }}
            >
              <span
                className="absolute inset-0 bg-violet-500/10 blur-md"
                style={{ borderRadius: "inherit" }}
              />
              <EyeOff
                className="relative text-violet-200"
                style={{
                  width: `${lerp(1.25, 2.125, t)}rem`,
                  height: `${lerp(1.25, 2.125, t)}rem`,
                }}
              />
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
