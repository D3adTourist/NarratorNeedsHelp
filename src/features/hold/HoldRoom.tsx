"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SerializedSubmission } from "@/lib/serialize";
import { animateMastTitle } from "@/rendering/mast-motion";
import { occupy } from "@/rendering/occupancy";
import { prefersReducedMotion } from "@/rendering/reduced-motion";
import type { SubmissionKind } from "@/server/validation/submission";
import { excerpt, provenanceLabel } from "./provenance";
import styles from "./hold.module.css";

gsap.registerPlugin(useGSAP);

function remember(id: string) {
  const seen = new Set((sessionStorage.getItem("nnh-seen") ?? "").split(",").filter(Boolean));
  seen.add(id);
  sessionStorage.setItem("nnh-seen", [...seen].slice(-40).join(","));
}

export function HoldRoom({ initial }: { initial: SerializedSubmission[] }) {
  const roomRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const router = useRouter();
  const params = useSearchParams();
  const kind = params.get("kind") as SubmissionKind | null;
  const [fragments, setFragments] = useState(initial);
  const [attendedId, setAttendedId] = useState<string | null>(initial[0]?.id ?? null);
  const [compact, setCompact] = useState(false);
  const [peripheral, setPeripheral] = useState<SerializedSubmission | null>(null);
  const [revisitedIds, setRevisitedIds] = useState<string[]>([]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 800px)");
    const update = () => setCompact(media.matches);
    const frame = window.requestAnimationFrame(update);
    media.addEventListener("change", update);
    return () => {
      window.cancelAnimationFrame(frame);
      media.removeEventListener("change", update);
    };
  }, []);

  const loadHold = useCallback(async () => {
    const exclude = sessionStorage.getItem("nnh-seen") ?? "";
    const query = new URLSearchParams();
    if (kind) query.set("kind", kind);
    if (exclude) query.set("exclude", exclude);
    query.set("limit", compact ? "3" : "4");
    const response = await fetch(`/api/hold?${query.toString()}`);
    if (!response.ok) return;
    const payload = (await response.json()) as { fragments: SerializedSubmission[] };
    setFragments(payload.fragments);
    setAttendedId(payload.fragments[0]?.id ?? null);
    setPeripheral(null);
  }, [compact, kind]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void loadHold();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [loadHold]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setRevisitedIds(
        fragments
          .filter(
            (fragment) =>
              fragment.kind === "memory" && localStorage.getItem(`nnh-memory-${fragment.id}`) === "1",
          )
          .map((fragment) => fragment.id),
      );
    });
    return () => window.cancelAnimationFrame(frame);
  }, [fragments]);

  const attended = useMemo(
    () => fragments.find((fragment) => fragment.id === attendedId) ?? fragments[0] ?? null,
    [attendedId, fragments],
  );

  useEffect(() => {
    if (!attended || attended.kind !== "unfinished") return;
    const timer = window.setTimeout(async () => {
      const response = await fetch(`/api/random?exclude=${attended.id}`);
      if (!response.ok) return;
      const payload = (await response.json()) as { submission: SerializedSubmission };
      if (payload.submission.id !== attended.id) setPeripheral(payload.submission);
    }, prefersReducedMotion() ? 0 : 4200);
    return () => window.clearTimeout(timer);
  }, [attended]);

  useEffect(() => {
    const title = titleRef.current;
    if (!title) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    void animateMastTitle(title).then((cleanup) => {
      if (cancelled) {
        cleanup();
        return;
      }
      stop = cleanup;
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !roomRef.current) return;
      const nodes = roomRef.current.querySelectorAll("[data-fragment] button");
      gsap.fromTo(
        nodes,
        { y: 28, x: (index) => (index % 2 === 0 ? -16 : 18) },
        { y: 0, x: 0, duration: 0.95, stagger: 0.08, ease: "power3.out" },
      );

      const boxes = [...roomRef.current.querySelectorAll("[data-fragment]")].map((node) => ({
        node: node as HTMLElement,
        rect: (node as HTMLElement).getBoundingClientRect(),
      }));

      for (let i = 0; i < boxes.length; i += 1) {
        for (let j = i + 1; j < boxes.length; j += 1) {
          const a = boxes[i];
          const b = boxes[j];
          const overlapX = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
          const overlapY = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
          if (overlapX > 80 && overlapY > 36) {
            gsap.to(a.node.querySelector("button"), { y: -10, duration: 0.9, ease: "power1.out" });
            gsap.to(b.node.querySelector("button"), { y: 12, duration: 0.9, ease: "power1.out" });
          }
        }
      }
    },
    { scope: roomRef, dependencies: [fragments, compact], revertOnUpdate: true },
  );

  function attend(id: string) {
    setAttendedId(id);
    remember(id);
  }

  async function further() {
    fragments.forEach((fragment) => remember(fragment.id));
    await loadHold();
  }

  return (
    <main id="main" ref={roomRef} className={styles.room}>
      <header className={styles.mast}>
        <p className={styles.kicker}>the hold</p>
        <h1 ref={titleRef} className={styles.title}>
          Not everything
          <br />
          needs an audience.
        </h1>
        <p className={styles.philosophy}>But everything deserves somewhere to exist.</p>
      </header>

      <div className={styles.field}>
      {fragments.map((fragment, index) => {
        const place = occupy(fragment.id, fragment.kind, index, compact);
        const attendedNow = fragment.id === attended?.id;
        const revisited = revisitedIds.includes(fragment.id);

        return (
          <article
            key={fragment.id}
            data-fragment
            className={`${styles.fragment} ${attendedNow ? styles.attended : styles.waiting} ${
              fragment.kind === "unfinished" ? styles.unfinished : ""
            } ${revisited ? styles.memorySlip : ""}`}
            style={{
              top: place.top,
              left: place.left,
              width: place.width,
              zIndex: attendedNow ? 20 : place.zIndex,
              transform: `rotate(${place.rotate}deg) scale(${attendedNow ? 1.03 : place.scale})`,
            }}
          >
            <button
              type="button"
              className={styles.attend}
              onClick={() => attend(fragment.id)}
              aria-pressed={attendedNow}
            >
              <span className={styles.meta}>
                {fragment.accession} · {fragment.kind} · {provenanceLabel(fragment)}
              </span>
              {fragment.title ? <span className={styles.fragmentTitle}>{fragment.title}</span> : null}
              <span className={styles.body}>{excerpt(fragment.body, fragment.kind)}</span>
            </button>
            {attendedNow ? (
              <Link
                className={styles.enter}
                href={`/held/${fragment.id}`}
                onClick={() => {
                  remember(fragment.id);
                  if (fragment.kind === "memory") {
                    localStorage.setItem(`nnh-memory-${fragment.id}`, "1");
                  }
                }}
              >
                enter
              </Link>
            ) : null}
          </article>
        );
      })}
      </div>

      {peripheral ? (
        <aside className={styles.peripheral}>
          <span className={styles.meta}>
            {peripheral.accession} · overheard
          </span>
          <p>{excerpt(peripheral.body, peripheral.kind)}</p>
          <Link href={`/held/${peripheral.id}`}>turn toward it</Link>
        </aside>
      ) : null}

      <div className={styles.roomActions}>
        <button type="button" onClick={() => void further()}>
          further in
        </button>
        <button type="button" onClick={() => router.push("/register")}>
          open the register
        </button>
      </div>
    </main>
  );
}
