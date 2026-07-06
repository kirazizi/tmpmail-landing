"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import Stars from "@/components/NotFound/Stars";
import FloatingOrbs from "@/components/NotFound/FloatingOrbs";
import FloatingParticles from "@/components/NotFound/FloatingParticles";
import Hero404 from "@/components/NotFound/Hero404";
import BackHomeButton from "@/components/NotFound/BackHomeButton";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function NotFoundPage() {
  // Normalized -0.5..0.5 pointer position, smoothed into a spring for
  // buttery parallax on the outlined "404" ghosts and the ambient orbs.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 50, damping: 20 });
  const smy = useSpring(my, { stiffness: 50, damping: 20 });

  // Three depth planes: orbs travel furthest, ghost outlines less, and the
  // main "404" counter-moves slightly so the layers visibly separate.
  const orbX = useTransform(smx, [-0.5, 0.5], [-15, 15]);
  const orbY = useTransform(smy, [-0.5, 0.5], [-15, 15]);
  const ghostX = useTransform(smx, [-0.5, 0.5], [-12, 12]);
  const ghostY = useTransform(smy, [-0.5, 0.5], [-12, 12]);
  const mainX = useTransform(smx, [-0.5, 0.5], [6, -6]);
  const mainY = useTransform(smy, [-0.5, 0.5], [6, -6]);

  return (
    <main
      onPointerMove={(e) => {
        mx.set(e.clientX / window.innerWidth - 0.5);
        my.set(e.clientY / window.innerHeight - 0.5);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden px-6 py-24 font-[family-name:var(--font-inter)]"
      style={{
        background:
          "radial-gradient(ellipse 80% 65% at 50% 45%, #1A1A20 0%, #0F0F13 55%, #09090B 100%)",
      }}
    >
      <Stars />
      <FloatingOrbs parallaxX={orbX} parallaxY={orbY} />
      <FloatingParticles />

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE }}
        className="relative z-10 text-base font-normal text-[rgba(255,255,255,0.82)] md:text-lg"
      >
        Ooops... Page not Found
      </motion.p>

      <div className="relative z-10 mt-6 md:mt-10">
        <Hero404 parallaxX={ghostX} parallaxY={ghostY} mainX={mainX} mainY={mainY} />
      </div>

      <div className="relative z-10 mt-6 md:mt-10">
        <BackHomeButton />
      </div>
    </main>
  );
}
