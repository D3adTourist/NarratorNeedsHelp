export type InkFieldHandle = {
  destroy: () => void;
};

type Wash = {
  x: number;
  y: number;
  radius: number;
  driftX: number;
  driftY: number;
  rgb: [number, number, number];
  alpha: number;
};

type Filament = {
  y: number;
  amplitude: number;
  frequency: number;
  phase: number;
  speed: number;
  rgb: [number, number, number];
  width: number;
};

type Bloom = {
  x: number;
  y: number;
  radius: number;
  life: number;
  rgb: [number, number, number];
};

type Breath = {
  tension: number;
};

const WASH_COLORS: Array<[number, number, number]> = [
  [196, 90, 76],
  [47, 92, 76],
  [60, 74, 110],
  [211, 154, 60],
  [111, 154, 132],
];

const FILAMENT_COLORS: Array<[number, number, number]> = [
  [156, 58, 52],
  [47, 92, 76],
  [60, 74, 110],
  [196, 139, 114],
];

function rgba([r, g, b]: [number, number, number], alpha: number) {
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function compactViewport() {
  return window.matchMedia("(max-width: 800px), (pointer: coarse)").matches;
}

export async function mountInkField(canvas: HTMLCanvasElement): Promise<InkFieldHandle> {
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) {
    return { destroy() {} };
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const compact = compactViewport();
  const dprCap = compact ? 1.35 : 1.85;
  const filamentCount = compact ? 11 : 24;
  const pointer = { x: 0.5, y: 0.42, active: 0 };
  const breath: Breath = { tension: 0.72 };
  const blooms: Bloom[] = [];

  const washes: Wash[] = WASH_COLORS.map((rgb, index) => ({
    x: 0.16 + index * 0.17,
    y: 0.18 + (index % 3) * 0.26,
    radius: compact ? 0.38 + index * 0.03 : 0.34 + index * 0.04,
    driftX: 0.03 + index * 0.008,
    driftY: 0.024 + index * 0.006,
    rgb,
    alpha: compact ? 0.28 : 0.34,
  }));

  const ribbons: Filament[] = Array.from({ length: compact ? 3 : 5 }, (_, index) => ({
    y: 0.18 + index * (compact ? 0.24 : 0.16),
    amplitude: compact ? 28 : 46,
    frequency: 0.0034 + index * 0.0007,
    phase: index * 1.4,
    speed: 0.11 + index * 0.03,
    rgb: WASH_COLORS[index % WASH_COLORS.length],
    width: compact ? 10 : 16,
  }));

  const filaments: Filament[] = Array.from({ length: filamentCount }, (_, index) => ({
    y: (index + 0.6) / filamentCount,
    amplitude: 10 + (index % 5) * 6,
    frequency: 0.006 + (index % 7) * 0.0014,
    phase: index * 0.73,
    speed: 0.18 + (index % 4) * 0.05,
    rgb: FILAMENT_COLORS[index % FILAMENT_COLORS.length],
    width: index % 4 === 0 ? 1.8 : 1.15,
  }));

  let width = 0;
  let height = 0;
  let frame = 0;
  let running = true;
  const start = performance.now();

  const resize = () => {
    const nextWidth = window.innerWidth;
    const nextHeight = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    width = nextWidth;
    height = nextHeight;
    canvas.width = Math.floor(nextWidth * dpr);
    canvas.height = Math.floor(nextHeight * dpr);
    canvas.style.width = `${nextWidth}px`;
    canvas.style.height = `${nextHeight}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = (now: number) => {
    const t = (now - start) / 1000;
    context.fillStyle = "#e6c4b0";
    context.fillRect(0, 0, width, height);

    for (const wash of washes) {
      const cx = (wash.x + Math.sin(t * wash.driftX * 8) * 0.08) * width;
      const cy = (wash.y + Math.cos(t * wash.driftY * 7) * 0.07) * height;
      const radius = wash.radius * Math.max(width, height) * (0.92 + breath.tension * 0.12);
      const gradient = context.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius);
      gradient.addColorStop(0, rgba(wash.rgb, wash.alpha * breath.tension));
      gradient.addColorStop(1, rgba(wash.rgb, 0));
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);
    }

    const px = pointer.x * width;
    const py = pointer.y * height;

    context.lineCap = "round";
    for (const ribbon of ribbons) {
      context.beginPath();
      context.strokeStyle = rgba(ribbon.rgb, 0.1 + breath.tension * 0.08);
      context.lineWidth = ribbon.width;
      for (let x = -20; x <= width + 20; x += compact ? 18 : 12) {
        const y =
          ribbon.y * height +
          Math.sin(x * ribbon.frequency + t * ribbon.speed + ribbon.phase) * ribbon.amplitude;
        if (x === -20) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
    }

    for (const filament of filaments) {
      context.beginPath();
      context.strokeStyle = rgba(filament.rgb, 0.28 + breath.tension * 0.16);
      context.lineWidth = filament.width;
      for (let x = -12; x <= width + 12; x += compact ? 14 : 9) {
        const dx = x - px;
        const dy = filament.y * height - py;
        const influence = pointer.active * Math.exp(-(dx * dx + dy * dy) / (compact ? 28000 : 52000));
        const wave =
          Math.sin(x * filament.frequency + t * filament.speed + filament.phase) *
          filament.amplitude *
          (0.85 + breath.tension * 0.7);
        const y = filament.y * height + wave + influence * (py - filament.y * height) * 0.18;
        if (x === -12) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
    }

    for (let index = blooms.length - 1; index >= 0; index -= 1) {
      const bloom = blooms[index];
      bloom.life -= compact ? 0.018 : 0.012;
      bloom.radius += compact ? 2.4 : 3.1;
      if (bloom.life <= 0) {
        blooms.splice(index, 1);
        continue;
      }
      const gradient = context.createRadialGradient(
        bloom.x,
        bloom.y,
        0,
        bloom.x,
        bloom.y,
        bloom.radius,
      );
      gradient.addColorStop(0, rgba(bloom.rgb, 0.22 * bloom.life));
      gradient.addColorStop(1, rgba(bloom.rgb, 0));
      context.fillStyle = gradient;
      context.beginPath();
      context.arc(bloom.x, bloom.y, bloom.radius, 0, Math.PI * 2);
      context.fill();
    }
  };

  const tick = (now: number) => {
    if (!running) return;
    if (!document.hidden) draw(now);
    frame = window.requestAnimationFrame(tick);
  };

  const onPointer = (event: PointerEvent) => {
    pointer.x = event.clientX / Math.max(width, 1);
    pointer.y = event.clientY / Math.max(height, 1);
    pointer.active = 1;
  };

  const onLeave = () => {
    pointer.active = 0;
  };

  const onPress = (event: PointerEvent) => {
    blooms.push({
      x: event.clientX,
      y: event.clientY,
      radius: compact ? 18 : 24,
      life: 1,
      rgb: WASH_COLORS[blooms.length % WASH_COLORS.length],
    });
    if (blooms.length > 8) blooms.shift();
  };

  resize();
  draw(performance.now());

  if (reduced) {
    window.addEventListener("resize", resize);
    return {
      destroy() {
        window.removeEventListener("resize", resize);
      },
    };
  }

  const anime = await import("animejs");
  const breathMotion = anime.animate(breath, {
    tension: [{ to: 1, duration: 5200 }, { to: 0.58, duration: 6400 }],
    ease: "inOutSine",
    loop: true,
  });

  const washMotion = washes.map((wash, index) =>
    anime.animate(wash, {
      x: wash.x + (index % 2 === 0 ? 0.12 : -0.1),
      y: wash.y + (index % 2 === 0 ? -0.08 : 0.1),
      duration: 9000 + index * 1400,
      ease: "inOutSine",
      loop: true,
      alternate: true,
    }),
  );

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("pointerdown", onPress, { passive: true });
  window.addEventListener("pointerleave", onLeave);
  frame = window.requestAnimationFrame(tick);

  return {
    destroy() {
      running = false;
      window.cancelAnimationFrame(frame);
      breathMotion.pause();
      washMotion.forEach((motion) => motion.pause());
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPress);
      window.removeEventListener("pointerleave", onLeave);
    },
  };
}
