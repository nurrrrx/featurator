import Link from "next/link";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <span>
        {site.brand} is a product of <a href={site.parent.url}>{site.parent.name}</a>
        <span className="copy"> · © 2026 {site.company}</span>
      </span>
      <nav aria-label="Legal">
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>
      </nav>
    </footer>
  );
}
