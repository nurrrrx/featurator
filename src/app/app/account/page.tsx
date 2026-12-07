import type { Metadata } from "next";
import { requireUser } from "@/lib/dal";
import { site } from "@/lib/site";
import { logout } from "../../login/actions";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <div className="page">
      <div className="page-hd">
        <h1 className="title">Account</h1>
        <p className="sub">Your login details. Your administrator manages them.</p>
      </div>
      <dl className="rows">
        <div>
          <dt>Name</dt>
          <dd>{user.name || "—"}</dd>
        </div>
        <div>
          <dt>Username</dt>
          <dd>{user.username || "—"}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{user.email || "—"}</dd>
        </div>
        <div>
          <dt>Password</dt>
          <dd>
            To change it, email <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>.
          </dd>
        </div>
      </dl>
      <form action={logout} className="pad">
        <button className="btn" type="submit">
          Log out
        </button>
      </form>
    </div>
  );
}
