"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion";
import { site } from "@/lib/site";

export default function Footer() {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(0);

  // Dolly-out: the footer starts slightly zoomed-in and settles to
  // scale 1 as it scrolls into view.
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      setVisible(Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.85))));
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

  return (
    <footer ref={ref} className="relative overflow-hidden bg-black pt-24 md:pt-32">
      <div
        style={{
          transform: `scale(${1.07 - 0.07 * visible})`,
          transformOrigin: "center top",
        }}
      >
        <div className="mx-auto max-w-[88rem] px-6 md:px-12">
          {/* Contact block left, CTA block right */}
          <div className="flex flex-col gap-14 md:flex-row md:items-start md:justify-between">
            <div>
              <Reveal>
                <p className="text-sm text-zinc-500">Own your inbox</p>
              </Reveal>
              <Reveal delay={100}>
                <a
                  href={`mailto:${site.email}`}
                  className="mt-3 block text-3xl font-medium tracking-tight text-white transition-colors hover:text-violet-300 md:text-5xl"
                >
                  {site.email}
                </a>
              </Reveal>
              <Reveal delay={220}>
                <nav className="mt-10 flex flex-wrap gap-x-10 gap-y-3 text-sm text-zinc-500">
                  <a href="#how" className="transition-colors hover:text-white">
                    How it works
                  </a>
                  <a href="#features" className="transition-colors hover:text-white">
                    Features
                  </a>
                  <a href="#apps" className="transition-colors hover:text-white">
                    Get the app
                  </a>
                  <a
                    href={site.kofi}
                    target="_blank"
                    rel="noreferrer"
                    className="transition-colors hover:text-white"
                  >
                    Buy me a coffee
                  </a>
                </nav>
              </Reveal>
            </div>

            <Reveal delay={150}>
              <div>
                <h3 className="text-lg font-semibold text-white">Upgrade your inbox</h3>
                <p className="mt-1 max-w-[220px] text-sm leading-relaxed text-zinc-400">
                  Free forever — no signup, gone in an hour
                </p>
                <a
                  href={site.webApp}
                  className="animate-cta-pulse group mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-950 transition-colors hover:bg-violet-100"
                >
                  Open Web App
                  <ArrowUpRight
                    size={15}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </a>
              </div>
            </Reveal>
          </div>

          {/* Socials spread edge to edge */}
          <Reveal delay={300}>
            <nav className="mt-24 flex flex-wrap justify-between gap-6 text-sm font-medium text-zinc-200 md:mt-32 md:text-base">
              {site.socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-violet-300"
                >
                  {s.label}
                </a>
              ))}
            </nav>
          </Reveal>
        </div>

        {/* Giant wordmark over the glowing band */}
        <div className="relative mt-12 md:mt-16">
          {/* Violet-blue glow band */}
          <div className="absolute inset-x-0 bottom-0 h-[75%]">
            <div className="absolute inset-0 bg-[radial-gradient(70%_120%_at_50%_100%,#6d28d9_0%,#4338ca_40%,transparent_75%)]" />
            <div className="absolute inset-x-[15%] bottom-[-40%] h-[80%] rounded-full bg-violet-500/50 blur-[90px]" />
          </div>

          <Reveal from="scale">
            <p className="animate-glow-fade relative select-none whitespace-nowrap text-center font-semibold uppercase leading-none tracking-tight text-white text-[clamp(3rem,11.5vw,12.5rem)]">
              tmp&nbsp;mail
            </p>
          </Reveal>

          {/* Legal bar over the band */}
          <div className="relative mx-auto flex max-w-[88rem] flex-wrap items-center justify-between gap-4 px-6 pb-6 pt-8 text-xs text-white/70 md:px-12">
            <p>© 2026 Tmp Mail. All rights reserved.</p>
            <nav className="flex gap-8">
              <a href={site.privacy} className="transition-colors hover:text-white">
                Privacy policy
              </a>
              <a href={site.terms} className="transition-colors hover:text-white">
                Terms and conditions
              </a>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
