"use client";

import { motion, type MotionValue } from "framer-motion";

type Orb = {
  left: string;
  top: string;
  size: number;
  dx: number;
  dy: number;
  scale: number;
  duration: number;
};

const ORBS: Orb[] = [
  { left: "12%", top: "18%", size: 420, dx: 70, dy: -50, scale: 1.15, duration: 16 },
  { left: "82%", top: "12%", size: 360, dx: -55, dy: 45, scale: 1.12, duration: 21 },
  { left: "8%", top: "72%", size: 380, dx: 50, dy: 55, scale: 1.16, duration: 18 },
  { left: "88%", top: "70%", size: 440, dx: -65, dy: -45, scale: 1.1, duration: 23 },
  { left: "50%", top: "8%", size: 320, dx: 40, dy: 60, scale: 1.14, duration: 15 },
  { left: "48%", top: "92%", size: 400, dx: -45, dy: -55, scale: 1.12, duration: 20 },
];

export default function FloatingOrbs({
  parallaxX,
  parallaxY,
}: {
  parallaxX: MotionValue<number>;
  parallaxY: MotionValue<number>;
}) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {ORBS.map((o, i) => (
        <div
          key={i}
          className="animate-nf-orb-drift absolute -translate-x-1/2 -translate-y-1/2"
          style={{
            left: o.left,
            top: o.top,
            animationDuration: `${o.duration}s`,
            ["--dx" as string]: `${o.dx}px`,
            ["--dy" as string]: `${o.dy}px`,
            ["--s" as string]: o.scale,
          }}
        >
          <motion.div style={{ x: parallaxX, y: parallaxY }}>
            <div
              className="rounded-full bg-white/[0.09] blur-[3.4375rem]"
              style={{ width: o.size, height: o.size }}
            />
          </motion.div>
        </div>
      ))}
    </div>
  );
}
