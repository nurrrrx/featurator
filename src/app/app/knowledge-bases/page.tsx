import type { Metadata } from "next";
import { requireUser } from "@/lib/dal";

export const metadata: Metadata = { title: "Knowledge bases" };

export default async function KnowledgeBasesPage() {
  await requireUser();
  return (
    <div className="page">
      <div className="page-hd">
        <h1 className="title">Knowledge bases</h1>
        <p className="sub">Your material, organised so an AI engine can use it.</p>
      </div>
      <div className="tools">
        <span className="count num">0 knowledge bases</span>
      </div>
      <section className="panel hatch">
        <div className="empty-card">
          <div className="micro">Nothing here yet</div>
          <p>Your administrator hasn&rsquo;t set up any knowledge bases for you yet.</p>
        </div>
      </section>
    </div>
  );
}
