import { useEffect, useState } from "react";
import usePrefersReducedMotion from "@/hooks/usePrefersReducedMotion";
import { useLang } from "@/i18n";

export default function ReadingProgress() {
  const { d } = useLang();
  const reduced = usePrefersReducedMotion();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed left-0 right-0 top-[4.25rem] z-40 h-1 bg-slate-800/80 md:top-[7.25rem]"
      data-testid="reading-progress"
      role="progressbar"
      aria-label={d.motion.readingProgress}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
    >
      <div
        className={`h-full bg-orange-600 ${reduced ? "" : "transition-[width] duration-150"}`}
        style={{ width: `${progress * 100}%` }}
      />
    </div>
  );
}
