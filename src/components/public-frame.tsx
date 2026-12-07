import Link from "next/link";
import { KnowledgeGraph } from "@/components/knowledge-graph";
import { Icon, Wordmark } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { site } from "@/lib/site";

// The public pages (home, privacy, terms): the platform's top bar and hairlines, no login needed. Reading pages
// (those with a crumb) get a slim band of the live graph under the bar.
export function PublicFrame({ crumb, children }: { crumb?: string; children: React.ReactNode }) {
  return (
    <div className="pub">
      <header className="bar pub-bar">
        <div className="bar-l">
          <Link className="logo" href="/" aria-label={`${site.brand}, home`}>
            <Wordmark />
          </Link>
          {crumb && (
            <div className="crumbs">
              <span>{site.brand}</span>
              <span className="chev" aria-hidden="true">
                <Icon name="chev" />
              </span>
              <b>{crumb}</b>
            </div>
          )}
        </div>
        <div className="acts">
          <Link className="btn primary" href="/login">
            Log in
          </Link>
        </div>
      </header>
      {crumb && (
        <div className="graph-band" aria-hidden="true">
          <KnowledgeGraph density="compact" />
        </div>
      )}
      <main className="pub-main">{children}</main>
      <SiteFooter />
    </div>
  );
}

export function Doc({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article className="doc">
      <div className="micro">Effective {site.policiesEffective}</div>
      <h1 className="h1">{title}</h1>
      {children}
    </article>
  );
}
