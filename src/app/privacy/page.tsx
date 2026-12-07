import type { Metadata } from "next";
import { Doc, PublicFrame } from "@/components/public-frame";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  const mail = <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>;
  return (
    <PublicFrame crumb="Privacy">
      <Doc title="Privacy Policy">
        <p>
          This policy explains what personal information {site.company} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) collects
          through {site.brand} at <a href={site.url}>featurator.com</a>, how we use it, and the choices you have.{" "}
          {site.brand} is a product of <a href={site.parent.url}>{site.parent.name}</a>.
        </p>

        <h2>What we collect</h2>
        <ul>
          <li>
            <b>Account details.</b> Your name, username and email address, which your administrator gives us when your
            account is set up.
          </li>
          <li>
            <b>Your material.</b> Content your organisation provides so we can build its knowledge graphs and knowledge
            bases.
          </li>
          <li>
            <b>Technical data.</b> Our hosting provider records IP addresses, browser type and the pages requested, to
            keep the service running and secure.
          </li>
          <li>
            <b>One cookie.</b> A session cookie keeps you logged in. We don&rsquo;t use advertising or analytics
            cookies.
          </li>
        </ul>

        <h2>How we use it</h2>
        <ul>
          <li>To provide the service: log you in, build your knowledge graphs and knowledge bases, and show them to you.</li>
          <li>To answer your support requests.</li>
          <li>To keep the service secure, and to meet our legal obligations.</li>
        </ul>
        <p>We don&rsquo;t sell your personal information, and we don&rsquo;t use it for advertising.</p>

        <h2>Who we share it with</h2>
        <p>Only the service providers who help us run {site.brand}, and only for that purpose:</p>
        <ul>
          <li>Vercel, which hosts the website.</li>
        </ul>
        <p>We may also disclose information if the law requires it, or to protect the rights and safety of others.</p>

        <h2>How long we keep it</h2>
        <p>
          We keep account details and your material while your account is active, and delete them when your
          administrator closes it, unless the law requires us to keep them longer.
        </p>

        <h2>Your choices</h2>
        <p>Ask us to see, correct or delete your personal information by emailing {mail}.</p>

        <h2>Security</h2>
        <p>
          Information is sent over encrypted connections and passwords are stored only as salted hashes. No system is
          perfectly secure, but we work to protect your information.
        </p>

        <h2>Children</h2>
        <p>{site.brand} is a service for businesses. It is not directed to children under 13, and we don&rsquo;t knowingly collect their information.</p>

        <h2>Changes</h2>
        <p>If we change this policy, we&rsquo;ll update it here and change the date at the top.</p>

        <h2>Contact</h2>
        <p>
          {site.company}, {mail}.
        </p>
      </Doc>
    </PublicFrame>
  );
}
