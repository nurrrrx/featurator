"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useId, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/icons";
import { ALL_PAGES, NAV, pageFor } from "./nav";

// ── Sidebar links: the current page is the solid bar ───────────────────────────
export function SideNav() {
  const pathname = usePathname();
  return (
    <>
      {NAV.map((group) => (
        <nav className="nav" key={group.section || "top"} aria-label={group.section || "Pages"}>
          {group.section && <div className="nav-label">{group.section}</div>}
          {group.items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              title={item.label}
            >
              <Icon name={item.icon} />
              <span className="lbl">{item.label}</span>
            </Link>
          ))}
        </nav>
      ))}
    </>
  );
}

// ── Back, forward and the breadcrumb ───────────────────────────────────────
export function BarNav() {
  const router = useRouter();
  const page = pageFor(usePathname());
  return (
    <>
      <div className="navbtns">
        <button className="circle sm" type="button" title="Back" aria-label="Back" onClick={() => router.back()}>
          <Icon name="back" />
        </button>
        <button className="circle sm" type="button" title="Forward" aria-label="Forward" onClick={() => router.forward()}>
          <Icon name="fwd" />
        </button>
      </div>
      <div className="crumbs">
        <span className="ct">{page.section}</span>
        <span className="chev ct" aria-hidden="true">
          <Icon name="chev" />
        </span>
        <b>{page.label}</b>
      </div>
    </>
  );
}

// ── Search: jump to a page ──────────────────────────────────────────────────
export function PageSearch() {
  const router = useRouter();
  const listId = useId();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState(false);
  const term = q.trim().toLowerCase();
  const hits = term
    ? ALL_PAGES.filter((p) => `${p.label} ${p.hint} ${p.section}`.toLowerCase().includes(term))
    : ALL_PAGES;

  const go = (href: string) => {
    setQ("");
    setOpen(false);
    router.push(href);
  };

  return (
    <div className="search">
      <span className="search-icon" aria-hidden="true">
        <Icon name="search" />
      </span>
      <input
        type="search"
        placeholder="Go to a page"
        aria-label="Go to a page"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        spellCheck={false}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setSel(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === "Escape") return setOpen(false);
          if (e.key === "ArrowDown") setSel((s) => Math.min(s + 1, hits.length - 1));
          else if (e.key === "ArrowUp") setSel((s) => Math.max(s - 1, 0));
          else if (e.key === "Enter" && hits[sel]) go(hits[sel].href);
          else return;
          e.preventDefault();
        }}
      />
      <span className="kbd" aria-hidden="true">
        ↵
      </span>
      {open && (
        <div className="sugg" id={listId} role="listbox">
          {hits.length === 0 && <div className="sg-empty">No page matches “{q}”.</div>}
          {hits.map((p, i) => (
            <div
              key={p.href}
              className="sg"
              role="option"
              aria-selected={i === sel}
              onMouseEnter={() => setSel(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                go(p.href);
              }}
            >
              <Icon name={p.icon} />
              <span className="nm">{p.label}</span>
              <span className="why">{p.hint}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Theme: Auto → Light → Dark, kept in this browser ─────────────────────────
type Theme = "auto" | "light" | "dark";
const THEME_KEY = "aie.theme";
const themeListeners = new Set<() => void>();
const readTheme = (): Theme => {
  const t = localStorage.getItem(THEME_KEY);
  return t === "light" || t === "dark" ? t : "auto";
};

export function ThemeButton() {
  const theme = useSyncExternalStore(
    (cb) => {
      themeListeners.add(cb);
      return () => themeListeners.delete(cb);
    },
    readTheme,
    () => "auto" as Theme,
  );
  const next: Theme = theme === "auto" ? "light" : theme === "light" ? "dark" : "auto";
  const label = { auto: "Auto", light: "Light", dark: "Dark" }[theme];

  const cycle = () => {
    if (next === "auto") {
      localStorage.removeItem(THEME_KEY);
      delete document.documentElement.dataset.theme;
    } else {
      localStorage.setItem(THEME_KEY, next);
      document.documentElement.dataset.theme = next;
    }
    themeListeners.forEach((l) => l());
  };

  return (
    <button className="circle" type="button" onClick={cycle} title={`Theme: ${label}. Click for ${next}.`} aria-label={`Theme: ${label}`}>
      <Icon name={theme === "auto" ? "theme" : theme === "light" ? "sun" : "moon"} />
    </button>
  );
}

// ── Fold the sidebar to icons ───────────────────────────────────────────────
export function FoldButton() {
  const toggle = () => {
    const min = document.documentElement.classList.toggle("side-min");
    try {
      if (min) localStorage.setItem("aie.side", "min");
      else localStorage.removeItem("aie.side");
    } catch {}
  };
  return (
    <button className="circle sm side-fold" type="button" onClick={toggle} title="Fold the sidebar" aria-label="Fold the sidebar">
      <Icon name="fold" />
    </button>
  );
}
