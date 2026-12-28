"use client";

import { FormEvent, useEffect, useState } from "react";
import type { SerializedSubmission } from "@/lib/serialize";
import { provenanceLabel } from "@/features/hold/provenance";
import styles from "./submission.module.css";

export function HeldSubmission({ submission }: { submission: SerializedSubmission }) {
  const [warningAccepted, setWarningAccepted] = useState(!submission.contentWarning);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportStatus, setReportStatus] = useState("");
  const [revisited, setRevisited] = useState(false);

  useEffect(() => {
    if (submission.kind !== "memory") return;
    const frame = window.requestAnimationFrame(() => {
      setRevisited(localStorage.getItem(`nnh-memory-${submission.id}`) === "1");
      localStorage.setItem(`nnh-memory-${submission.id}`, "1");
    });
    return () => window.cancelAnimationFrame(frame);
  }, [submission.id, submission.kind]);

  async function sendReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        submissionId: submission.id,
        reason: form.get("reason"),
        details: form.get("details"),
      }),
    });
    const payload = await response.json();
    setReportStatus(response.ok ? "The report was received." : payload.error);
  }

  if (!warningAccepted && submission.contentWarning) {
    return (
      <main id="main" className={styles.page}>
        <p className={styles.meta}>{submission.accession}</p>
        <h1 className={styles.title}>A note before entering</h1>
        <p>{submission.contentWarning}</p>
        <button type="button" onClick={() => setWarningAccepted(true)}>
          continue
        </button>
      </main>
    );
  }

  return (
    <main id="main" className={`${styles.page} ${styles[submission.kind]} ${revisited ? styles.slip : ""}`}>
      <p className={styles.meta}>
        {submission.accession} · {submission.kind} · {provenanceLabel(submission)}
      </p>
      {submission.title ? <h1 className={styles.title}>{submission.title}</h1> : <h1 className={styles.sr}>Held fragment</h1>}
      {submission.contextNote ? <p className={styles.context}>{submission.contextNote}</p> : null}
      <div className={styles.body}>{submission.body}</div>
      {submission.kind === "unfinished" ? (
        <p className={styles.unfinishedNote}>This sentence was left unfinished.</p>
      ) : null}

      <div className={styles.tools}>
        <button type="button" onClick={() => setReportOpen((open) => !open)}>
          report
        </button>
      </div>

      {reportOpen ? (
        <form className={styles.report} onSubmit={sendReport}>
          <label>
            reason
            <select name="reason" required defaultValue="other">
              <option value="harassment">harassment</option>
              <option value="personal_information">personal information</option>
              <option value="spam">spam</option>
              <option value="hate">hate</option>
              <option value="sexual_content_involving_minors">sexual content involving minors</option>
              <option value="self_harm_instruction">instructions for self-harm</option>
              <option value="other">other</option>
            </select>
          </label>
          <label>
            details
            <textarea name="details" maxLength={1000} />
          </label>
          <button type="submit">send report</button>
          {reportStatus ? <p>{reportStatus}</p> : null}
        </form>
      ) : null}
    </main>
  );
}
