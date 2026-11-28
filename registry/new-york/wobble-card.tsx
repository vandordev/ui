"use client";

import { cn } from "cn";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import type { ReactNode } from "react";

const transition = "transform 0.1s ease-out";
const noiseTexture =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='128' height='128'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")";

export const WobbleCard = ({
  children,
  className,
  containerClassName,
}: {
  children: ReactNode;
  className?: string;
  containerClassName?: string;
}) => {
  const reducedMotion = useReducedMotion();
  const [offset, setOffset] = useState<{ x: number; y: number } | null>(null);
  const hover = reducedMotion ? null : offset;

  return (
    <motion.section
      data-slot="wobble-card"
      className={cn(
        "relative isolate grid min-w-0 overflow-hidden rounded-2xl border border-border bg-secondary text-secondary-foreground shadow-sm",
        "motion-reduce:transform-none!",
        containerClassName
      )}
      onPointerMove={(event) => {
        if (reducedMotion || event.pointerType !== "mouse") {
          return;
        }
        const { left, top, width, height } =
          event.currentTarget.getBoundingClientRect();
        setOffset({
          x: (event.clientX - left - width / 2) / 20,
          y: (event.clientY - top - height / 2) / 20,
        });
      }}
      onPointerLeave={() => setOffset(null)}
      style={{
        transform: hover
          ? `translate3d(${hover.x}px, ${hover.y}px, 0)`
          : undefined,
        transition,
      }}
    >
      <motion.div
        className={cn(
          "relative grid px-4 py-20 sm:px-10 motion-reduce:transform-none!",
          className
        )}
        style={{
          transform: hover
            ? `translate3d(${-hover.x}px, ${-hover.y}px, 0) scale(1.03)`
            : undefined,
          transition,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-10 [mask-image:radial-gradient(black,transparent_75%)]"
          style={{ backgroundImage: noiseTexture }}
        />
        {children}
      </motion.div>
    </motion.section>
  );
};
