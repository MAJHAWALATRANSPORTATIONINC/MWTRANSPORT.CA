import { useLang } from "@/i18n";

export default function Marquee() {
  const { d } = useLang();
  const row = [...d.marquee, ...d.marquee];
  return (
    <div className="overflow-hidden border-y border-slate-800 bg-[#080E1F]/80 py-5" data-testid="route-marquee">
      <div className="mw-marquee-track flex w-max items-center">
        {[0, 1].map((half) => (
          <div key={half} className="flex items-center" aria-hidden={half === 1}>
            {row.map((item, i) => (
              <span key={`${half}-${i}`} className="flex items-center">
                <span className="font-condensed px-6 text-2xl font-bold uppercase tracking-[0.12em] text-slate-500 transition-colors hover:text-white">
                  {item}
                </span>
                <span className="h-1.5 w-1.5 rotate-45 bg-orange-600" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
