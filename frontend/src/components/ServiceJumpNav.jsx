import { useLang } from "@/i18n";

export default function ServiceJumpNav({ items, active, onSelect }) {
  const { d } = useLang();
  return (
    <nav className="sticky top-[4.75rem] z-20 -mx-4 mb-10 overflow-x-auto border-y border-slate-800 bg-[#0B132B]/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-lg sm:border" data-testid="service-jump-nav" aria-label={d.motion.serviceSelect}>
      <div className="flex min-w-max gap-2">
        {items.map((item, i) => {
          const selected = active === i;
          return (
            <button
              key={item}
              type="button"
              onClick={() => onSelect(i)}
              data-testid={`service-jump-${i}`}
              aria-pressed={selected}
              className={`rounded-md border px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide transition-colors ${
                selected
                  ? "border-orange-500 bg-orange-600/15 text-orange-300"
                  : "border-slate-700 text-slate-300 hover:border-orange-700 hover:text-white"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
