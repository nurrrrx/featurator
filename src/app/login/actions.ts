"use server";

import { redirect } from "next/navigation";
import { createSession, deleteSession } from "@/lib/session";
import { authConfigured, checkCredentials } from "@/lib/users";

export type LoginState = { error?: string; login?: string } | undefined;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Only paths inside the app, so ?next= can't send anyone to another site.
const safeNext = (next: string) => (/^\/app(\/[\w-]+)*$/.test(next) ? next : "/app");

export async function login(_: LoginState, formData: FormData): Promise<LoginState> {
  const login = String(formData.get("login") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!login || !password) return { error: "Enter your username and password.", login };
  if (!authConfigured()) return { error: "Login isn't set up on this server yet. Contact your administrator.", login };

  const user = await checkCredentials(login, password);
  if (!user) {
    await sleep(500); // slows down password guessing
    return { error: "That username and password don't match an account.", login };
  }
  await createSession(user.id);
  redirect(safeNext(String(formData.get("next") ?? "")));
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}
