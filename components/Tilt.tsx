"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import type { ReactNode } from "react";

type TiltProps = {
  children: ReactNode;
  /** How far the element lifts on hover, in px. */
  lift?: number;
  /** Scale applied while hovered. */
  scale?: number;
  /** Maximum tilt angle in degrees. */
  max?: number;
};

/** 3D tilt that follows the cursor, springs back on leave. */
export default function Tilt({ children, lift = 8, scale = 1, max = 10 }: TiltProps) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 140, damping: 18 });
  const sry = useSpring(ry, { stiffness: 140, damping: 18 });

  return (
    <div
      style={{ perspective: 900 }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        ry.set(((e.clientX - r.left) / r.width - 0.5) * max);
        rx.set(-((e.clientY - r.top) / r.height - 0.5) * max * 0.8);
      }}
      onMouseLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      <motion.div
        style={{ rotateX: srx, rotateY: sry, transformStyle: "preserve-3d" }}
        whileHover={{ y: -lift, scale }}
        transition={{ type: "spring", stiffness: 220, damping: 20 }}
      >
        {children}
      </motion.div>
    </div>
  );
}
