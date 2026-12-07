import type { IconName } from "@/components/icons";

export type NavItem = { href: string; label: string; icon: IconName; hint: string };

// The sidebar, top to bottom. Search and the breadcrumbs read the same list.
export const NAV: { section: string; items: NavItem[] }[] = [
  {
    section: "",
    items: [{ href: "/app", label: "Home", icon: "home", hint: "Overview" }],
  },
  {
    section: "Knowledge",
    items: [
      { href: "/app/knowledge-graphs", label: "Knowledge graphs", icon: "graph", hint: "Things and how they connect" },
      { href: "/app/knowledge-bases", label: "Knowledge bases", icon: "book", hint: "Material for your AI engines" },
    ],
  },
  {
    section: "Settings",
    items: [{ href: "/app/account", label: "Account", icon: "user", hint: "Your login details" }],
  },
];

export const ALL_PAGES = NAV.flatMap((s) => s.items.map((i) => ({ ...i, section: s.section || "Platform" })));

export const pageFor = (pathname: string) => ALL_PAGES.find((p) => p.href === pathname) ?? ALL_PAGES[0];
