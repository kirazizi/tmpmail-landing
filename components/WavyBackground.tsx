"use client";

import { useId } from "react";

type WavyBackgroundProps = {
  className?: string;
};

/** Animated moiré-style wave pattern, distorted with an SVG turbulence filter. */
export default function WavyBackground({ className = "" }: WavyBackgroundProps) {
  const id = `wavy-distort-${useId()}`;

  return (
    <div className={`pointer-events-none ${className}`} aria-hidden>
      <svg className="absolute h-0 w-0">
        <filter id={id}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.009 0.05"
            numOctaves={2}
            seed={7}
            result="noise"
          >
            <animate
              attributeName="baseFrequency"
              dur="22s"
              values="0.009 0.05;0.013 0.035;0.009 0.05"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale={70} />
        </filter>
      </svg>
      <div
        className="h-full w-full opacity-70 mix-blend-screen"
        style={{
          filter: `url(#${id})`,
          backgroundImage:
            "repeating-linear-gradient(115deg, rgba(167,139,250,0.9) 0px, rgba(167,139,250,0.9) 2px, transparent 2px, transparent 10px, rgba(88,28,135,0.8) 10px, rgba(88,28,135,0.8) 13px, transparent 13px, transparent 24px)",
          maskImage:
            "radial-gradient(ellipse 55% 55% at 50% 50%, black 0%, transparent 72%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 55% 55% at 50% 50%, black 0%, transparent 72%)",
        }}
      />
    </div>
  );
}
