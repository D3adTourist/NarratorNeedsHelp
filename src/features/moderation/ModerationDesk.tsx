"use client";

import { useEffect, useState } from "react";
import styles from "./moderation.module.css";

type Queue = {
  pending: Array<{ id: string; accession: string; body: string; screeningFlags: string | null }>;
  openReports: Array<{ id: string; submissionId: string; reason: string; details: string | null }>;
};

export function ModerationDesk() {
  const [queue, setQueue] = useState<Queue | null>(null);
  const [error, setError] = useState("");

  async function load() {
    const response = await fetch("/api/moderation");
    if (!response.ok) {
      setError("Moderation is closed.");
      return;
    }
    setQueue(await response.json());
  }

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void load();
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  async function act(submissionId: string, action: string, reportId?: string) {
    await fetch("/api/moderation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ submissionId, action, reportId }),
    });
    await load();
  }

  if (error) {
    return (
      <main id="main" className={styles.page}>
        <p>{error}</p>
      </main>
    );
  }

  return (
    <main id="main" className={styles.page}>
      <p className={styles.kicker}>moderation</p>
      <h1>Held and reported fragments</h1>

      <h2>Waiting</h2>
      <ul>
        {queue?.pending.map((item) => (
          <li key={item.id}>
            <p>
              {item.accession} · {item.screeningFlags}
            </p>
            <p>{item.body.slice(0, 240)}</p>
            <button type="button" onClick={() => void act(item.id, "publish")}>
              publish
            </button>
            <button type="button" onClick={() => void act(item.id, "remove")}>
              remove
            </button>
          </li>
        ))}
      </ul>

      <h2>Reports</h2>
      <ul>
        {queue?.openReports.map((report) => (
          <li key={report.id}>
            <p>
              {report.reason} · {report.submissionId}
            </p>
            <p>{report.details}</p>
            <button type="button" onClick={() => void act(report.submissionId, "hide", report.id)}>
              hide fragment
            </button>
            <button
              type="button"
              onClick={() =>
                void fetch("/api/moderation", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ dismissReportId: report.id }),
                }).then(load)
              }
            >
              dismiss report
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
