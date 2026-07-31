"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { site } from "@/lib/site";
import { smoothScrollToHash } from "@/lib/smoothScroll";

const onAnchorClick = (
  e: React.MouseEvent<HTMLAnchorElement>,
  href: string,
  after?: () => void
) => {
  after?.();
  if (!href.startsWith("#")) return;
  e.preventDefault();
  smoothScrollToHash(href);
};

const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#apps", label: "Get the app" },
];

const item = {
  hidden: { opacity: 0, y: -10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export default function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <motion.header
      initial={{ opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-4 z-50 flex flex-col items-center px-4"
    >
      <motion.nav
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.25 } } }}
        className="flex items-center gap-1 rounded-full border border-white/15 bg-black/40 p-1.5 pl-3 shadow-lg shadow-black/20 md:bg-white/10 md:backdrop-blur-xl"
      >
        <motion.a
          variants={item}
          href="#top"
          onClick={(e) => onAnchorClick(e, "#top", () => setOpen(false))}
          className="flex items-center gap-2 pr-2"
        >
          <Image
            src="/logo-white.png"
            alt="Tmp Mail logo"
            width={22}
            height={26}
            className="h-[1.625rem] w-auto"
            priority
          />
        </motion.a>
        {LINKS.map((link) => (
          <motion.a
            key={link.href}
            variants={item}
            href={link.href}
            onClick={(e) => onAnchorClick(e, link.href)}
            className="nav-link hidden sm:block rounded-full px-4 py-2 text-sm text-white/70 transition-colors duration-300 hover:text-white"
          >
            {link.label}
          </motion.a>
        ))}
        <motion.button
          variants={item}
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition-colors hover:text-white sm:hidden"
        >
          {open ? <X size="1.125rem" /> : <Menu size="1.125rem" />}
        </motion.button>
        <motion.a
          variants={item}
          href={site.webApp}
          className="ml-1 rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-900 transition-colors hover:bg-violet-100"
        >
          Open App
        </motion.a>
      </motion.nav>

      {/* Mobile dropdown — the section links hidden from the pill above */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-2 flex w-[calc(100vw-2rem)] max-w-xs flex-col overflow-hidden rounded-2xl border border-white/15 bg-black/90 p-1.5 shadow-lg shadow-black/30 sm:hidden"
          >
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => onAnchorClick(e, link.href, () => setOpen(false))}
                className="rounded-xl px-4 py-3 text-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
