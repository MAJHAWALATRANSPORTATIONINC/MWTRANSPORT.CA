import { Link } from "react-router-dom";
import { ArrowRight, MapPinned, Snowflake, Truck, Zap } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/Reveal";
import { useLang } from "@/i18n";

const EQUIP_ICONS = [Truck, Snowflake, Truck, Zap];

export default function LanesAndSteps() {
  const { d } = useLang();
  const t = d.lanes;

  return (
    <section className="border-b border-slate-800 bg-[#080E1F]/80" data-testid="lanes-and-steps">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} description={t.description} />

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {t.lanes.map((lane, i) => (
            <Reveal key={lane.title} delay={i * 0.08}>
              <article className="flex h-full flex-col rounded-xl border border-slate-800 bg-[#111827] p-6" data-testid={`lane-card-${i}`}>
                <span className="flex h-11 w-11 items-center justify-center rounded-md bg-orange-600/10 text-orange-500">
                  <MapPinned size={20} />
                </span>
                <h3 className="font-condensed mt-4 text-2xl font-extrabold uppercase text-white">{lane.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-400">{lane.text}</p>
                <Link
                  to={`/quote?origin=${encodeURIComponent(lane.origin)}&destination=${encodeURIComponent(lane.destination)}&freight=${encodeURIComponent(lane.freight)}`}
                  data-testid={`quote-lane-${i}`}
                  className="font-condensed mt-6 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-orange-500 hover:text-orange-400"
                >
                  {t.quoteLane} <ArrowRight size={16} />
                </Link>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.equipment.map((item, i) => {
            const Icon = EQUIP_ICONS[i] || Truck;
            return (
              <Reveal key={item.title} delay={i * 0.06}>
                <div className="rounded-lg border border-slate-800 bg-[#0E1730]/80 p-5" data-testid={`equipment-card-${i}`}>
                  <Icon size={18} className="text-orange-500" />
                  <h3 className="font-condensed mt-3 text-lg font-bold uppercase text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-400">{item.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-16" data-testid="ship-steps">
          <SectionHeading eyebrow={t.stepsEyebrow} title={t.stepsTitle} description={t.stepsDescription} />
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {t.steps.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.08}>
                <div className="h-full rounded-xl border border-slate-800 bg-[#111827] p-7" data-testid={`ship-step-${i}`}>
                  <p className="font-condensed text-4xl font-black text-orange-500">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="font-condensed mt-3 text-2xl font-extrabold uppercase text-white">{step.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-8">
            <Link
              to="/quote"
              data-testid="steps-quote-btn"
              className="font-condensed inline-flex items-center gap-2 rounded-md bg-orange-600 px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-white hover:bg-orange-500"
            >
              {t.quoteCta} <ArrowRight size={16} />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
