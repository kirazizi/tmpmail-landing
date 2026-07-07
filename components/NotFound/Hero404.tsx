"use client";

import { motion, type MotionValue } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;
const DIGITS = ["4", "0", "4"];

const digitClass = (i: number, variant: "main" | "ghost") =>
  [
    "select-none font-black leading-[0.85] text-[clamp(11.25rem,24vw,26.25rem)]",
    i > 0 && "-ml-[0.1em]",
    i === 1 && "-translate-y-[0.06em]",
    variant === "main"
      ? "text-white [text-shadow:0_0_60px_rgba(255,255,255,0.35),0_0_130px_rgba(255,255,255,0.15)]"
      : "text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.35)]",
  ]
    .filter(Boolean)
    .join(" ");

function GhostLayer({
  variant,
  ox,
  oy,
  parallaxX,
  parallaxY,
  delay,
}: {
  variant: "a" | "b";
  ox: number;
  oy: number;
  parallaxX: MotionValue<number>;
  parallaxY: MotionValue<number>;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2, delay, ease: EASE }}
      className="absolute inset-0 z-0 flex items-baseline justify-center"
    >
      <div
        className={variant === "a" ? "animate-nf-float-outline-a" : "animate-nf-float-outline-b"}
        style={{ ["--ox" as string]: `${ox}px`, ["--oy" as string]: `${oy}px` }}
      >
        <motion.div style={{ x: parallaxX, y: parallaxY }} className="flex items-baseline">
          {DIGITS.map((d, i) => (
            <span key={i} className={digitClass(i, "ghost")}>
              {d}
            </span>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}

export default function Hero404({
  parallaxX,
  parallaxY,
  mainX,
  mainY,
}: {
  parallaxX: MotionValue<number>;
  parallaxY: MotionValue<number>;
  mainX: MotionValue<number>;
  mainY: MotionValue<number>;
}) {
  return (
    <div className="relative flex items-baseline justify-center">
      <GhostLayer variant="a" ox={-14} oy={-10} parallaxX={parallaxX} parallaxY={parallaxY} delay={0.25} />
      <GhostLayer variant="b" ox={16} oy={12} parallaxX={parallaxX} parallaxY={parallaxY} delay={0.4} />

      {/* Main "404" — entrance once, then a gentle perpetual float. Stays stationary to mouse. */}
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, ease: EASE }}
        className="relative z-10"
      >
        <motion.div style={{ x: mainX, y: mainY }}>
          <div className="animate-nf-float-404 flex items-baseline justify-center">
            {DIGITS.map((d, i) => (
              <span key={i} className={digitClass(i, "main")}>
                {d}
              </span>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
