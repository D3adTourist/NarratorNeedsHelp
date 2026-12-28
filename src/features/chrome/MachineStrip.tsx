"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./chrome.module.css";

const kinds = [
  ["thought", "thoughts"],
  ["story", "stories"],
  ["unfinished", "unfinished"],
  ["letter", "letters"],
  ["memory", "memories"],
  ["confession", "confessions"],
  ["observation", "observations"],
  ["fiction", "fictions"],
] as const;

export function MachineStrip() {
  const pathname = usePathname();
  const router = useRouter();
  const [hour, setHour] = useState("");

  useEffect(() => {
    const update = () =>
      setHour(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    const frame = window.requestAnimationFrame(update);
    const timer = window.setInterval(update, 30000);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearInterval(timer);
    };
  }, []);

  async function elsewhere() {
    const seen = sessionStorage.getItem("nnh-seen") ?? "";
    const response = await fetch(`/api/random?exclude=${encodeURIComponent(seen)}`);
    if (!response.ok) return;
    const payload = (await response.json()) as { submission: { id: string } };
    router.push(`/held/${payload.submission.id}`);
  }

  return (
    <footer className={styles.strip}>
      <div className={styles.identity}>
        <Link href="/" className={styles.wordmark}>
          NarratorNeedsHelp
        </Link>
        <span className={styles.hour}>{hour}</span>
      </div>

      {pathname === "/" ? (
        <nav className={styles.kinds} aria-label="Kinds of fragments">
          {kinds.map(([kind, label]) => (
            <Link key={kind} href={`/?kind=${kind}`} className={styles.kind}>
              {label}
            </Link>
          ))}
        </nav>
      ) : (
        <nav className={styles.kinds} aria-label="Archive places">
          <Link href="/">the hold</Link>
          <Link href="/register">register</Link>
          <Link href="/about">about</Link>
          <Link href="/safety">safety</Link>
        </nav>
      )}

      <div className={styles.actions}>
        <button type="button" onClick={elsewhere}>
          elsewhere
        </button>
        <Link href="/write">leave something</Link>
        <Link href="/account">account</Link>
      </div>
    </footer>
  );
}
