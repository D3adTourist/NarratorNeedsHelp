"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ensureSession } from "@/lib/auth-client";
import styles from "./writing.module.css";

type Draft = {
  id: string;
  title: string | null;
  body: string;
  updatedAt: string;
};

export function DraftList() {
  const [drafts, setDrafts] = useState<Draft[]>([]);

  useEffect(() => {
    async function load() {
      await ensureSession();
      const response = await fetch("/api/drafts");
      const payload = await response.json();
      setDrafts(payload.drafts ?? []);
    }
    const frame = window.requestAnimationFrame(() => {
      void load();
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <main id="main" className={styles.desk}>
      <p className={styles.kicker}>drafts</p>
      <h1 className={styles.title}>Not yet left.</h1>
      <ul>
        {drafts.map((draft) => (
          <li key={draft.id}>
            <Link href={`/write?draft=${draft.id}`}>
              {draft.title || draft.body.slice(0, 80) || "empty draft"}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
