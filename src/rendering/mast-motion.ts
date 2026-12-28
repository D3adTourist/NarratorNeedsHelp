export async function animateMastTitle(title: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  const { animate, splitText, stagger } = await import("animejs");
  const split = splitText(title, { chars: true });
  const motion = animate(split.chars, {
    y: [
      { to: "-0.16em", duration: 480, ease: "outQuad" },
      { to: "0em", duration: 720, ease: "outQuad" },
    ],
    rotate: { from: -6, to: 0, duration: 900, ease: "outQuad" },
    color: { from: "#9c3a34", to: "#2b211c", duration: 1100 },
    delay: stagger(28, { from: "first" }),
  });

  return () => {
    motion.pause();
    split.revert();
  };
}
