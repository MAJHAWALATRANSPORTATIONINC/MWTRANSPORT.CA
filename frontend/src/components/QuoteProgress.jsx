import { useLang } from "@/i18n";

const REQUIRED = ["name", "phone", "email", "origin", "destination", "freight_type"];

export default function QuoteProgress({ form }) {
  const { d } = useLang();
  const filled = REQUIRED.filter((key) => String(form[key] || "").trim()).length;
  const pct = Math.round((filled / REQUIRED.length) * 100);

  return (
    <div className="mb-6" data-testid="quote-progress">
      <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
        <span className="font-mono-accent uppercase tracking-[0.2em] text-orange-500">{d.motion.quoteProgress}</span>
        <span data-testid="quote-progress-count">
          {filled}/{REQUIRED.length}
        </span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800"
        role="progressbar"
        aria-label={d.motion.quoteProgressAria}
        aria-valuemin={0}
        aria-valuemax={REQUIRED.length}
        aria-valuenow={filled}
      >
        <div className="h-full rounded-full bg-orange-600 transition-[width] duration-300 ease-out" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
