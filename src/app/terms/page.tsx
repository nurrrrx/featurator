import type { Metadata } from "next";
import Link from "next/link";
import { Doc, PublicFrame } from "@/components/public-frame";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  const mail = <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>;
  return (
    <PublicFrame crumb="Terms">
      <Doc title="Terms of Service">
        <p>
          These terms govern your use of {site.brand} at <a href={site.url}>featurator.com</a> (the
          &ldquo;Service&rdquo;), a product of <a href={site.parent.url}>{site.parent.name}</a> provided by{" "}
          {site.company} (&ldquo;we&rdquo;, &ldquo;us&rdquo;). By using the Service you agree to them.
        </p>

        <h2>Accounts</h2>
        <p>
          Accounts are by invitation and are created by an administrator; there is no public sign-up. Keep your password
          to yourself, and tell us at {mail} if you think someone else has used your account. You are responsible for
          what happens under your account.
        </p>

        <h2>Acceptable use</h2>
        <p>Don&rsquo;t use the Service to:</p>
        <ul>
          <li>break the law or infringe anyone&rsquo;s rights;</li>
          <li>upload material you don&rsquo;t have the right to use;</li>
          <li>try to get into accounts or systems that aren&rsquo;t yours, or disrupt the Service;</li>
          <li>copy, resell or reverse-engineer the Service.</li>
        </ul>

        <h2>Your content</h2>
        <p>
          You keep ownership of the material you provide, and of the knowledge graphs and knowledge bases made from it.
          You allow us to store and process your material only to provide the Service to you. Our use of personal
          information is described in the <Link href="/privacy">Privacy Policy</Link>.
        </p>

        <h2>Generated results</h2>
        <p>
          Knowledge graphs and knowledge bases are built with AI and can be incomplete or wrong. Review them before you
          rely on them.
        </p>

        <h2>Changes and availability</h2>
        <p>
          We may change or stop parts of the Service, and may update these terms. If we change the terms, we&rsquo;ll
          update the date at the top of this page. Continuing to use the Service means you accept the new terms.
        </p>

        <h2>Ending access</h2>
        <p>
          Your administrator can close your account at any time. We may suspend or close accounts that break these
          terms.
        </p>

        <h2>Disclaimer and liability</h2>
        <p>
          The Service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;, without warranties of any kind, to
          the extent the law allows. To the extent the law allows, {site.company} is not liable for indirect, incidental
          or consequential damages, or for lost profits or data, arising from your use of the Service.
        </p>

        <h2>Governing law</h2>
        <p>These terms are governed by the laws of the state in which {site.company} is organized.</p>

        <h2>Contact</h2>
        <p>
          {site.company}, {mail}.
        </p>
      </Doc>
    </PublicFrame>
  );
}
