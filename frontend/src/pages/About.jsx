import { Link } from "react-router-dom";
import { ArrowRight, Compass, Handshake, Gauge } from "lucide-react";
import PageHero from "@/components/PageHero";
import DualVideoShowcase from "@/components/DualVideoShowcase";
import LogisticsShowcase from "@/components/LogisticsShowcase";
import BrokerTrust from "@/components/BrokerTrust";
import { Reveal, SectionHeading } from "@/components/Reveal";
import { SITE, IMAGES } from "@/data/site";
import { useLang } from "@/i18n";

const VALUE_ICONS = [Compass, Handshake, Gauge];

export default function About() {
  const { d } = useLang();
  const p = d.aboutPage;

  return (
    <div data-testid="about-page">
      <PageHero images={[IMAGES.fleetForest, IMAGES.fleetPair, IMAGES.fleetWinter]} eyebrow={p.hero.eyebrow} title={p.hero.title} description={p.hero.description} />

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <Reveal>
            <SectionHeading eyebrow={p.story.eyebrow} title={p.story.title} />
            <div className="mt-6 space-y-5 text-base leading-relaxed text-slate-400">
              {p.story.paras.map((para, i) => (
                <p key={i} className={i === 1 ? "" : ""}>
                  {i === 1 ? (
                    <>
                      {para.split("Tarnjit Singh")[0]}
                      <span className="font-semibold text-white">Tarnjit Singh</span>
                      {para.split("Tarnjit Singh")[1]}
                    </>
                  ) : (
                    para
                  )}
                </p>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="overflow-hidden rounded-lg border border-slate-800">
              <img src={IMAGES.fleetPair} alt="Majha Wala trucks 905 and 904 parked side by side" className="aspect-[4/3] w-full object-cover" />
            </div>
            <div className="mt-6 rounded-lg border border-slate-800 bg-[#111827] p-6" data-testid="related-entities">
              <p className="font-mono-accent text-[10px] uppercase tracking-[0.3em] text-orange-500">{p.group.label}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">{p.group.text}</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:pb-28">
        <DualVideoShowcase content={d.home.video} />
      </section>

      <section className="border-y border-slate-800 bg-[#080E1F]/80" data-testid="about-logistics-showcase">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
          <LogisticsShowcase content={d.home.showcase} />
        </div>
      </section>

      <section className="border-y border-slate-800 bg-[#0E1730]/80">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
          <SectionHeading eyebrow={p.philosophy.eyebrow} title={p.philosophy.title} align="center" />
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {p.values.map((v, i) => {
              const Icon = VALUE_ICONS[i];
              return (
                <Reveal key={v.title} delay={i * 0.1}>
                  <div className="h-full rounded-lg border border-slate-800 bg-[#111827] p-8 text-center" data-testid={`value-card-${i}`}>
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-md bg-orange-600/10 text-orange-500">
                      <Icon size={22} />
                    </span>
                    <h3 className="font-condensed mt-5 text-xl font-bold uppercase tracking-wide text-white">{v.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-400">{v.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <BrokerTrust />

      <section className="relative isolate overflow-hidden" data-testid="about-cta">
        <div className="absolute inset-0 -z-10">
          <img src={IMAGES.fleetFront} alt="" className="h-full w-full object-cover opacity-[0.15]" />
          <div className="absolute inset-0 bg-[#0B132B]/85" />
        </div>
        <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:py-24">
        <Reveal>
          <h2 className="font-condensed text-4xl font-black uppercase leading-[0.95] text-white sm:text-5xl">{p.cta.title}</h2>
          <p className="mx-auto mt-5 max-w-xl text-base text-slate-400">{p.cta.text}</p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link to="/quote" data-testid="about-quote-btn" className="font-condensed group inline-flex items-center gap-2 rounded-md bg-orange-600 px-8 py-4 text-base font-bold uppercase tracking-wider text-white transition-all hover:-translate-y-0.5 hover:bg-orange-500">
              {p.cta.quote} <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <a href={SITE.phoneHref} data-testid="about-call-btn" className="font-condensed rounded-md border border-slate-500 px-8 py-4 text-base font-bold uppercase tracking-wider text-white transition-colors hover:border-orange-500 hover:text-orange-400">
              {SITE.phone}
            </a>
          </div>
        </Reveal>
        </div>
      </section>
    </div>
  );
}
