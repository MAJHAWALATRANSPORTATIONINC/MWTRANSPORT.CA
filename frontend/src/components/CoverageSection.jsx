import { Route, MapPin } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/Reveal";
import CoverageMap from "@/components/CoverageMap";
import { useLang } from "@/i18n";

export default function CoverageSection() {
  const { d } = useLang();
  const c = d.home.coverage;
  return (
    <section className="relative overflow-hidden border-b border-slate-800 bg-[#0B132B]/80" data-testid="coverage-map-section">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
        <SectionHeading eyebrow={c.eyebrow} title={c.title} description={c.description} />
        <Reveal className="mt-12">
          <CoverageMap />
          <div className="mt-6 flex flex-wrap items-center gap-3" data-testid="proven-lanes">
            <span className="rounded-md bg-orange-600 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white" data-testid="capacity-ready-badge">
              {c.readyNow}: {c.readyRegions}
            </span>
            <span className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{c.provenLabel}</span>
            {c.lanes.map((l) => (
              <span key={l} className="flex items-center gap-2 rounded-md border border-slate-800 bg-[#111827] px-4 py-2.5 text-xs font-semibold text-slate-200">
                <Route size={13} className="text-orange-500" /> {l}
              </span>
            ))}
          </div>
          <div className="mt-8 border-t border-slate-800/70 pt-8" data-testid="cities-served">
            <p className="font-mono-accent mb-4 text-[10px] uppercase tracking-[0.25em] text-orange-500">{c.citiesLabel}</p>
            <div className="flex flex-wrap gap-2">
              {c.cities.map((city) => (
                <span key={city} className="flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#111827] px-3 py-1.5 text-xs text-slate-300">
                  <MapPin size={11} className="text-orange-500" /> {city}
                </span>
              ))}
              <span className="font-mono-accent flex items-center px-2 text-[11px] uppercase tracking-[0.2em] text-slate-500">
                {c.citiesMore}
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
