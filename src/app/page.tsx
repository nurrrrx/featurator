import Link from "next/link";
import { KnowledgeGraph } from "@/components/knowledge-graph";
import { OrbStatus } from "@/components/orb";
import { PublicFrame } from "@/components/public-frame";
import { site } from "@/lib/site";

export default function Home() {
  return (
    <PublicFrame>
      <section className="graph-hero" aria-label={site.brand}>
        <KnowledgeGraph reserveLeft={0.4} />
        <div className="graph-card brackets">
          <OrbStatus size={64} className="card-orb" />
          <div className="micro">
            A product of <a href={site.parent.url}>{site.parent.name}</a>
          </div>
          <h1 className="display">{site.brand}</h1>
          <p className="lede">
            {site.brand} creates knowledge graphs and knowledge bases for AI Engines. Accounts are by invitation and are
            set up by your administrator.
          </p>
          <div className="row">
            <Link className="btn primary lg" href="/login">
              Log in
            </Link>
            <a className="btn lg" href={`mailto:${site.supportEmail}`}>
              Contact us
            </a>
          </div>
        </div>
      </section>
      <section className="cells" aria-label="What Featurator makes">
        <div className="cell">
          <div className="micro">Knowledge graphs</div>
          <p>The things in your material, and how they connect.</p>
        </div>
        <div className="cell">
          <div className="micro">Knowledge bases</div>
          <p>Your material, organised so an AI engine can use it.</p>
        </div>
        <div className="cell">
          <div className="micro">For AI Engines</div>
          <p>
            Built for the engines you train and run on <a href={site.parent.url}>{site.parent.name}</a>.
          </p>
        </div>
      </section>
    </PublicFrame>
  );
}
