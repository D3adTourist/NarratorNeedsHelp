"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import type { SerializedSubmission } from "@/lib/serialize";
import { provenanceLabel } from "@/features/hold/provenance";
import { submissionKinds, type SubmissionKind } from "@/server/validation/submission";
import styles from "./register.module.css";

export function RegisterView() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<SubmissionKind | "">("");
  const [rows, setRows] = useState<SerializedSubmission[]>([]);

  async function load(nextQuery = query, nextKind = kind) {
    const params = new URLSearchParams();
    if (nextQuery) params.set("q", nextQuery);
    if (nextKind) params.set("kind", nextKind);
    const response = await fetch(`/api/submissions?${params.toString()}`);
    const payload = await response.json();
    setRows(payload.submissions ?? []);
  }

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void load("", "");
    });
    return () => window.cancelAnimationFrame(frame);
    // Initial register load only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onSearch(event: FormEvent) {
    event.preventDefault();
    void load();
  }

  return (
    <main id="main" className={styles.page}>
      <p className={styles.kicker}>the register</p>
      <h1 className={styles.title}>Find a fragment without ranking it.</h1>

      <form className={styles.search} onSubmit={onSearch}>
        <label>
          words, accession, or a chosen name
          <input value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label>
          kind
          <select
            value={kind}
            onChange={(event) => {
              const next = event.target.value as SubmissionKind | "";
              setKind(next);
              void load(query, next);
            }}
          >
            <option value="">any</option>
            {submissionKinds.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <button type="submit">search</button>
      </form>

      <ol className={styles.list}>
        {rows.map((row) => (
          <li key={row.id}>
            <Link href={`/held/${row.id}`}>
              <span className={styles.accession}>{row.accession}</span>
              <span>{row.title || row.body.slice(0, 90)}</span>
              <span className={styles.meta}>
                {row.kind} · {provenanceLabel(row)}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
