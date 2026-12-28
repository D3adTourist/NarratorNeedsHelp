"use client";

import { useEffect, useRef } from "react";
import { mountInkField } from "@/rendering/ink-field";
import styles from "./weather.module.css";

export function RoomWeather() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let handle: { destroy: () => void } | undefined;
    let cancelled = false;

    void mountInkField(canvas).then((mounted) => {
      if (cancelled) {
        mounted.destroy();
        return;
      }
      handle = mounted;
    });

    return () => {
      cancelled = true;
      handle?.destroy();
    };
  }, []);

  return (
    <div className={styles.weather} aria-hidden="true">
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
