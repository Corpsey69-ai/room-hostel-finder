"use client";

import { useState, type PointerEvent, type ReactNode } from "react";
import Link from "next/link";
import { motion, useSpring } from "framer-motion";
import styles from "./home-motion.module.css";

const spring = { stiffness: 230, damping: 24, mass: 0.7 };

type LinkProps = { href: string; className: string; children: ReactNode };

export function HomeLink({ href, className, children }: LinkProps) {
  const [touchPressed, setTouchPressed] = useState(false);
  const release = () => setTouchPressed(false);

  return (
    <Link href={href} className={`touch-manipulation ${className}`} data-pressed={touchPressed || undefined}
      onPointerDown={event => setTouchPressed(event.isPrimary && event.pointerType === "touch")}
      onPointerUp={release} onPointerCancel={release} onPointerLeave={release}>
      {children}
    </Link>
  );
}

export function CityPanel({ children }: { children: ReactNode }) {
  const rotateX = useSpring(0, spring);
  const rotateY = useSpring(0, spring);

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch" || !window.matchMedia("(any-hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    rotateX.set(-10 * y);
    rotateY.set(12 * x);
  }

  function settle() {
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <div className={`${styles.panelEntrance} min-w-0 perspective-[1050px]`}
      onPointerMove={tilt} onPointerLeave={settle} onPointerCancel={settle}>
      <motion.nav aria-label="Browse by city" style={{ rotateX, rotateY }}
        className={`${styles.panel} rounded-xl bg-accent p-7 text-accent-foreground motion-safe:transform-3d`}>
        {children}
      </motion.nav>
    </div>
  );
}
