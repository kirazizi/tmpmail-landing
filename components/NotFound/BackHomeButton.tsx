"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const MotionLink = motion.create(Link);

export default function BackHomeButton() {
  return (
    <MotionLink
      href="/"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{
        scale: 1.05,
        y: -4,
        boxShadow: "0 12px 45px -8px rgba(255,255,255,0.55)",
      }}
      whileTap={{ scale: 0.97 }}
      className="inline-flex items-center gap-2 rounded-[16px] bg-white/90 px-[34px] py-[14px] text-sm font-semibold text-zinc-900 shadow-[0_8px_30px_-8px_rgba(255,255,255,0.35)] backdrop-blur-md transition-shadow duration-300"
    >
      <ArrowLeft size="1rem" />
      Back to Home
    </MotionLink>
  );
}
