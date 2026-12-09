"use client";

import { animate } from "motion/mini";
import { useEffect, useRef } from "react";
import { usePreference, useReducedMotionPreference } from "@/components/layout/preferences";

export function Reveal({ children }: { children: React.ReactNode }) {
  const element = useRef<HTMLDivElement>(null);
  const revealed = useRef(false);
  const recruiter = usePreference("recruiter");
  const paused = usePreference("static");
  const reduced = useReducedMotionPreference();

  useEffect(() => {
    const node = element.current;
    if (!node || revealed.current || recruiter || paused || reduced || typeof IntersectionObserver !== "function") return;

    let animation: ReturnType<typeof animate> | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      revealed.current = true;
      observer.disconnect();
      animation = animate(node, { transform: ["translateY(7px)", "translateY(0)"] }, { duration: .28 });
    }, { threshold: .15 });

    observer.observe(node);
    return () => {
      observer.disconnect();
      animation?.cancel();
    };
  }, [recruiter, paused, reduced]);

  return <div className="section-reveal" ref={element}>{children}</div>;
}
