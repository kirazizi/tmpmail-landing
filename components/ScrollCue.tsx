"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";

export default function ScrollCue({ target }: { target: string }) {
  const [opacity, setOpacity] = useState(1);

  useEffect(() => {
    const onScroll = () => {
      setOpacity(Math.max(0, 1 - window.scrollY / 240));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <a
      href={`#${target}`}
      style={{ opacity }}
      className="absolute inset-x-0 bottom-6 z-[1] flex flex-col items-center gap-1.5 text-violet-200/70 transition-opacity hover:text-white"
    >
      <span className="text-[11px] uppercase tracking-[0.2em]">Scroll</span>
      <ChevronDown size="1.125rem" className="animate-bounce" />
    </a>
  );
}
