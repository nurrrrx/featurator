import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Wordmark } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { site } from "@/lib/site";
import tesseract from "@/assets/tesseract.png";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return (
    <div className="auth">
      <section className="auth-l">
        <header className="auth-top">
          <Link href="/" aria-label={`${site.brand}, home`}>
            <Wordmark />
          </Link>
        </header>
        <div className="auth-mid">
          <LoginForm next={typeof next === "string" ? next : undefined} supportEmail={site.supportEmail} />
        </div>
        <SiteFooter />
      </section>
      <aside className="auth-r" aria-hidden="true">
        <Image src={tesseract} alt="" preload sizes="50vw" className="auth-img" />
      </aside>
    </div>
  );
}
