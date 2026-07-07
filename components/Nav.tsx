"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { site } from "@/lib/site";
import { smoothScrollToHash } from "@/lib/smoothScroll";

const onAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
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
  return (
    <motion.header
      initial={{ opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-4 z-50 flex justify-center px-4"
    >
      <motion.nav
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.25 } } }}
        className="flex items-center gap-1 rounded-full border border-white/15 bg-white/10 p-1.5 pl-3 backdrop-blur-xl shadow-lg shadow-black/20"
      >
        <motion.a
          variants={item}
          href="#top"
          onClick={(e) => onAnchorClick(e, "#top")}
          className="flex items-center gap-2 pr-2"
        >
          <Image
            src="/logo-white.png"
            alt="Tmp Mail logo"
            width={22}
            height={26}
            className="h-[1.625rem] w-auto"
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
        <motion.a
          variants={item}
          href={site.webApp}
          className="ml-1 rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-900 transition-colors hover:bg-violet-100"
        >
          Open App
        </motion.a>
      </motion.nav>
    </motion.header>
  );
}
