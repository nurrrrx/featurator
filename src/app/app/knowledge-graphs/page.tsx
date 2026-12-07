import type { Metadata } from "next";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Knowledge graphs" };

export default async function KnowledgeGraphsPage() {
  await requireUser();
  return (
    <div className="page">
      <div className="page-hd">
        <h1 className="title">Knowledge graphs</h1>
        <p className="sub">The things in your material, and how they connect.</p>
      </div>
      <div className="tools">
        <span className="count num">0 knowledge graphs</span>
      </div>
      <section className="panel hatch">
        <div className="empty-card">
          <div className="micro">Nothing here yet</div>
          <p>Your administrator hasn&rsquo;t set up any knowledge graphs for you yet.</p>
        </div>
      </section>
    </div>
  );
}
