"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { ensureSession } from "@/lib/auth-client";
import {
  identityModes,
  submissionKinds,
  type IdentityMode,
  type SubmissionKind,
} from "@/server/validation/submission";
import styles from "./writing.module.css";

const LOCAL_KEY = "nnh-draft";

type DraftState = {
  id?: string;
  title: string;
  body: string;
  kind: SubmissionKind;
  identityMode: IdentityMode;
  displayName: string;
  contextNote: string;
};

const emptyDraft: DraftState = {
  title: "",
  body: "",
  kind: "thought",
  identityMode: "anonymous",
  displayName: "",
  contextNote: "",
};

export function WritingDesk() {
  const router = useRouter();
  const params = useSearchParams();
  const draftId = params.get("draft");
  const [draft, setDraft] = useState<DraftState>(emptyDraft);
  const [status, setStatus] = useState("The page is yours.");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      await ensureSession();
      if (draftId) {
        const response = await fetch(`/api/drafts/${draftId}`);
        if (response.ok) {
          const payload = await response.json();
          if (!cancelled) {
            setDraft({
              id: payload.draft.id,
              title: payload.draft.title ?? "",
              body: payload.draft.body ?? "",
              kind: payload.draft.kind,
              identityMode: payload.draft.identityMode,
              displayName: payload.draft.displayName ?? "",
              contextNote: payload.draft.contextNote ?? "",
            });
          }
          setReady(true);
          return;
        }
      }

      const local = localStorage.getItem(LOCAL_KEY);
      if (local && !cancelled) {
        setDraft({ ...emptyDraft, ...JSON.parse(local) });
      }
      if (!cancelled) setReady(true);
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [draftId]);

  useEffect(() => {
    if (!ready) return;
    const handle = window.setTimeout(async () => {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(draft));
      if (!draft.body.trim() && !draft.title.trim()) return;
      try {
        await ensureSession();
        const response = await fetch("/api/drafts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
        if (response.ok) {
          const payload = await response.json();
          setDraft((current) =>
            current.id === payload.draft.id ? current : { ...current, id: payload.draft.id },
          );
          setStatus("Kept as a draft.");
        }
      } catch {
        setStatus("Kept on this device until the archive can take it.");
      }
    }, 900);

    return () => window.clearTimeout(handle);
  }, [draft, ready]);

  const canPublish = useMemo(() => draft.body.trim().length > 0, [draft.body]);

  async function publish(event: FormEvent) {
    event.preventDefault();
    if (!canPublish) return;
    setBusy(true);
    try {
      await ensureSession();
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const payload = await response.json();
      if (!response.ok) {
        setStatus(payload.error ?? "The archive could not take this.");
        return;
      }
      localStorage.removeItem(LOCAL_KEY);
      if (draft.id) {
        await fetch(`/api/drafts/${draft.id}`, { method: "DELETE" });
      }
      if (payload.held) {
        setStatus(payload.message);
        return;
      }
      router.push(`/held/${payload.submission.id}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main id="main" className={styles.desk}>
      <p className={styles.kicker}>a private page</p>
      <h1 className={styles.title}>Leave it here.</h1>
      <p className={styles.lead}>No explanation is required.</p>

      <form onSubmit={publish} className={styles.form}>
        <label className={styles.field}>
          <span>title, if it has one</span>
          <input
            value={draft.title}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
            maxLength={120}
          />
        </label>

        <label className={styles.bodyField}>
          <span className="sr-only">What you need to leave</span>
          <textarea
            value={draft.body}
            onChange={(event) => setDraft({ ...draft, body: event.target.value })}
            placeholder="Write without correcting yourself."
            required
          />
        </label>

        <fieldset className={styles.marks}>
          <legend>what kind of fragment</legend>
          {submissionKinds.map((kind) => (
            <button
              key={kind}
              type="button"
              className={draft.kind === kind ? styles.chosen : undefined}
              onClick={() => setDraft({ ...draft, kind })}
            >
              {kind}
            </button>
          ))}
        </fieldset>

        <fieldset className={styles.marks}>
          <legend>how it should be signed</legend>
          {identityModes.map((mode) => (
            <button
              key={mode}
              type="button"
              className={draft.identityMode === mode ? styles.chosen : undefined}
              onClick={() => setDraft({ ...draft, identityMode: mode })}
            >
              {mode === "anonymous" ? "remain anonymous" : mode === "pseudonym" ? "a chosen name" : "my name"}
            </button>
          ))}
        </fieldset>

        {draft.identityMode !== "anonymous" ? (
          <label className={styles.field}>
            <span>the name that will appear</span>
            <input
              value={draft.displayName}
              onChange={(event) => setDraft({ ...draft, displayName: event.target.value })}
              maxLength={60}
              required
            />
          </label>
        ) : null}

        <label className={styles.field}>
          <span>optional context, not a defence</span>
          <input
            value={draft.contextNote}
            onChange={(event) => setDraft({ ...draft, contextNote: event.target.value })}
            maxLength={280}
          />
        </label>

        <div className={styles.footer}>
          <p>{status}</p>
          <button type="submit" disabled={!canPublish || busy}>
            leave it in the archive
          </button>
        </div>
      </form>
    </main>
  );
}
