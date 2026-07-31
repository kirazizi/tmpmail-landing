"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";
import { smoothScrollToHash } from "@/lib/smoothScroll";

const onAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
  e.preventDefault();
  smoothScrollToHash(href);
};

const EASE = [0.22, 1, 0.36, 1] as const;
const inView = { once: true, margin: "-10%" as const };

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.35'/%3E%3C/svg%3E\")";

const NAV_LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#apps", label: "Get the app" },
  { href: site.kofi, label: "Buy me a coffee", external: true },
];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function Footer() {
  // Cursor parallax — layers drift at different speeds.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 50, damping: 20 });
  const smy = useSpring(my, { stiffness: 50, damping: 20 });
  const glowX = useTransform(smx, (v) => v * 44);
  const glowY = useTransform(smy, (v) => v * 30);
  const logoX = useTransform(smx, (v) => v * 16);
  const ctaX = useTransform(smx, (v) => v * 10);
  const textX = useTransform(smx, (v) => v * 6);

  return (
    <footer
      className="relative overflow-hidden bg-black"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onMouseLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      {/* Evolving background: breathing glows, drifting light, noise */}
      <motion.div
        style={{ x: glowX, y: glowY }}
        className="pointer-events-none absolute inset-0"
      >
        <div className="animate-ambient absolute left-1/2 top-[72%] h-[32.5rem] w-[56.25rem] rounded-full bg-violet-600/15 blur-[9.375rem]" />
        <div className="animate-drift absolute right-[8%] top-[15%] h-64 w-64 rounded-full bg-fuchsia-600/10 blur-[6.25rem]" />
        <div
          className="animate-drift absolute left-[6%] top-[38%] h-56 w-56 rounded-full bg-indigo-600/10 blur-[5.625rem]"
          style={{ animationDelay: "-8s" }}
        />
      </motion.div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-overlay"
        style={{ backgroundImage: NOISE }}
      />

      {/* Cross-fade + rise entrance for the whole footer */}
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={inView}
        transition={{ duration: 1, ease: EASE }}
        className="relative"
      >
        <div className="mx-auto max-w-[88rem] px-6 pt-24 md:px-12 md:pt-32">
          {/* Contact block left, CTA panel right */}
          <div className="flex flex-col gap-14 md:flex-row md:items-start md:justify-between">
            <motion.div style={{ x: textX }}>
              <motion.div
                initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={inView}
                transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
              >
                <p className="text-sm uppercase tracking-[0.25em] text-zinc-500">
                  Own your inbox
                </p>
                <a
                  href={`mailto:${site.email}`}
                  className="group relative mt-3 inline-block overflow-hidden text-3xl font-medium tracking-tight text-white transition-colors hover:text-violet-300 md:text-5xl"
                >
                  <span
                    aria-hidden
                    className="animate-sheen pointer-events-none absolute inset-y-0 left-1/4 w-1/2 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent"
                    style={{ animationDelay: "3s" }}
                  />
                  {site.email}
                </a>
              </motion.div>

              <motion.nav
                aria-label="Footer Navigation"
                variants={stagger}
                initial="hidden"
                whileInView="show"
                viewport={inView}
                transition={{ delayChildren: 0.45 }}
                className="mt-10 flex flex-wrap gap-x-10 gap-y-3 text-sm text-zinc-500"
              >
                {NAV_LINKS.map((l) => (
                  <motion.a
                    key={l.label}
                    variants={fadeUp}
                    href={l.href}
                    onClick={(e) => !l.external && onAnchorClick(e, l.href)}
                    {...(l.external ? { target: "_blank", rel: "noreferrer" } : {})}
                    className="nav-link transition-[color,transform] duration-300 hover:-translate-y-0.5 hover:text-white"
                  >
                    {l.label}
                  </motion.a>
                ))}
              </motion.nav>
            </motion.div>

            {/* CTA panel — springs in from the right */}
            <motion.div style={{ x: ctaX }}>
              <motion.div
                initial={{ opacity: 0, x: 80 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={inView}
                transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.7 }}
                className="rounded-3xl border border-white/10 bg-white/[0.08] p-7 md:bg-white/[0.04] md:backdrop-blur-md"
              >
                <h3 className="text-lg font-semibold text-white">Upgrade your inbox</h3>
                <p className="mt-1 max-w-[13.75rem] text-sm leading-relaxed text-zinc-400">
                  Free forever — no signup, gone in an hour
                </p>
                <motion.a
                  href={site.webApp}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={inView}
                  animate={{ scale: [1, 1.05, 1] }}
                  whileHover={{ y: -4, scale: 1.03 }}
                  transition={{
                    duration: 0.5,
                    delay: 1.0,
                    ease: EASE,
                    scale: { delay: 1.9, duration: 0.9, ease: "easeInOut" },
                  }}
                  className="group mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-950 shadow-md transition-[background-color,box-shadow] hover:bg-violet-100 hover:shadow-[0_12px_35px_-5px_rgba(255,255,255,0.35)]"
                >
                  Open Web App
                  <ArrowUpRight
                    size="0.9375rem"
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </motion.a>
              </motion.div>
            </motion.div>
          </div>

        </div>

        {/* Giant wordmark over the glowing band */}
        <div className="relative mt-24 md:mt-36">
          <motion.div style={{ x: logoX }} className="pointer-events-none absolute inset-x-0 bottom-0 h-[75%]">
            <div className="absolute inset-0 bg-[radial-gradient(70%_120%_at_50%_100%,#6d28d9_0%,#4338ca_40%,transparent_75%)]" />
            <div className="animate-glow-breathe absolute inset-x-[15%] bottom-[-40%] h-[80%] rounded-full bg-violet-500/50 blur-[5.625rem]" />
          </motion.div>

          <motion.div
            style={{ x: logoX }}
            initial={{ opacity: 0, scale: 0.96, filter: "blur(12px)" }}
            whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            viewport={inView}
            transition={{ duration: 1.5, delay: 0.2, ease: EASE }}
            className="relative"
          >
            <p className="animate-glow-fade select-none whitespace-nowrap text-center leading-none">
              <span className="animate-text-gradient bg-gradient-to-r from-white via-violet-200 to-white bg-clip-text font-semibold uppercase tracking-tight text-transparent font-[family-name:var(--font-space-grotesk)] text-[clamp(3rem,15vw,13rem)]">
                tmp&nbsp;mail
              </span>
            </p>
          </motion.div>

          {/* Legal bar over the band */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={inView}
            transition={{ duration: 0.8, delay: 1.2 }}
            className="relative mx-auto flex max-w-[88rem] flex-wrap items-center justify-between gap-4 px-6 pb-6 pt-8 text-xs text-white/70 md:px-12"
          >
            <p>© 2026 Tmp Mail. All rights reserved.</p>
            <nav aria-label="Legal Navigation" className="flex gap-8">
              <a href={site.privacy} className="transition-colors hover:text-white">
                Privacy policy
              </a>
              <a href={site.terms} className="transition-colors hover:text-white">
                Terms and conditions
              </a>
            </nav>
          </motion.div>
        </div>
      </motion.div>
    </footer>
  );
}
