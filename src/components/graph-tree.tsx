"use client";

import { useEffect, useRef } from "react";

// A knowledge-graph tree that never sits still: nodes sprout, fade and move to new parents, dashed cross-links come
// and go, and the tree re-lays itself out smoothly. Drawn on a 2D canvas in the site's own style: hairline elbow
// edges, 7px square nodes, tiny uppercase labels, an inverted tag on the latest change, and a HUD line of live
// counts. Colours come from the CSS variables, so it follows the theme. It pauses offscreen and holds still for
// prefers-reduced-motion.

type Node = {
  id: number;
  parent: number | null;
  depth: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  a: number; // opacity now
  ta: number; // opacity target (0 = leaving)
  born: number;
  label?: string;
};
type Link = { a: number; b: number; alpha: number; ta: number };
type Event = { node: number; text: string; at: number };

const LABELS = ["SOURCE", "ENTITY", "TOPIC", "DOC", "TERM", "PERSON", "PLACE", "EVENT", "CLAIM", "FEATURE", "METRIC", "PRODUCT"];

const DENSITY = {
  full: { min: 16, max: 34, maxDepth: 5, step: 800, links: 4, grid: 24 },
  compact: { min: 8, max: 13, maxDepth: 7, step: 950, links: 2, grid: 20 },
};

export function GraphTree({
  className = "",
  density = "full",
  reserveLeft = 0,
  rootLabel = "KNOWLEDGE GRAPH",
}: {
  className?: string;
  density?: keyof typeof DENSITY;
  /** Fraction of the width (on wide screens) kept clear on the left, e.g. for a panel over the canvas. */
  reserveLeft?: number;
  rootLabel?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const cfg = DENSITY[density];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ── colours and fonts from the page ────────────────────────────────────
    const c = { ink: "#0c0c0c", dim: "#66666a", faint: "#9c9c9e", node: "#aeaeaa", rule: "#bcbcb9", line: "#d2d2cf", surface: "#f1f1ef" };
    let mono = "ui-monospace, monospace";
    let sans = "sans-serif";
    const readTheme = () => {
      const cs = getComputedStyle(canvas);
      for (const k of Object.keys(c) as (keyof typeof c)[]) {
        const v = cs.getPropertyValue(`--${k}`).trim();
        if (v) c[k] = v;
      }
      mono = cs.getPropertyValue("--font-geist-mono").trim() || mono;
      sans = cs.getPropertyValue("--font-geist").trim() || sans;
    };

    // ── the model ──────────────────────────────────────────────────────────
    let W = 0;
    let H = 0;
    let rowGap = 99; // px between leaf rows; labels hide when it gets too tight to read them
    let nextId = 1;
    const nodes = new Map<number, Node>();
    const links: Link[] = [];
    let event: Event | null = null;
    const start = performance.now();
    const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];
    const live = () => [...nodes.values()].filter((n) => n.ta > 0);
    const kidsOf = (id: number) => live().filter((n) => n.parent === id).sort((p, q) => p.id - q.id);
    const root: Node = { id: 0, parent: null, depth: 0, x: 0, y: 0, tx: 0, ty: 0, a: 1, ta: 1, born: -1e9, label: rootLabel };
    nodes.set(0, root);

    const add = (now: number) => {
      const candidates = live().filter((n) => n.depth < cfg.maxDepth);
      // favour nodes with few children, so the tree spreads instead of piling onto one parent
      const weighted = candidates.flatMap((n) => Array(Math.max(1, 4 - kidsOf(n.id).length)).fill(n) as Node[]);
      const p = pick(weighted);
      const n: Node = {
        id: nextId++, parent: p.id, depth: p.depth + 1, x: p.x, y: p.y, tx: p.x, ty: p.y, a: 0, ta: 1, born: now,
        label: p.depth < 2 || Math.random() < 0.35 ? pick(LABELS) : undefined,
      };
      nodes.set(n.id, n);
      event = { node: n.id, text: `+ ${n.label ?? "NODE"}`, at: now };
    };
    const leaves = () => live().filter((n) => n.parent !== null && kidsOf(n.id).length === 0);
    const remove = (now: number) => {
      const n = pick(leaves());
      if (!n) return;
      n.ta = 0;
      for (const l of links) if (l.a === n.id || l.b === n.id) l.ta = 0;
      event = { node: n.id, text: `− ${n.label ?? "NODE"}`, at: now };
    };
    const rewire = (now: number) => {
      const n = pick(leaves());
      if (!n) return;
      const parents = live().filter((p) => p.id !== n.id && p.id !== n.parent && p.depth < cfg.maxDepth);
      const p = pick(parents);
      if (!p) return;
      n.parent = p.id;
      n.depth = p.depth + 1;
      event = { node: n.id, text: `↻ ${n.label ?? "NODE"} → ${p.label ?? "NODE"}`, at: now };
    };
    const crossLink = (now: number) => {
      const ns = live().filter((n) => n.parent !== null);
      const a = pick(ns);
      const b = pick(ns);
      if (!a || !b || a.id === b.id || a.parent === b.id || b.parent === a.id) return;
      if (links.some((l) => l.ta > 0 && ((l.a === a.id && l.b === b.id) || (l.a === b.id && l.b === a.id)))) return;
      const active = links.filter((l) => l.ta > 0);
      if (active.length >= cfg.links) active[0].ta = 0;
      links.push({ a: a.id, b: b.id, alpha: 0, ta: 1 });
      event = { node: b.id, text: `LINK ${a.label ?? "NODE"} · ${b.label ?? "NODE"}`, at: now };
    };
    const mutate = (now: number) => {
      const count = live().length;
      const r = Math.random();
      if (count < cfg.min) add(now);
      else if (count > cfg.max) remove(now);
      else if (r < 0.42) add(now);
      else if (r < 0.72) remove(now);
      else if (r < 0.86) rewire(now);
      else crossLink(now);
    };

    // ── layout: a tidy left-to-right tree, snapped to whole pixels ────────────
    const layout = () => {
      const reserve = W > 860 ? reserveLeft : 0;
      const padX = Math.max(28, W * 0.04);
      const padY = Math.max(22, H * 0.1);
      const x0 = W * reserve + padX;
      const colW = Math.max(40, (W - padX - 90 - x0) / cfg.maxDepth);
      const leafCount = (id: number): number => {
        const k = kidsOf(id);
        return k.length ? k.reduce((s, n) => s + leafCount(n.id), 0) : 1;
      };
      const rowH = (H - 2 * padY) / Math.max(1, leafCount(0));
      rowGap = rowH;
      let cursor = 0;
      const place = (n: Node): number => {
        const k = kidsOf(n.id);
        let y: number;
        if (!k.length) {
          y = padY + (cursor + 0.5) * rowH;
          cursor++;
        } else {
          const ys = k.map(place);
          y = (ys[0] + ys[ys.length - 1]) / 2;
        }
        n.tx = Math.round(x0 + n.depth * colW) + 0.5;
        n.ty = Math.round(y) + 0.5;
        return y;
      };
      place(root);
    };

    // ── drawing ──────────────────────────────────────────────────────────────
    const draw = (now: number) => {
      ctx.clearRect(0, 0, W, H);

      // dotted grid
      ctx.fillStyle = c.line;
      for (let x = cfg.grid / 2; x < W; x += cfg.grid) for (let y = cfg.grid / 2; y < H; y += cfg.grid) ctx.fillRect(x, y, 1, 1);

      // edges: elbows from parent to child
      ctx.lineWidth = 1;
      ctx.strokeStyle = c.rule;
      for (const n of nodes.values()) {
        const p = n.parent === null ? null : nodes.get(n.parent);
        if (!p) continue;
        ctx.globalAlpha = Math.min(n.a, p.a);
        const mid = Math.round((p.x + n.x) / 2) + 0.5;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mid, p.y);
        ctx.lineTo(mid, n.y);
        ctx.lineTo(n.x, n.y);
        ctx.stroke();
      }

      // cross-links: dashed curves
      ctx.setLineDash([3, 4]);
      ctx.strokeStyle = c.dim;
      for (const l of links) {
        const a = nodes.get(l.a);
        const b = nodes.get(l.b);
        if (!a || !b) continue;
        ctx.globalAlpha = l.alpha * Math.min(a.a, b.a) * 0.8;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo((a.x + b.x) / 2 + 30, Math.min(a.y, b.y) - 30, b.x, b.y);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // nodes and their labels
      ctx.font = `500 9px ${sans}`;
      ctx.textBaseline = "middle";
      for (const n of nodes.values()) {
        ctx.globalAlpha = n.a;
        const fresh = now - n.born < 900;
        ctx.fillStyle = n.id === 0 || fresh ? c.ink : c.node;
        const s = n.id === 0 ? 9 : 7;
        ctx.fillRect(Math.round(n.x - s / 2), Math.round(n.y - s / 2), s, s);
        if (n.label && (n.id === 0 || rowGap >= 15)) {
          ctx.fillStyle = n.id === 0 ? c.ink : c.dim;
          ctx.fillText(n.label, n.x + 9, n.y - 8);
        }
      }

      // the latest change: an inverted tag with its coordinates
      if (event && now - event.at < 1800) {
        const n = nodes.get(event.node);
        if (n) {
          ctx.globalAlpha = Math.min(1, (1800 - (now - event.at)) / 400) * Math.max(n.a, 0.4);
          const text = `${event.text}  ${Math.round(n.x)}, ${Math.round(n.y)}`;
          ctx.font = `400 10px ${mono}`;
          const w = ctx.measureText(text).width + 12;
          const tx = Math.min(n.x + 16, W - w - 6);
          const ty = Math.max(n.y - 30, 6);
          ctx.strokeStyle = c.dim;
          ctx.beginPath();
          ctx.moveTo(n.x + 4, n.y - 4);
          ctx.lineTo(tx, ty + 9);
          ctx.stroke();
          ctx.fillStyle = c.ink;
          ctx.fillRect(Math.round(tx), Math.round(ty), Math.round(w), 18);
          ctx.fillStyle = c.surface;
          ctx.fillText(text, tx + 6, ty + 9.5);
        }
      }

      // HUD line: live counts
      ctx.globalAlpha = 1;
      ctx.font = `400 10px ${mono}`;
      ctx.fillStyle = c.dim;
      const nodeCount = live().length;
      const edgeCount = nodeCount - 1 + links.filter((l) => l.ta > 0).length;
      const t = ((now - start) / 1000).toFixed(1).padStart(5, "0");
      const hud = `LIVE · NODES ${nodeCount} · EDGES ${edgeCount} · T+${t}s`;
      ctx.fillText(hud, W - ctx.measureText(hud).width - 14, H - 14);
    };

    // ── sizing, theme, visibility ─────────────────────────────────────────────
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width;
      H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layout();
      for (const n of nodes.values()) {
        n.x = n.tx;
        n.y = n.ty;
      }
      draw(performance.now());
    };

    // grow a full tree before the first paint
    for (let i = 0; i < cfg.min + 6; i++) add(-1e9);
    event = null;
    for (const n of nodes.values()) n.a = 1;
    readTheme();
    resize();

    let raf = 0;
    let visible = true;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      acc += dt;
      if (acc > cfg.step) {
        acc = 0;
        mutate(now);
        layout();
      }
      const k = 1 - Math.pow(0.88, dt / 16.7);
      for (const n of [...nodes.values()]) {
        n.x += (n.tx - n.x) * k;
        n.y += (n.ty - n.y) * k;
        n.a += (n.ta - n.a) * k * 0.8;
        if (n.ta === 0 && n.a < 0.02) nodes.delete(n.id);
      }
      for (let i = links.length - 1; i >= 0; i--) {
        const l = links[i];
        l.alpha += (l.ta - l.alpha) * k * 0.6;
        if ((l.ta === 0 && l.alpha < 0.02) || !nodes.has(l.a) || !nodes.has(l.b)) links.splice(i, 1);
      }
      draw(now);
      raf = visible ? requestAnimationFrame(tick) : 0;
    };
    const play = () => {
      if (reduced || raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) play();
    });
    io.observe(canvas);
    const onTheme = () => {
      readTheme();
      draw(performance.now());
    };
    const mo = new MutationObserver(onTheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", onTheme);
    play();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      mq.removeEventListener("change", onTheme);
    };
  }, [density, reserveLeft, rootLabel]);

  return <canvas ref={ref} className={`graph-canvas ${className}`} aria-hidden="true" />;
}
