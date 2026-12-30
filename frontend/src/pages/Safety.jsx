import { ShieldCheck, Clock, Cpu, FileCheck2, Globe2, Wrench, UserCheck, Landmark, Snowflake, ChevronRight } from "lucide-react";
import PageHero from "@/components/PageHero";
import { Reveal, SectionHeading } from "@/components/Reveal";
import { IMAGES } from "@/data/site";
import { useLang } from "@/i18n";
import { CustomsGraphic, EldGraphic, TrackingGraphic } from "@/components/graphics/OpsGraphics";

const PILLAR_ICONS = [Clock, Cpu, Landmark, Globe2, Wrench, UserCheck];

export default function Safety() {
  const { d, lang } = useLang();
  const p = d.safetyPage;
  const w = lang === "fr"
    ? { eyebrow: "Portail de formation des chauffeurs", title: "Formation commerciale — 8 chapitres + quiz", text: "Inspections, heures de service, arrimage, douanes, conduite défensive, hiver, urgences et fatigue — avec quiz notés et dossier d'achèvement imprimable.", cta: "Ouvrir le portail de formation" }
    : { eyebrow: "Driver Training Portal", title: "Commercial Driver Training — 8 Chapters + Quizzes", text: "Inspections, hours of service, cargo, customs, defensive driving, winter, emergencies and fatigue — with scored quizzes and a printable completion record.", cta: "Open the Training Portal" };

  return (
    <div data-testid="safety-page">
      <PageHero images={[IMAGES.fleetWinter, IMAGES.fleetNight, IMAGES.fleetForest]} eyebrow={p.hero.eyebrow} title={p.hero.title} description={p.hero.description} variant="shield" />

      <section className="border-b border-slate-800 bg-[#0E1730]/80" data-testid="authority-band">
        <div className="mx-auto grid max-w-7xl gap-px sm:grid-cols-3">
          {p.authority.map((item, i) => (
            <Reveal key={item.label} delay={i * 0.08} className="px-6 py-10 text-center">
              <p className="font-mono-accent text-[10px] uppercase tracking-[0.3em] text-slate-400">{item.label}</p>
              <p className="font-condensed mt-2 text-3xl font-black uppercase text-white sm:text-4xl" data-testid={`authority-${i}`}>{item.value}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden border-b border-slate-800 bg-[#080E1F]/80" data-testid="fmcsa-snapshot">
        <div className="mw-diagonal-lines pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <SectionHeading eyebrow={p.fmcsa.eyebrow} title={p.fmcsa.title} description={p.fmcsa.description} />
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {p.fmcsa.status.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.08}>
                <div className="rounded-lg border border-slate-800 bg-[#111827] p-6 text-center" data-testid={`fmcsa-status-${i}`}>
                  <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-slate-500">{s.label}</p>
                  <p className={`font-condensed mt-2 text-2xl font-black uppercase ${i === 0 ? "text-emerald-400" : "text-white"}`}>{s.value}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-8">
            <div className="overflow-x-auto rounded-lg border border-slate-800" data-testid="fmcsa-table">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 bg-[#0E1730]/80">
                    {p.fmcsa.tableHeaders.map((h) => (
                      <th key={h} className="font-mono-accent px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {p.fmcsa.tableRows.map((row, ri) => (
                    <tr key={row[0]} className={ri % 2 === 0 ? "bg-[#111827]" : "bg-[#0D1526]"}>
                      {row.map((cell, ci) => (
                        <td key={ci} className={`px-5 py-4 ${ci === 0 ? "font-semibold text-white" : "text-slate-300"} ${ci === 3 && cell.startsWith("0") ? "font-bold text-emerald-400" : ""}`}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>

          <Reveal className="mt-6">
            <div className="rounded-lg border border-orange-900/60 bg-orange-950/20 p-6" data-testid="fmcsa-highlight">
              <p className="text-sm font-semibold leading-relaxed text-orange-200 sm:text-base">{p.fmcsa.highlight}</p>
              <p className="mt-3 text-xs text-slate-400">{p.fmcsa.crashes}</p>
            </div>
          </Reveal>

          <Reveal className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="max-w-xl text-xs leading-relaxed text-slate-500">{p.fmcsa.asOf}. {p.fmcsa.note}</p>
            <a
              href="https://safer.fmcsa.dot.gov/query.asp?searchtype=ANY&query_type=queryCarrierSnapshot&query_param=USDOT&query_string=4163476"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="fmcsa-live-link"
              className="font-condensed rounded-md border border-orange-700 px-5 py-3 text-sm font-bold uppercase tracking-wider text-orange-400 transition-colors hover:bg-orange-600 hover:text-white"
            >
              {p.fmcsa.link} ↗
            </a>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
        <SectionHeading eyebrow={p.commitment.eyebrow} title={p.commitment.title} description={p.commitment.description} />
        <div className="mt-10 grid gap-4 md:grid-cols-3" data-testid="safety-ops-graphics">
          {[CustomsGraphic, EldGraphic, TrackingGraphic].map((Graphic, i) => (
            <Reveal key={p.visuals[i].title} delay={i * 0.08}>
              <article className="overflow-hidden rounded-lg border border-slate-800 bg-[#111827]">
                <Graphic />
                <div className="p-5">
                  <h3 className="font-condensed text-lg font-bold uppercase tracking-wide text-white">{p.visuals[i].title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{p.visuals[i].text}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {p.pillars.map((pl, i) => {
            const Icon = PILLAR_ICONS[i];
            return (
              <Reveal key={pl.title} delay={(i % 3) * 0.08}>
                <div className="h-full rounded-lg border border-slate-800 bg-[#111827] p-7 mw-card-react" data-testid={`safety-pillar-${i}`} tabIndex={0}>
                  <span className="flex h-12 w-12 items-center justify-center rounded-md bg-orange-600/10 text-orange-500">
                    <Icon size={22} />
                  </span>
                  <h3 className="font-condensed mt-5 text-xl font-bold uppercase tracking-wide text-white">{pl.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{pl.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24" data-testid="ctpat-section">
        <div className="rounded-lg border border-orange-900/50 bg-[#0E1730]/80 p-8 sm:p-12">
          <div className="flex flex-wrap items-start gap-6">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-orange-600 text-white">
              <ShieldCheck size={30} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{p.ctpat.eyebrow}</p>
              <h2 className="font-condensed mt-2 text-3xl font-extrabold uppercase leading-none text-white sm:text-4xl">{p.ctpat.title}</h2>
              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">{p.ctpat.text}</p>
            </div>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {p.ctpat.points.map((pt, i) => (
              <Reveal key={pt.t} delay={i * 0.07}>
                <div className="h-full rounded-lg border border-slate-800 bg-[#111827] p-5 mw-card-react" data-testid={`ctpat-point-${i}`} tabIndex={0}>
                  <h3 className="font-condensed text-base font-bold uppercase tracking-wide text-orange-500">{pt.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{pt.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-slate-800 bg-[#080E1F]/80" data-testid="winter-teaser">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.4fr_1fr] lg:py-16">
          <Reveal>
            <div className="flex items-start gap-5">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-orange-600 text-white">
                <Snowflake size={26} />
              </span>
              <div>
                <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{w.eyebrow}</p>
                <h2 className="font-condensed mt-2 text-3xl font-extrabold uppercase leading-none text-white">{w.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">{w.text}</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a href="/training" data-testid="safety-training-link" className="font-condensed inline-flex items-center gap-2 rounded-md bg-orange-600 px-6 py-3 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-orange-500">
                    {w.cta} <ChevronRight size={16} />
                  </a>
                  <a href="/safety-rules" data-testid="safety-rules-link" className="font-condensed inline-flex items-center gap-2 rounded-md border border-slate-700 px-6 py-3 text-sm font-bold uppercase tracking-wider text-slate-300 transition-colors hover:border-orange-500 hover:text-orange-400">
                    {lang === "fr" ? "Règles de sécurité" : "Driver Safety Rules"} <ChevronRight size={16} />
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="overflow-hidden rounded-lg border border-slate-800">
              <img src={IMAGES.fleetNight} alt="Majha Wala truck fueling during a night snowfall" className="aspect-[4/3] w-full object-cover" data-testid="winter-photo" />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-slate-800 bg-[#080E1F]/80">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-20" data-testid="insurance-statement">
          <Reveal>
            <div className="flex items-start gap-5">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-orange-600 text-white">
                <FileCheck2 size={26} />
              </span>
              <div>
                <h2 className="font-condensed text-3xl font-extrabold uppercase leading-none text-white">{p.insurance.title}</h2>
                <p className="mt-4 text-base leading-relaxed text-slate-400">{p.insurance.text}</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="grid grid-cols-2 gap-3">
              {p.badges.map((b) => (
                <div key={b} className="flex items-center gap-2 rounded-md border border-slate-800 bg-[#111827] px-4 py-3.5">
                  <ShieldCheck size={15} className="shrink-0 text-orange-500" />
                  <span className="font-mono-accent text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-300">{b}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:py-20" data-testid="safety-closing">
        <Reveal>
          <p className="text-base leading-relaxed text-slate-400 sm:text-lg">
            {p.closing1}{" "}
            <a href="/terms" className="text-orange-500 underline-offset-4 hover:underline">{p.closingLink}</a>{" "}
            {p.closing2}
          </p>
        </Reveal>
      </section>
    </div>
  );
}
