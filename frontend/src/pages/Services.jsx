import { Link } from "react-router-dom";
import { ArrowRight, Truck, Globe2, MapPinned, CalendarClock, Construction, Snowflake, Container } from "lucide-react";
import PageHero from "@/components/PageHero";
import TrustCredentials from "@/components/TrustCredentials";
import CoverageSection from "@/components/CoverageSection";
import { Reveal, SectionHeading } from "@/components/Reveal";
import { CustomsGraphic, EldGraphic, TrackingGraphic } from "@/components/graphics/OpsGraphics";
import { SITE, IMAGES } from "@/data/site";
import { useLang } from "@/i18n";

const ICONS = [Truck, Construction, Globe2, MapPinned, CalendarClock, Snowflake, Container];
const IMGS = [IMAGES.aiFlatbed, IMAGES.aiHighway, IMAGES.aiReefer, IMAGES.aiChassis, IMAGES.fleet, IMAGES.aiConvoy, IMAGES.warehouse];

export default function Services() {
  const { d } = useLang();
  const p = d.servicesPage;

  return (
    <div data-testid="services-page">
      <PageHero images={[IMAGES.aiReefer, IMAGES.aiChassis, IMAGES.aiConvoy, IMAGES.aiFlatbed]} eyebrow={p.hero.eyebrow} title={p.hero.title} description={p.hero.description} />
      <TrustCredentials />
      <p className="mx-auto flex max-w-7xl flex-wrap gap-4 px-4 pt-8 text-sm sm:px-6">
        <Link to="/equipment" className="text-orange-400" data-testid="services-equipment-link">53-foot dry van equipment</Link>
        <Link to="/lanes" className="text-orange-400" data-testid="services-lanes-link">Freight lanes</Link>
      </p>

      <section className="mx-auto max-w-7xl space-y-20 px-4 py-20 sm:px-6 lg:py-28 lg:space-y-28">
        {p.details.map((s, i) => {
          const Icon = ICONS[i];
          return (
            <div key={s.title} className={`grid items-center gap-10 lg:grid-cols-2 ${i % 2 === 1 ? "lg:[&>*:first-child]:order-2" : ""}`} data-testid={`service-detail-${i}`}>
              <Reveal>
                <div className="overflow-hidden rounded-lg border border-slate-800">
                  <img src={IMGS[i]} alt={s.title} className="aspect-[16/10] w-full object-cover transition-transform duration-700 hover:scale-105" />
                </div>
              </Reveal>
              <Reveal delay={0.1}>
                <span className="flex h-12 w-12 items-center justify-center rounded-md bg-orange-600/10 text-orange-500">
                  <Icon size={22} />
                </span>
                <h2 className="font-condensed mt-5 text-3xl font-extrabold uppercase leading-none text-white sm:text-4xl">{s.title}</h2>
                <p className="mt-5 text-base leading-relaxed text-slate-400">{s.text}</p>
                <ul className="mt-6 space-y-3">
                  {s.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-3 text-sm text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-orange-600" /> {pt}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          );
        })}
      </section>

      <CoverageSection />

      <section className="relative overflow-hidden border-b border-slate-800 bg-[#0E1730]/80" data-testid="process-strip">
        <div className="absolute inset-0">
          <img src={IMAGES.warehouse} alt="" className="h-full w-full object-cover opacity-[0.1]" />
          <div className="absolute inset-0 bg-[#0E1730]/85" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <SectionHeading eyebrow={p.process.eyebrow} title={p.process.title} align="center" />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {p.process.steps.map((step, i) => (
              <Reveal key={step} delay={i * 0.1}>
                <div className="relative rounded-lg border border-slate-800 bg-[#111827]/90 p-6 text-center">
                  <p className="font-condensed text-5xl font-black text-orange-600/30">0{i + 1}</p>
                  <p className="font-condensed mt-2 text-lg font-bold uppercase tracking-wide text-white">{step}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3" data-testid="services-ops-graphics">
            {[CustomsGraphic, EldGraphic, TrackingGraphic].map((Graphic, i) => (
              <Reveal key={p.process.visuals[i].title} delay={i * 0.08}>
                <article className="overflow-hidden rounded-lg border border-slate-800 bg-[#111827]/90">
                  <Graphic />
                  <div className="p-5">
                    <h3 className="font-condensed text-lg font-bold uppercase tracking-wide text-white">{p.process.visuals[i].title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{p.process.visuals[i].text}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-12 text-center">
            <Link to="/quote" data-testid="services-quote-btn" className="font-condensed group inline-flex items-center gap-2 rounded-md bg-orange-600 px-8 py-4 text-base font-bold uppercase tracking-wider text-white transition-all hover:-translate-y-0.5 hover:bg-orange-500">
              {p.process.quote} <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <p className="font-mono-accent mt-6 text-[10px] uppercase tracking-[0.25em] text-slate-500">
              {p.process.note} — {SITE.phone} · {SITE.phone2}
            </p>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
