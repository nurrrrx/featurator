"use client";

import { useEffect, useRef } from "react";

// A live property graph in the style of the Neo4j browser: circular nodes on a force layout, arrowed relationships
// labelled with their type, hubs that grow with their degree. It never sits still: nodes are created and deleted,
// relationships merged and dropped, and each change is tagged in Cypher. Drawn on a 2D canvas in the site's own
// monochrome style (hairlines, dotted grid, tiny uppercase captions, a HUD line of live counts); colours come from
// the CSS variables, so it follows the theme. It pauses offscreen and holds still for prefers-reduced-motion.

type GNode = {
  id: number;
  type: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  a: number; // opacity now
  ta: number; // opacity target (0 = being deleted)
  born: number;
};
type Rel = { id: number; s: number; t: number; type: string; a: number; ta: number; born: number };
type Change = { node: number; text: string; at: number };

const TYPES = ["SOURCE", "ENTITY", "TOPIC", "DOC", "TERM", "PERSON", "PLACE", "EVENT", "CLAIM", "FEATURE", "METRIC", "PRODUCT"];
const RELS = ["MENTIONS", "CITES", "PART_OF", "RELATES_TO", "HAS", "ABOUT", "DERIVED_FROM", "LINKS_TO", "DESCRIBES", "SUPPORTS"];

const DENSITY = {
  full: { min: 14, max: 26, step: 900, grid: 24, link: 100, captions: true, gx: 0.35, gy: 0.35, relsPerNode: 1.45 },
  compact: { min: 8, max: 13, step: 1000, grid: 20, link: 120, captions: false, gx: 0.06, gy: 0.7, relsPerNode: 1.15 },
};

export function KnowledgeGraph({
  className = "",
  density = "full",
  reserveLeft = 0,
}: {
  className?: string;
  density?: keyof typeof DENSITY;
  /** Fraction of the width (on wide screens) kept clear on the left, e.g. for a panel over the canvas. */
  reserveLeft?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const cfg = DENSITY[density];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ── colours and fonts from the page ────────────────────────────────────
    const c = {
      ink: "#0c0c0c", dim: "#66666a", faint: "#9c9c9e", node: "#aeaeaa", rule: "#bcbcb9", line: "#d2d2cf",
      surface: "#f1f1ef", field: "#f8f8f7",
    };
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

    // ── the graph ──────────────────────────────────────────────────────────
    let W = 0;
    let H = 0;
    let nid = 1;
    let rid = 1;
    const nodes = new Map<number, GNode>();
    const rels = new Map<number, Rel>();
    let change: Change | null = null;
    const start = performance.now();
    const pick = <T,>(xs: T[]): T | undefined => xs[Math.floor(Math.random() * xs.length)];
    const rand = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
    const liveNodes = () => [...nodes.values()].filter((n) => n.ta > 0);
    const liveRels = () => [...rels.values()].filter((r) => r.ta > 0);
    const degree = (id: number) => liveRels().filter((r) => r.s === id || r.t === id).length;
    const linked = (a: number, b: number) => liveRels().some((r) => (r.s === a && r.t === b) || (r.s === b && r.t === a));
    const box = () => {
      const reserve = W > 860 ? reserveLeft : 0;
      const w = W * (1 - reserve);
      return { cx: W * reserve + w / 2, cy: H / 2, w, h: H, left: W * reserve };
    };

    const addRel = (s: number, t: number, now: number) => {
      const r: Rel = { id: rid++, s, t, type: pick(RELS)!, a: 0, ta: 1, born: now };
      rels.set(r.id, r);
      return r;
    };
    const createNode = (now: number) => {
      const ns = liveNodes();
      // preferential attachment: well-connected nodes attract new ones, so hubs form as in real graphs
      const anchor = pick(ns.flatMap((n) => Array(1 + degree(n.id)).fill(n) as GNode[]));
      const { cx, cy } = box();
      const n: GNode = {
        id: nid++, type: pick(TYPES)!, x: (anchor?.x ?? cx) + rand(-24, 24), y: (anchor?.y ?? cy) + rand(-24, 24),
        vx: 0, vy: 0, r: 4, a: 0, ta: 1, born: now,
      };
      nodes.set(n.id, n);
      if (anchor) {
        if (Math.random() < 0.5) addRel(n.id, anchor.id, now);
        else addRel(anchor.id, n.id, now);
        const other = Math.random() < 0.3 ? pick(ns.filter((m) => m.id !== anchor.id)) : undefined;
        if (other) addRel(n.id, other.id, now);
      }
      change = { node: n.id, text: `CREATE (:${n.type})`, at: now };
    };
    const deleteNode = (now: number) => {
      const n = pick(liveNodes().filter((m) => degree(m.id) <= 2));
      if (!n) return;
      n.ta = 0;
      for (const r of rels.values()) if (r.s === n.id || r.t === n.id) r.ta = 0;
      change = { node: n.id, text: `DETACH DELETE (:${n.type})`, at: now };
    };
    const mergeRel = (now: number) => {
      const ns = liveNodes();
      for (let tries = 0; tries < 8; tries++) {
        const a = pick(ns);
        if (!a) return;
        // prefer a nearby partner, as related things tend to sit close
        const near = ns
          .filter((b) => b.id !== a.id && !linked(a.id, b.id))
          .sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))
          .slice(0, 4);
        const b = pick(near);
        if (!b) continue;
        const r = addRel(a.id, b.id, now);
        change = { node: b.id, text: `MERGE (:${a.type})-[:${r.type}]->(:${b.type})`, at: now };
        return;
      }
    };
    const deleteRel = (now: number) => {
      const r = pick(liveRels().filter((x) => degree(x.s) > 1 && degree(x.t) > 1));
      if (!r) return;
      r.ta = 0;
      change = { node: r.t, text: `DELETE [:${r.type}]`, at: now };
    };
    const mutate = (now: number) => {
      const count = liveNodes().length;
      const x = Math.random();
      if (count < cfg.min) createNode(now);
      else if (count > cfg.max) deleteNode(now);
      else if (x < 0.36) createNode(now);
      else if (x < 0.6) deleteNode(now);
      else if (x < 0.84 && liveRels().length < count * cfg.relsPerNode) mergeRel(now);
      else deleteRel(now);
    };

    // ── forces ───────────────────────────────────────────────────────────────
    const simulate = (k: number) => {
      const ns = [...nodes.values()];
      const { cx, cy, w, h, left } = box();
      const L = cfg.link * Math.max(0.65, Math.min(1.15, Math.min(w, h * 1.6) / 760));
      for (let i = 0; i < ns.length; i++) {
        const a = ns[i];
        for (let j = i + 1; j < ns.length; j++) {
          const b = ns[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d2 = dx * dx + dy * dy + 0.01;
          if (d2 > 160000) continue;
          const d = Math.sqrt(d2);
          const f = (2600 * Math.min(a.a + 0.2, b.a + 0.2, 1)) / Math.max(d2, 400);
          a.vx -= (f * dx) / d;
          a.vy -= (f * dy) / d;
          b.vx += (f * dx) / d;
          b.vy += (f * dy) / d;
        }
      }
      for (const r of rels.values()) {
        const a = nodes.get(r.s);
        const b = nodes.get(r.t);
        if (!a || !b) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.01;
        const f = (d - L - a.r - b.r) * 0.01 * r.a;
        a.vx += (f * dx) / d;
        a.vy += (f * dy) / d;
        b.vx -= (f * dx) / d;
        b.vy -= (f * dy) / d;
      }
      const pad = 34;
      const time = performance.now() / 1000;
      for (const n of ns) {
        // gravity scaled to the box, so the graph fills wide or tall areas alike
        // a slow drift of its own for each node, instead of random shoves, so the graph breathes rather than trembles
        n.vx += (-(n.x - cx) / (w / 2)) * cfg.gx + Math.sin(time * 0.5 + n.id * 1.7) * 0.012;
        n.vy += (-(n.y - cy) / (h / 2)) * cfg.gy + Math.cos(time * 0.43 + n.id * 2.3) * 0.012;
        if (n.x < left + pad) n.vx += 0.8;
        if (n.x > W - pad) n.vx -= 0.8;
        if (n.y < pad) n.vy += 0.8;
        if (n.y > H - pad - 14) n.vy -= 0.8;
        n.vx *= Math.pow(0.78, k);
        n.vy *= Math.pow(0.78, k);
        const sp = Math.hypot(n.vx, n.vy);
        if (sp > 6) {
          n.vx *= 6 / sp;
          n.vy *= 6 / sp;
        }
        n.x += n.vx * k;
        n.y += n.vy * k;
      }
    };

    // ── drawing ──────────────────────────────────────────────────────────────
    const draw = (now: number) => {
      ctx.clearRect(0, 0, W, H);

      // dotted grid
      ctx.globalAlpha = 1;
      ctx.fillStyle = c.line;
      for (let x = cfg.grid / 2; x < W; x += cfg.grid) for (let y = cfg.grid / 2; y < H; y += cfg.grid) ctx.fillRect(x, y, 1, 1);

      // relationships: arrowed lines, the type written along the line with a gap cut into it
      ctx.lineWidth = 1;
      for (const r of rels.values()) {
        const a = nodes.get(r.s);
        const b = nodes.get(r.t);
        if (!a || !b) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d < a.r + b.r + 4) continue;
        const ux = dx / d;
        const uy = dy / d;
        const x1 = a.x + ux * (a.r + 2);
        const y1 = a.y + uy * (a.r + 2);
        const x2 = b.x - ux * (b.r + 3);
        const y2 = b.y - uy * (b.r + 3);
        const fresh = now - r.born < 900;
        const col = fresh ? c.ink : c.rule;
        ctx.globalAlpha = r.a * Math.min(a.a, b.a);
        ctx.strokeStyle = col;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - ux * 7 - uy * 3.2, y2 - uy * 7 + ux * 3.2);
        ctx.lineTo(x2 - ux * 7 + uy * 3.2, y2 - uy * 7 - ux * 3.2);
        ctx.closePath();
        ctx.fill();
        if (cfg.captions && d - a.r - b.r > 86) {
          let ang = Math.atan2(dy, dx);
          if (ang > Math.PI / 2 || ang < -Math.PI / 2) ang += Math.PI;
          ctx.save();
          ctx.translate((x1 + x2) / 2, (y1 + y2) / 2);
          ctx.rotate(ang);
          ctx.font = `400 8px ${mono}`;
          const tw = ctx.measureText(r.type).width;
          ctx.fillStyle = c.surface;
          ctx.fillRect(-tw / 2 - 3, -5, tw + 6, 10);
          ctx.fillStyle = fresh ? c.ink : c.faint;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(r.type, 0, 0.5);
          ctx.restore();
        }
      }

      // nodes: circles sized by degree; hubs filled; a pulse ring on new ones
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (const n of nodes.values()) {
        const deg = degree(n.id);
        n.r += (7 + 1.7 * Math.min(deg, 6) - n.r) * 0.1;
        ctx.globalAlpha = n.a;
        const hub = deg >= 4;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = hub ? c.ink : c.field;
        ctx.fill();
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = hub ? c.ink : now - n.born < 900 ? c.ink : c.dim;
        ctx.stroke();
        if (!hub) {
          ctx.fillStyle = c.node;
          ctx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3);
        }
        const age = now - n.born;
        if (age < 1200) {
          ctx.globalAlpha = n.a * (1 - age / 1200);
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r + 3 + (age / 1200) * 14, 0, Math.PI * 2);
          ctx.strokeStyle = c.ink;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        if (cfg.captions || hub) {
          ctx.globalAlpha = n.a;
          ctx.font = `500 9px ${sans}`;
          ctx.fillStyle = hub ? c.ink : c.dim;
          ctx.fillText(n.type, n.x, n.y + n.r + 4);
        }
      }
      ctx.textAlign = "left";

      // the latest change, in Cypher, on an inverted tag with its coordinates
      if (change && now - change.at < 2000) {
        const n = nodes.get(change.node);
        if (n) {
          ctx.globalAlpha = Math.min(1, (2000 - (now - change.at)) / 400);
          const text = `${change.text}  ${Math.round(n.x)}, ${Math.round(n.y)}`;
          ctx.font = `400 10px ${mono}`;
          ctx.textBaseline = "middle";
          const w = ctx.measureText(text).width + 12;
          const tx = Math.max(box().left + 6, Math.min(n.x + n.r + 12, W - w - 6));
          const ty = Math.max(n.y - n.r - 26, 6);
          ctx.strokeStyle = c.dim;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(n.x + n.r * 0.7, n.y - n.r * 0.7);
          ctx.lineTo(tx, ty + 9);
          ctx.stroke();
          ctx.fillStyle = c.ink;
          ctx.fillRect(tx, ty, w, 18);
          ctx.fillStyle = c.surface;
          ctx.fillText(text, tx + 6, ty + 9.5);
        }
      }

      // HUD line: live counts
      ctx.globalAlpha = 1;
      ctx.font = `400 10px ${mono}`;
      ctx.textBaseline = "middle";
      ctx.fillStyle = c.dim;
      const t = ((now - start) / 1000).toFixed(1).padStart(5, "0");
      const hud = `LIVE · NODES ${liveNodes().length} · RELATIONSHIPS ${liveRels().length} · T+${t}s`;
      ctx.fillText(hud, W - ctx.measureText(hud).width - 14, H - 14);
    };

    // ── sizing, theme, visibility ─────────────────────────────────────────────
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const first = W === 0;
      W = r.width;
      H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (first) {
        // grow and settle a graph before the first paint
        for (let i = 0; i < cfg.min + 4; i++) createNode(-1e9);
        for (let i = 0; i < 4 && liveRels().length < nodes.size * cfg.relsPerNode; i++) mergeRel(-1e9);
        change = null;
        for (const n of nodes.values()) n.a = 1;
        for (const rel of rels.values()) rel.a = 1;
        for (let i = 0; i < 400; i++) simulate(1);
      }
      draw(performance.now());
    };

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
      }
      const k = dt / 16.7;
      simulate(k);
      const fade = 1 - Math.pow(0.9, k);
      for (const n of [...nodes.values()]) {
        n.a += (n.ta - n.a) * fade;
        if (n.ta === 0 && n.a < 0.02) nodes.delete(n.id);
      }
      for (const r of [...rels.values()]) {
        r.a += (r.ta - r.a) * fade;
        if ((r.ta === 0 && r.a < 0.02) || !nodes.has(r.s) || !nodes.has(r.t)) rels.delete(r.id);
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
  }, [density, reserveLeft]);

  return <canvas ref={ref} className={`graph-canvas ${className}`} aria-hidden="true" />;
}
