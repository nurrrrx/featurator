"use client";

import { useActionState } from "react";
import { OrbStatus } from "@/components/orb";
import { login } from "./actions";

export function LoginForm({ next, supportEmail }: { next?: string; supportEmail: string }) {
  const [state, action, pending] = useActionState(login, undefined);

  return (
    <form action={action} className="form auth-form">
      <div>
        <OrbStatus size={64} className="auth-orb" />
        <div className="micro">Sign in</div>
        <h1 className="h1">Log in to Featurator</h1>
        <p className="dim">Accounts are by invitation. Use the login your administrator gave you.</p>
      </div>
      <input type="hidden" name="next" value={next ?? ""} />
      <label className="fld">
        <span>Username or email</span>
        <input
          name="login"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          defaultValue={state?.login}
        />
      </label>
      <label className="fld">
        <span>Password</span>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {state?.error && (
        <p className="err" role="alert">
          {state.error}
        </p>
      )}
      <button className="btn primary lg" type="submit" disabled={pending}>
        {pending ? "Logging in…" : "Log in"}
      </button>
      <p className="faint">
        Trouble logging in? Email <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
      </p>
    </form>
  );
}
