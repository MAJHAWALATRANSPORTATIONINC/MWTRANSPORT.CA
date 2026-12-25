import { Reveal, SectionHeading } from "@/components/Reveal";
import LogoWatermark from "@/components/LogoWatermark";
import { useLang } from "@/i18n";

export default function BrokerTrust() {
  const { d } = useLang();
  const b = d.brokerTrust;
  return (
    <section className="relative overflow-hidden border-b border-slate-800 bg-[#0E1730]/80" data-testid="broker-trust">
      <LogoWatermark className="-left-12 -bottom-10 w-64" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:py-20">
        <SectionHeading eyebrow={b.eyebrow} title={b.title} description={b.description} align="center" />
        <Reveal className="mt-10">
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4" data-testid="broker-names">
            {b.names.map((n) => (
              <span key={n} className="flex items-center gap-8">
                <span className="font-condensed text-2xl font-extrabold uppercase tracking-wide text-slate-500 transition-colors hover:text-white sm:text-3xl">
                  {n}
                </span>
                <span className="h-2 w-2 rotate-45 bg-orange-600" />
              </span>
            ))}
            <span className="font-mono-accent text-xs uppercase tracking-[0.25em] text-orange-500">{b.more}</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
