import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Reveal } from "@/components/Reveal";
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

export default function Terms() {
  const { d } = useLang();
  const p = d.termsPage;
  const { hash } = useLocation();
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    if (!hash) return undefined;
    const id = decodeURIComponent(hash.replace("#", ""));
    const scrollToHash = () => {
      const el = document.getElementById(id);
      if (!el) return;
      const header = document.querySelector('[data-testid="site-header"]');
      const offset = (header?.getBoundingClientRect().height || 120) + 20;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo(0, Math.max(0, top));
    };
    scrollToHash();
    const timers = [80, 250, 600, 1100].map((ms) => window.setTimeout(scrollToHash, ms));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [hash, p.sections.length]);

  useEffect(() => {
    const ids = p.sections.map((s, i) => s.id || `term-${i + 1}`);
    let frame = 0;
    const update = () => {
      frame = 0;
      const header = document.querySelector('[data-testid="site-header"]');
      const mark = (header?.getBoundingClientRect().height || 120) + 28;
      let current = ids[0] || "";
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= mark) current = id;
      });
      setActiveId(current);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [p.sections]);

  return (
    <div data-testid="terms-page">
      <section className="border-b border-slate-800 bg-[#0E1730]/80">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:py-24">
          <p className="font-mono-accent text-xs font-semibold uppercase tracking-[0.3em] text-orange-500">{p.eyebrow}</p>
          <h1 className="font-condensed mt-4 text-4xl font-black uppercase leading-[0.95] text-white sm:text-5xl">{p.title}</h1>
          <p className="mt-5 text-sm text-slate-400">
            {SITE.name} · USDOT {SITE.usdot} · MC {SITE.mc} · {SITE.address}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 pb-24 sm:px-6">
        <nav className="grid gap-2 border-b border-slate-800/70 py-10 sm:grid-cols-2" data-testid="terms-toc">
          {p.sections.map((s, i) => {
            const id = s.id || `term-${i + 1}`;
            const current = activeId === id;
            return (
            <a
              key={s.title}
              href={`#${id}`}
              data-testid={`terms-toc-link-${i + 1}`}
              aria-current={current ? "true" : undefined}
              className={`group flex items-baseline gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-[#111827] hover:text-white ${
                current ? "bg-[#111827] text-white" : "text-slate-400"
              }`}
            >
              <span className="font-mono-accent text-xs text-orange-600">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-condensed font-semibold uppercase tracking-wide group-hover:text-orange-400">{s.title}</span>
            </a>
            );
          })}
        </nav>
        {p.sections.map((s, i) => {
          const section = (
            <>
              <h2 id={s.id || `term-${i + 1}`} className="font-condensed flex scroll-mt-40 items-baseline gap-4 text-2xl font-extrabold uppercase tracking-wide text-white sm:text-3xl">
                <span className="font-mono-accent text-sm text-orange-600">{String(i + 1).padStart(2, "0")}</span> {s.title}
              </h2>
              <Blocks blocks={s.blocks} />
              {i === p.sections.length - 1 && (
                <p className="mt-4 text-xs text-slate-500">
                  <Link to="/privacy" className="text-orange-400 hover:underline" data-testid="terms-privacy-link">
                    {p.privacyLink}
                  </Link>
                </p>
              )}
            </>
          );
          if (s.id === "promotion-terms") {
            return (
              <section key={s.title} className="border-b border-slate-800/70 py-10" data-testid="promotion-terms-section">
                {section}
              </section>
            );
          }
          return (
            <Reveal key={s.title} className="border-b border-slate-800/70 py-10">
              {section}
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
