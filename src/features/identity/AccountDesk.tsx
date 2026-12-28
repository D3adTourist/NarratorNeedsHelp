"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import type { SerializedSubmission } from "@/lib/serialize";
import styles from "./account.module.css";

type MeResponse = {
  user: {
    id: string;
    name: string;
    email: string | null;
    isAnonymous: boolean;
    role: string;
  } | null;
  submissions: SerializedSubmission[];
};

export function AccountDesk() {
  const [me, setMe] = useState<MeResponse | null>(null);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [message, setMessage] = useState("");

  async function refresh() {
    const response = await fetch("/api/me");
    setMe(await response.json());
  }

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void refresh();
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    const name = String(form.get("name") ?? "Someone");

    const result =
      mode === "signup"
        ? await authClient.signUp.email({ email, password, name })
        : await authClient.signIn.email({ email, password });

    if (result.error) {
      setMessage(result.error.message ?? "Could not continue.");
      return;
    }
    setMessage("");
    await refresh();
  }

  async function signOut() {
    await authClient.signOut();
    await refresh();
  }

  const signedIn = me?.user && !me.user.isAnonymous;

  return (
    <main id="main" className={styles.page}>
      <p className={styles.kicker}>account</p>
      <h1 className={styles.title}>{signedIn ? me?.user?.name : "Optional, not required."}</h1>
      <p className={styles.lead}>
        An account is only for returning to what you left, and for keeping drafts
        across devices. Writing does not require one.
      </p>

      {signedIn ? (
        <div className={styles.panel}>
          <p>{me?.user?.email}</p>
          <button type="button" onClick={() => void signOut()}>
            sign out
          </button>
          {me?.user?.role === "admin" || me?.user?.role === "moderator" ? (
            <p>
              <Link href="/moderation">open moderation</Link>
            </p>
          ) : null}
          <h2>what you left</h2>
          <ul>
            {me?.submissions.map((submission) => (
              <li key={submission.id}>
                <Link href={`/held/${submission.id}`}>
                  {submission.accession} · {submission.title || submission.body.slice(0, 60)}
                </Link>
              </li>
            ))}
          </ul>
          <p>
            <Link href="/drafts">open drafts</Link>
          </p>
        </div>
      ) : (
        <form className={styles.form} onSubmit={onSubmit}>
          {mode === "signup" ? (
            <label>
              name
              <input name="name" required />
            </label>
          ) : null}
          <label>
            email
            <input name="email" type="email" required />
          </label>
          <label>
            password
            <input name="password" type="password" minLength={8} required />
          </label>
          <button type="submit">{mode === "signup" ? "create account" : "sign in"}</button>
          <button type="button" onClick={() => setMode(mode === "signup" ? "signin" : "signup")}>
            {mode === "signup" ? "already have an account" : "create an account"}
          </button>
          {message ? <p>{message}</p> : null}
        </form>
      )}
    </main>
  );
}
