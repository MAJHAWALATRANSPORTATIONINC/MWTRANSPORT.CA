import { Award } from "lucide-react";
import usePrefersReducedMotion from "@/hooks/usePrefersReducedMotion";

export default function ChapterReward({ title, detail }) {
  const reduced = usePrefersReducedMotion();
  return (
    <div
      className={`mt-4 flex items-center gap-3 rounded-md border border-emerald-800/70 bg-emerald-950/40 px-4 py-3 ${
        reduced ? "" : "mw-chapter-reward"
      }`}
      data-testid="chapter-reward"
      role="status"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white">
        <Award size={18} aria-hidden="true" />
      </span>
      <div>
        <p className="font-condensed text-sm font-bold uppercase tracking-wide text-emerald-200">{title}</p>
        <p className="text-xs text-emerald-100/80">{detail}</p>
      </div>
    </div>
  );
}
