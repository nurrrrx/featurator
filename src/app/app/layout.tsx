import Link from "next/link";
import { Icon, Wordmark } from "@/components/icons";
import { BarNav, FoldButton, PageSearch, SideNav, ThemeButton } from "@/components/platform/shell-controls";
import { requireUser } from "@/lib/dal";
import { logout } from "../login/actions";

// The platform shell, in One AI Platform's style: a full-width top bar, a sidebar, and the page in a grid of hairlines.
// Every page under /app also calls requireUser() itself; this layout only needs the user for the sidebar foot.
export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="shell">
      <header className="bar">
        <div className="bar-l">
          <div className="logo">
            <Link className="circle sm" href="/app/account" title="Account" aria-label="Account">
              <Icon name="user" />
            </Link>
            <Link className="logo-t" href="/app" aria-label="Featurator, home">
              <Wordmark />
            </Link>
          </div>
          <BarNav />
        </div>
        <PageSearch />
        <div className="acts">
          <ThemeButton />
          <form action={logout}>
            <button className="circle" type="submit" title="Log out" aria-label="Log out">
              <Icon name="logout" />
            </button>
          </form>
        </div>
      </header>

      <aside className="side">
        <div className="side-scroll">
          <SideNav />
        </div>
        <div className="side-foot">
          <FoldButton />
          <div className="who">
            <span className="faint">Signed in as</span>
            <span className="who-e" title={user.email || user.username}>
              {user.username || user.email}
            </span>
          </div>
        </div>
      </aside>

      <main className="content">{children}</main>
    </div>
  );
}
