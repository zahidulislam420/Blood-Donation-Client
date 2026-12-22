"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useLayoutEffect, useState } from "react";

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

interface StaggerProps {
  children: React.ReactNode;
  className?: string;
  animateOnLoad?: boolean;
}

export function Stagger({
  children,
  className,
  animateOnLoad = false,
}: StaggerProps) {
  const shouldReduceMotion = useReducedMotion();
  const [animationState, setAnimationState] = useState<"hidden" | "visible">(
    "visible",
  );

  useIsomorphicLayoutEffect(() => {
    if (shouldReduceMotion) {
      return;
    }

    setAnimationState("hidden");
    if (!animateOnLoad) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      setAnimationState("visible");
    });
    return () => window.cancelAnimationFrame(frame);
  }, [animateOnLoad, shouldReduceMotion]);

  return (
    <motion.div
      className={className}
      variants={{
        hidden: {
          opacity: 1,
          transition: { staggerChildren: 0 },
        },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: shouldReduceMotion ? 0 : 0.1,
          },
        },
      }}
      initial={false}
      animate={shouldReduceMotion ? "visible" : animationState}
      whileInView={
        shouldReduceMotion || animateOnLoad ? undefined : "visible"
      }
      viewport={{ once: true, margin: "0px 0px -48px 0px" }}
    >
      {children}
    </motion.div>
  );
}
