"use client";

import { ThinkingOrb } from "thinking-orbs";
import { site } from "@/lib/site";

// The brand's thinking orb (libraries.dev/orbs), no label. Monochrome; it follows the page theme on its own (the
// data-theme attribute the theme button sets, else the system setting).
export function OrbStatus({ size = 64, className = "" }: { size?: 64 | 32 | 20; className?: string }) {
  return (
    <span className={`orb-status orb-${size} ${className}`}>
      <ThinkingOrb state={site.orb.state} size={size} aria-hidden="true" />
    </span>
  );
}
