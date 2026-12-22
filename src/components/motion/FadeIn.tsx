"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useLayoutEffect, useState } from "react";

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export function FadeIn({
  children,
  delay = 0,
  className,
}: FadeInProps) {
  const shouldReduceMotion = useReducedMotion();
  const [animationState, setAnimationState] = useState<"hidden" | "visible">(
    "visible",
  );

  useIsomorphicLayoutEffect(() => {
    if (!shouldReduceMotion) {
      setAnimationState("hidden");
    }
  }, [shouldReduceMotion]);

  return (
    <motion.div
      className={className}
      variants={{
        hidden: {
          opacity: 0,
          y: 24,
          transition: { duration: 0 },
        },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: shouldReduceMotion ? 0 : 0.5,
            ease: "easeOut",
            delay: shouldReduceMotion ? 0 : delay,
          },
        },
      }}
      initial={false}
      animate={shouldReduceMotion ? "visible" : animationState}
      whileInView={shouldReduceMotion ? undefined : "visible"}
      viewport={{ once: true, margin: "0px 0px -48px 0px" }}
    >
      {children}
    </motion.div>
  );
}
