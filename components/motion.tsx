"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Delay in ms before the element animates in. */
  delay?: number;
  /** Direction the element enters from. */
  from?: "up" | "down" | "left" | "right" | "scale";
  as?: "div" | "section" | "span" | "li";
};

/** Fades/slides children in the first time they scroll into view. */
export function Reveal({
  children,
  className = "",
  delay = 0,
  from = "up",
  as: Tag = "div",
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={ref as any}
      data-from={from}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
}

type ParallaxProps = {
  children: ReactNode;
  className?: string;
  /**
   * How fast the element moves relative to scroll. Positive values lag
   * behind (background feel), negative values move against the scroll.
   */
  speed?: number;
};

/** Smoothly offsets children based on their distance from the viewport center. */
export function Parallax({ children, className = "", speed = 0.15 }: ParallaxProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let target = 0;
    let current = 0;
    let frame = 0;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const centerOffset =
        rect.top + rect.height / 2 - window.innerHeight / 2 - current;
      target = -centerOffset * speed;
    };

    const tick = () => {
      current += (target - current) * 0.08;
      el.style.transform = `translate3d(0, ${current.toFixed(2)}px, 0)`;
      frame = requestAnimationFrame(tick);
    };

    const onScroll = () => measure();
    measure();
    frame = requestAnimationFrame(tick);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [speed]);

  return (
    <div ref={ref} className={className} style={{ willChange: "transform" }}>
      {children}
    </div>
  );
}
