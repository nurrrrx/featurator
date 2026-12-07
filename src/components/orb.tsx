"use client";

import { ThinkingOrb } from "thinking-orbs";
import { site } from "@/lib/site";

// The brand's thinking orb (libraries.dev/orbs) with its label. Monochrome; it follows the page theme on its own
// (the data-theme attribute the theme button sets, else the system setting). 64 and 20 are the tuned sizes.
export function OrbStatus({ size = 20, className = "" }: { size?: 64 | 32 | 20; className?: string }) {
  return (
    <span className={`orb-status orb-${size} ${className}`}>
      <ThinkingOrb state={site.orb.state} size={size} aria-hidden="true" />
      <span className="orb-label">{site.orb.label}</span>
    </span>
  );
}
