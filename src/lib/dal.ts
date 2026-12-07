import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { decrypt, SESSION_COOKIE } from "@/lib/session";
import { findUserById, type User } from "@/lib/users";

// The real check. Proxy only redirects early; every page and action behind the login calls this.
export const getUser = cache(async (): Promise<User | null> => {
  const session = await decrypt((await cookies()).get(SESSION_COOKIE)?.value);
  return session ? findUserById(session.userId) : null;
});

export async function requireUser(): Promise<User> {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}
