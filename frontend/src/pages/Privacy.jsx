import { Reveal } from "@/components/Reveal";
import ReadingProgress from "@/components/ReadingProgress";
import { SITE } from "@/data/site";
import { useLang } from "@/i18n";

const Blocks = ({ blocks }) => (
  <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-400 sm:text-base">
    {blocks.map((b, i) =>
      b.t === "ul" ? (
        <ul key={i} className="list-disc space-y-2 pl-6">
          {b.items.map((item) => <li key={item}>{item}</li>)}
        </ul>
      ) : (
        <p key={i}>{b.text}</p>
      ),
    )}
  </div>
);

export default function Privacy() {
  const { d } = useLang();
  const p = d.privacyPage;

  return (
    <div data-testid="privacy-page">
      <ReadingProgress />
      <section className="border-b border-slate-800 bg-[#0E1730]/80">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-24">
          <p className="font-mono-accent text-xs font-semibold uppercase tracking-[0.3em] text-orange-500">{p.eyebrow}</p>
          <h1 className="font-condensed mt-4 text-4xl font-black uppercase leading-[0.95] text-white sm:text-5xl">{p.title}</h1>
          <p className="mt-5 text-sm text-slate-400">
            {SITE.name} · {SITE.address} · {p.updated}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 pb-24 sm:px-6">
        {p.sections.map((s, i) => (
          <Reveal key={s.title} className="border-b border-slate-800/70 py-10">
            <h2 className="font-condensed flex items-baseline gap-4 text-2xl font-extrabold uppercase tracking-wide text-white sm:text-3xl">
              <span className="font-mono-accent text-sm text-orange-600">{String(i + 1).padStart(2, "0")}</span> {s.title}
            </h2>
            <Blocks blocks={s.blocks} />
          </Reveal>
        ))}
      </div>
    </div>
  );
}
