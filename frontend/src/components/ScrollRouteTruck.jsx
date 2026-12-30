import { useEffect, useState } from "react";
import { Truck } from "lucide-react";
import usePrefersReducedMotion from "@/hooks/usePrefersReducedMotion";
import { useLang } from "@/i18n";

export default function ScrollRouteTruck() {
  const { d } = useLang();
  const reduced = usePrefersReducedMotion();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (reduced) {
      setProgress(0.18);
      return undefined;
    }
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
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced]);

  return (
    <section className="border-b border-slate-800 bg-[#0B132B]" data-testid="scroll-route-truck" aria-label={d.motion.routeLabel}>
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        <p className="font-mono-accent mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-orange-500">
          {d.motion.routeLabel}
        </p>
        <div className="relative h-10 overflow-hidden rounded-md border border-slate-800 bg-[#111827]">
          <div className="absolute inset-x-3 top-1/2 h-px -translate-y-1/2 bg-slate-700" />
          <div
            className="absolute inset-x-3 top-1/2 h-0.5 origin-left -translate-y-1/2 bg-orange-600"
            style={{ transform: `translateY(-50%) scaleX(${progress})` }}
          />
          <div
            className="absolute top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-orange-500 bg-[#0B132B] text-orange-400 shadow-lg shadow-orange-950/40"
            style={{ left: `calc(0.75rem + ${progress} * (100% - 2.75rem))` }}
            data-testid="scroll-route-truck-marker"
          >
            <Truck size={15} aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
