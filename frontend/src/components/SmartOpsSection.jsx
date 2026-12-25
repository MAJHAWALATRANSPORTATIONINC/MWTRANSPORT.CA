import { Reveal, SectionHeading } from "@/components/Reveal";
import CorridorGraphic from "@/components/graphics/CorridorGraphic";
import { CustomsGraphic, EldGraphic, EquipmentGraphic, TrackingGraphic } from "@/components/graphics/OpsGraphics";

const OPS_GRAPHICS = [CustomsGraphic, EldGraphic, TrackingGraphic];
const EQUIPMENT = ["van", "flatbed", "reefer"];

export default function SmartOpsSection({ content }) {
  return (
    <section className="border-b border-slate-800 bg-[#0B132B]/80" data-testid="smart-ops-section">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
        <SectionHeading eyebrow={content.eyebrow} title={content.title} description={content.description} />

        <Reveal className="mt-12">
          <p className="font-mono-accent mb-4 text-[10px] uppercase tracking-[0.25em] text-orange-500">{content.mapEyebrow}</p>
          <h3 className="font-condensed text-2xl font-extrabold uppercase text-white sm:text-3xl">{content.mapTitle}</h3>
          <div className="mt-6">
            <CorridorGraphic labels={content.map} />
          </div>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {content.cards.map((card, i) => {
            const Graphic = OPS_GRAPHICS[i];
            return (
              <Reveal key={card.title} delay={i * 0.08}>
                <article className="h-full overflow-hidden rounded-lg border border-slate-800 bg-[#111827]" data-testid={`ops-card-${i}`}>
                  <Graphic />
                  <div className="p-6">
                    <h3 className="font-condensed text-xl font-bold uppercase tracking-wide text-white">{card.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-400">{card.text}</p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-14">
          <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{content.equipmentEyebrow}</p>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {content.equipment.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.08}>
                <article className="overflow-hidden rounded-lg border border-slate-800 bg-[#111827]" data-testid={`equipment-card-${EQUIPMENT[i]}`}>
                  <EquipmentGraphic kind={EQUIPMENT[i]} />
                  <div className="p-6">
                    <h3 className="font-condensed text-xl font-bold uppercase tracking-wide text-white">{item.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-400">{item.text}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
