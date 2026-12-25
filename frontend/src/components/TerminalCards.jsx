import { MapPin } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/Reveal";
import { TERMINALS } from "@/data/site";
import { useLang } from "@/i18n";

export default function TerminalCards() {
  const { d } = useLang();
  const t = d.terminals;

  return (
    <section className="border-b border-slate-800 bg-[#0E1730]/80" data-testid="terminal-cards">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} description={t.description} />
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {TERMINALS.map((terminal, i) => (
            <Reveal key={terminal.id} delay={i * 0.08}>
              <article className="overflow-hidden rounded-xl border border-slate-800 bg-[#111827]" data-testid={`terminal-${terminal.id}`}>
                <iframe
                  title={t.labels[terminal.id]}
                  src={terminal.embedUrl}
                  className="h-48 w-full grayscale-[30%] invert-[92%] hue-rotate-180"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <div className="p-6">
                  <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{t.labels[terminal.id]}</p>
                  <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-slate-200">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-orange-500" />
                    {terminal.address}
                  </p>
                  <a
                    href={terminal.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid={`terminal-maps-${terminal.id}`}
                    className="font-condensed mt-5 inline-flex rounded-md bg-orange-600 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-orange-500"
                  >
                    {t.maps}
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
