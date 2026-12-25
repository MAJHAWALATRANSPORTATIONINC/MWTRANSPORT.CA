import { Snowflake, ChevronRight } from "lucide-react";
import PageHero from "@/components/PageHero";
import QuizBlock from "@/components/QuizBlock";
import { Reveal, SectionHeading } from "@/components/Reveal";
import { IMAGES } from "@/data/site";
import { useLang } from "@/i18n";
import { winterProgram as winterEn } from "@/i18n/safety-en";
import { winterProgram as winterFr } from "@/i18n/safety-fr";

export default function Training() {
  const { d, lang } = useLang();
  const w = lang === "fr" ? winterFr : winterEn;
  const t = d.trainingPage;

  return (
    <div data-testid="training-page">
      <PageHero
        images={[IMAGES.fleetNight, IMAGES.fleetWinter, IMAGES.aiConvoy]}
        eyebrow={t.hero.eyebrow}
        title={t.hero.title}
        description={t.hero.description}
      />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <SectionHeading eyebrow={w.eyebrow} title={w.title} description={w.intro} />
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {w.modules.map((m, i) => (
            <Reveal key={m.title} delay={(i % 2) * 0.08}>
              <div className="h-full rounded-lg border border-slate-800 bg-[#111827] p-7" data-testid={`winter-module-${i}`}>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-orange-600/10 text-orange-500">
                    <Snowflake size={18} />
                  </span>
                  <span className="font-mono-accent rounded bg-slate-800 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-300">
                    {w.moduleLabel} {i + 1} · {m.duration}
                  </span>
                </div>
                <h3 className="font-condensed mt-4 text-lg font-bold uppercase tracking-wide text-white">{m.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {m.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-400">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" /> {pt}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-16 rounded-lg border border-slate-800 bg-[#111827] p-6 sm:p-8" data-testid="winter-quiz-section">
          <QuizBlock quiz={t.quiz} title={t.quizTitle} desc={t.quizDesc} prefix="winter" />
        </div>

        <Reveal className="mt-10 text-center">
          <a
            href="/safety-rules"
            data-testid="training-rules-link"
            className="font-condensed inline-flex items-center gap-2 rounded-md border border-orange-700 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-orange-400 transition-colors hover:bg-orange-600 hover:text-white"
          >
            {w.rulesCta} <ChevronRight size={16} />
          </a>
        </Reveal>
      </section>
    </div>
  );
}
