import { Link } from "react-router-dom";
import { CheckCircle2, Truck, Globe2, Wallet, HeartPulse, Headset, Wrench, Warehouse, ChevronRight } from "lucide-react";
import PageHero from "@/components/PageHero";
import { Reveal, SectionHeading } from "@/components/Reveal";
import { SITE, IMAGES } from "@/data/site";
import { useLang } from "@/i18n";

const PERK_ICONS = [Truck, Globe2, Wallet, HeartPulse];
const ROLE_ICONS = { driver: Truck, dispatcher: Headset, mechanic: Wrench, shunter: Warehouse };

export default function Careers() {
  const { d } = useLang();
  const p = d.careersPage;
  const a = d.applyPage;

  return (
    <div data-testid="careers-page">
      <PageHero
        images={[IMAGES.fleetLowboy, IMAGES.fleetPair, IMAGES.fleetNight]}
        eyebrow={p.hero.eyebrow}
        title={p.hero.title}
        description={p.hero.description}
        variant="drive"
      />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading eyebrow={p.why.eyebrow} title={p.why.title} description={p.why.description} />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {p.perks.map((perk, i) => {
            const Icon = PERK_ICONS[i];
            return (
              <Reveal key={perk.title} delay={i * 0.08}>
                <div className="h-full rounded-lg border border-slate-800 bg-[#111827] p-7 mw-card-react" data-testid={`perk-card-${i}`} tabIndex={0}>
                  <span className="flex h-12 w-12 items-center justify-center rounded-md bg-orange-600/10 text-orange-500">
                    <Icon size={22} />
                  </span>
                  <h3 className="font-condensed mt-5 text-xl font-bold uppercase tracking-wide text-white">{perk.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{perk.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-20 max-w-3xl">
          <Reveal>
            <div className="rounded-lg border border-slate-800 bg-[#0E1730]/80 p-8">
              <h2 className="font-condensed text-2xl font-extrabold uppercase text-white">{p.lookFor}</h2>
              <ul className="mt-6 space-y-4">
                {p.requirements.map((r) => (
                  <li key={r} className="flex items-start gap-3 text-sm leading-relaxed text-slate-300">
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-orange-500" /> {r}
                  </li>
                ))}
              </ul>
              <p className="font-mono-accent mt-8 text-[10px] uppercase leading-relaxed tracking-[0.2em] text-slate-500">
                {p.questions} {SITE.phone} · {SITE.hrEmail}
              </p>
            </div>
          </Reveal>
        </div>

        <div className="mt-20">
          <SectionHeading eyebrow={a.rolesEyebrow} title={a.rolesTitle} />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {a.roles.map((r, i) => {
              const Icon = ROLE_ICONS[r.id];
              return (
                <Reveal key={r.id} delay={i * 0.07}>
                  <Link
                    to={`/careers/${r.id}`}
                    data-testid={`role-card-${r.id}`}
                    className="group mw-role-stripe block h-full rounded-lg border border-slate-800 bg-[#111827] p-6 transition-all hover:-translate-y-1 hover:border-orange-500"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-md bg-orange-600/10 text-orange-500 transition-colors group-hover:bg-orange-600 group-hover:text-white">
                      <Icon size={20} />
                    </span>
                    <h3 className="font-condensed mt-4 text-lg font-bold uppercase tracking-wide text-white">{r.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">{r.desc}</p>
                    <span className="font-mono-accent mt-4 inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-orange-500">
                      {a.applyCta} <ChevronRight size={13} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
