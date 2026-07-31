"use client";

import { useEffect, useRef } from "react";
import DOTS from "@/lib/globe-dots.json";

/**
 * Rotating dotted Earth on a canvas — orthographic projection of real
 * continent coordinates, tilted toward the viewer, slow spin, depth-scaled
 * dots. A share of dots glow warm like city lights, and luminous arcs
 * travel between world cities, hugging the sphere's curvature.
 */

// [lat, lon] of arc endpoints.
const CITIES: Record<string, [number, number]> = {
  casablanca: [33.57, -7.59],
  newYork: [40.71, -74.01],
  london: [51.5, -0.12],
  paris: [48.85, 2.35],
  dubai: [25.2, 55.27],
  singapore: [1.35, 103.82],
  tokyo: [35.68, 139.69],
  sydney: [-33.87, 151.21],
  saoPaulo: [-23.55, -46.63],
  lagos: [6.52, 3.37],
  losAngeles: [34.05, -118.24],
  mumbai: [19.08, 72.88],
};

const ARCS: Array<{ a: keyof typeof CITIES; b: keyof typeof CITIES; dur: number; phase: number }> = [
  { a: "casablanca", b: "newYork", dur: 4.6, phase: 0.0 },
  { a: "london", b: "dubai", dur: 5.2, phase: 0.35 },
  { a: "paris", b: "singapore", dur: 6.4, phase: 0.6 },
  { a: "tokyo", b: "losAngeles", dur: 5.8, phase: 0.15 },
  { a: "saoPaulo", b: "lagos", dur: 5.0, phase: 0.8 },
  { a: "mumbai", b: "sydney", dur: 6.0, phase: 0.45 },
  { a: "newYork", b: "london", dur: 4.2, phase: 0.7 },
  { a: "casablanca", b: "paris", dur: 4.0, phase: 0.25 },
];

type Vec3 = { x: number; y: number; z: number };

export default function Globe({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const toUnit = ([lat, lon]: [number, number]) => {
      const phi = (lat * Math.PI) / 180;
      const lam = (lon * Math.PI) / 180;
      return { cos: Math.cos(phi), sin: Math.sin(phi), lam };
    };

    // ~7% of land dots become warm "city lights" (deterministic pick).
    const pts = (DOTS as [number, number][]).map(([lat, lon], i) => ({
      ...toUnit([lat, lon]),
      city: ((i * 2654435761) >>> 0) % 100 < 7,
      tw: ((lat * 7 + lon * 13) % 360) * (Math.PI / 180),
    }));

    const cityPts = Object.fromEntries(
      Object.entries(CITIES).map(([k, v]) => [k, toUnit(v)])
    );

    // Lean the north pole toward the viewer so the continents face us.
    const TILT = 0.45;
    const ct = Math.cos(TILT);
    const st = Math.sin(TILT);

    // Rotate around the poles, then tilt toward the camera.
    const place = (p: { cos: number; sin: number; lam: number }, rot: number): Vec3 => {
      const lam = p.lam + rot;
      const x = p.cos * Math.sin(lam);
      const z0 = p.cos * Math.cos(lam);
      return { x, y: p.sin * ct - z0 * st, z: p.sin * st + z0 * ct };
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
    };
    resize();

    const draw = (t: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      const R = (Math.min(w, h) / 2) * 0.98;
      const cx = w / 2;
      const cy = h / 2;
      const rot = reduced ? 0.6 : t * 0.00014;
      const px = (v: Vec3) => [cx + v.x * R, cy - v.y * R] as const;

      /* --- continents --- */
      for (const p of pts) {
        const v = place(p, rot);
        if (v.z < 0.02) continue;
        const twinkle = 0.8 + 0.2 * Math.sin(t * 0.0012 + p.tw);
        const [X, Y] = px(v);
        if (p.city) {
          const a = (0.3 + 0.7 * v.z) * twinkle;
          ctx.fillStyle = `rgba(255,196,130,${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(X, Y, (0.8 + 1.2 * v.z) * (R / 320), 0, 6.2832);
          ctx.fill();
        } else {
          const a = (0.14 + 0.6 * v.z) * twinkle;
          ctx.fillStyle = `rgba(216,180,254,${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(X, Y, (0.6 + 1.0 * v.z) * (R / 320), 0, 6.2832);
          ctx.fill();
        }
      }

      /* --- connection arcs --- */
      for (const arc of ARCS) {
        const A = place(cityPts[arc.a], rot);
        const B = place(cityPts[arc.b], rot);
        if (A.z < 0.05 && B.z < 0.05) continue; // both endpoints behind
        const vis = Math.max(A.z, B.z);

        // Control point: midpoint pushed off the surface so the arc lofts.
        const mx = A.x + B.x;
        const my = A.y + B.y;
        const mz = A.z + B.z;
        const ml = Math.sqrt(mx * mx + my * my + mz * mz) || 1;
        const M: Vec3 = { x: (mx / ml) * 1.38, y: (my / ml) * 1.38, z: (mz / ml) * 1.38 };

        const [ax, ay] = px(A);
        const [bx, by] = px(B);
        const [qx, qy] = px(M);

        // Faint full path with a soft violet glow.
        ctx.strokeStyle = `rgba(167,139,250,${(0.22 * vis).toFixed(3)})`;
        ctx.lineWidth = 1.1 * (R / 320);
        ctx.shadowColor = "rgba(139,92,246,0.8)";
        ctx.shadowBlur = 7;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(qx, qy, bx, by);
        ctx.stroke();

        // Traveling light: a bright segment sweeping A→B.
        if (!reduced) {
          const head = ((t / 1000 + arc.phase * arc.dur) % arc.dur) / arc.dur;
          const tail = Math.max(0, head - 0.2);
          const q = (s: number) => {
            const u = 1 - s;
            return [
              u * u * ax + 2 * u * s * qx + s * s * bx,
              u * u * ay + 2 * u * s * qy + s * s * by,
            ] as const;
          };
          ctx.strokeStyle = `rgba(233,213,255,${(0.85 * vis).toFixed(3)})`;
          ctx.lineWidth = 1.7 * (R / 320);
          ctx.shadowBlur = 12;
          ctx.beginPath();
          const [sx, sy] = q(tail);
          ctx.moveTo(sx, sy);
          for (let s = tail; s <= head; s += 0.02) {
            const [lx, ly] = q(Math.min(s, 1));
            ctx.lineTo(lx, ly);
          }
          ctx.stroke();

          // Glint at the head of the pulse.
          const [hx, hy] = q(head);
          ctx.fillStyle = `rgba(255,255,255,${(0.9 * vis).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(hx, hy, 1.8 * (R / 320), 0, 6.2832);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
      }

      if (!reduced) raf = requestAnimationFrame(draw);
    };

    let raf = requestAnimationFrame(draw);
    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) draw(0);
    });
    ro.observe(canvas);

    // Scrolled off-screen — the loop would otherwise keep burning CPU/GPU
    // for the rest of the session, competing with every later section's
    // own animations.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!raf && !reduced) raf = requestAnimationFrame(draw);
        } else {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden />;
}
