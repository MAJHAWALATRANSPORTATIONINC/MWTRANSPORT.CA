import { ShieldCheck, ChevronRight, Download } from "lucide-react";
import PageHero from "@/components/PageHero";
import QuizBlock from "@/components/QuizBlock";
import { Reveal } from "@/components/Reveal";
import { API, IMAGES } from "@/data/site";
import { useLang } from "@/i18n";
import { rulesPage as rulesEn } from "@/i18n/safety-en";
import { rulesPage as rulesFr } from "@/i18n/safety-fr";

export default function SafetyRules() {
  const { lang } = useLang();
  const p = lang === "fr" ? rulesFr : rulesEn;

  return (
    <div data-testid="safety-rules-page">
      <PageHero images={[IMAGES.fleetPair, IMAGES.fleetNight, IMAGES.fleetForest]} eyebrow={p.hero.eyebrow} title={p.hero.title} description={p.hero.description} />

      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="space-y-12">
          {p.chapters.map((ch, ci) => (
            <Reveal key={ch.title} delay={0.05}>
              <div className="rounded-lg border border-slate-800 bg-[#111827] p-7 sm:p-9" data-testid={`rules-chapter-${ci}`}>
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-orange-600/10 text-orange-500">
                    <ShieldCheck size={20} />
                  </span>
                  <h2 className="font-condensed text-2xl font-extrabold uppercase tracking-wide text-white">{ch.title}</h2>
                </div>
                <ul className="mt-6 space-y-3.5">
                  {ch.rules.map((r, ri) => (
                    <li key={ri} className="flex items-start gap-3 text-sm leading-relaxed text-slate-300">
                      <ChevronRight size={16} className="mt-0.5 shrink-0 text-orange-500" /> {r}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-5 rounded-lg border border-orange-900/40 bg-[#0E1730] p-7" data-testid="rules-pdf-block">
            <div className="max-w-xl">
              <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{p.pdf.button}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{p.pdf.desc}</p>
            </div>
            <a
              href={`${API}/rules-pdf?lang=${lang}`}
              download
              data-testid="rules-pdf-download"
              className="font-condensed flex items-center gap-2 rounded-md bg-orange-600 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-orange-500"
            >
              <Download size={16} /> {p.pdf.button}
            </a>
          </div>
        </Reveal>

        <Reveal className="mt-10">
          <div className="rounded-lg border border-slate-800 bg-[#111827] p-7 sm:p-9" data-testid="rules-quiz-section">
            <QuizBlock quiz={p.quiz} title={p.quiz.title} desc={p.quiz.desc} prefix="rules" />
          </div>
        </Reveal>

        <Reveal className="mt-12">
          <p className="rounded-lg border border-orange-900/40 bg-[#0E1730] p-6 text-center text-sm leading-relaxed text-slate-300" data-testid="rules-closing">
            {p.closing}
          </p>
        </Reveal>
      </section>
    </div>
  );
}
