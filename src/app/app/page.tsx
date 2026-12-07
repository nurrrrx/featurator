import type { Metadata } from "next";
import Link from "next/link";
import { OrbStatus } from "@/components/orb";
import { requireUser } from "@/lib/dal";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Home" };

export default async function HomePage() {
  const user = await requireUser();
  const first = user.name.split(" ")[0] || user.username || user.email;

  return (
    <div className="page">
      <div className="page-hd split-hd">
        <div>
          <h1 className="title">Welcome, {first}</h1>
          <p className="sub">Your knowledge graphs and knowledge bases, ready for your AI engines.</p>
        </div>
        <OrbStatus size={20} />
      </div>

      <section className="kpis" aria-label="At a glance">
        <Link className="kpi" href="/app/knowledge-graphs">
          <span className="t">Knowledge graphs</span>
          <span className="s">Things and how they connect</span>
          <span className="v num">0</span>
        </Link>
        <Link className="kpi" href="/app/knowledge-bases">
          <span className="t">Knowledge bases</span>
          <span className="s">Material for your AI engines</span>
          <span className="v num">0</span>
          <span className="node" style={{ left: -4, top: -4 }} />
        </Link>
        <a className="kpi" href={`${site.parent.url}/app`}>
          <span className="t">{site.parent.name}</span>
          <span className="s">Where your engines train and run</span>
          <span className="v">Open ↗</span>
          <span className="node" style={{ left: -4, top: -4 }} />
        </a>
      </section>

      <section className="panel hatch">
        <div className="empty-card">
          <div className="micro">Nothing here yet</div>
          <p>Your knowledge graphs and knowledge bases appear here once your administrator sets them up.</p>
        </div>
      </section>
    </div>
  );
}
