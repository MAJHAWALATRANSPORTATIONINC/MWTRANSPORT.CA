import { useState } from "react";
import { Link } from "react-router-dom";
import { Clapperboard, Film, Phone, ArrowRight } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/Reveal";
import VideoPlayer from "@/components/VideoPlayer";
import { SITE } from "@/data/site";
import { useLang } from "@/i18n";

export default function DualVideoShowcase({ content }) {
  const { lang, d } = useLang();
  const [active, setActive] = useState("pitch");
  const pitchSrc = lang === "fr" ? "/videos/mw-intro-fr.mp4" : "/videos/mw-intro.mp4";
  const isPitch = active === "pitch";
  const src = isPitch ? pitchSrc : "/videos/mw-promo.mp4";
  const poster = isPitch ? "/images/video-poster.jpg" : "/images/mw-promo-poster.jpg";

  const tabs = [
    { id: "pitch", icon: Clapperboard, title: content.pitchTitle, text: content.pitchText, testid: "video-tab-pitch" },
    { id: "promo", icon: Film, title: content.promoTitle, text: content.promoText, testid: "video-tab-promo" },
  ];

  return (
    <div data-testid="dual-video-showcase">
      <SectionHeading eyebrow={content.eyebrow} title={content.title} description={content.description} align="center" />

      <Reveal className="mt-10">
        <div className="grid gap-3 sm:grid-cols-2" data-testid="video-switcher">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = active === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActive(tab.id)}
                data-testid={tab.testid}
                aria-pressed={selected}
                className={`rounded-xl border p-5 text-left transition-all ${
                  selected
                    ? "border-orange-500 bg-gradient-to-br from-orange-950/50 to-[#111827] shadow-lg shadow-orange-950/30"
                    : "border-slate-800 bg-[#111827] hover:border-orange-900/60"
                }`}
              >
                <span className={`flex h-11 w-11 items-center justify-center rounded-md ${selected ? "bg-orange-600 text-white" : "bg-orange-600/10 text-orange-500"}`}>
                  <Icon size={20} />
                </span>
                <h3 className="font-condensed mt-4 text-xl font-extrabold uppercase tracking-wide text-white">{tab.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{tab.text}</p>
              </button>
            );
          })}
        </div>
      </Reveal>

      <Reveal className="mt-8">
        <div className="overflow-hidden rounded-xl border border-slate-700 bg-black shadow-[0_24px_80px_rgba(0,0,0,0.45)] ring-1 ring-orange-900/30" data-lenis-prevent>
          <div className="flex items-center justify-between border-b border-slate-800 bg-[#0B132B] px-4 py-3">
            <p className="font-mono-accent text-[10px] font-semibold uppercase tracking-[0.25em] text-orange-500" data-testid="active-video-label">
              {isPitch ? content.pitchTitle : content.promoTitle}
            </p>
            <p className="font-mono-accent text-[10px] uppercase tracking-[0.2em] text-slate-500">
              {isPitch ? content.pitchMeta : content.promoMeta}
            </p>
          </div>
          <VideoPlayer
            src={src}
            poster={poster}
            testid={isPitch ? "intro-video-player" : "promo-video-player"}
            errorLabel={content.error}
          />
        </div>
        <p className="mt-4 text-center">
          <a
            href={src}
            download
            className="font-condensed text-sm font-bold uppercase tracking-wider text-orange-500 transition-colors hover:text-orange-400"
            data-testid={isPitch ? "intro-video-download" : "promo-video-download"}
          >
            {content.download}
          </a>
        </p>
      </Reveal>

      <Reveal className="mt-8">
        <div className="flex flex-wrap items-center justify-center gap-4" data-testid="video-shipper-ctas">
          <Link
            to="/quote"
            data-testid="video-quote-btn"
            className="font-condensed group inline-flex items-center gap-2 rounded-md bg-orange-600 px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-orange-950/40 transition-all hover:-translate-y-0.5 hover:bg-orange-500"
          >
            {content.quoteCta} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
          <a
            href={SITE.phoneHref}
            data-testid="video-call-btn"
            className="font-condensed inline-flex items-center gap-2 rounded-md border border-slate-500 px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:border-orange-500 hover:text-orange-400"
          >
            <Phone size={16} /> {content.callCta}
          </a>
          <a
            href={`mailto:${SITE.email}`}
            data-testid="video-email-btn"
            className="font-condensed text-sm font-bold uppercase tracking-wider text-slate-300 transition-colors hover:text-orange-400"
          >
            {d.reach.emailDispatch}
          </a>
        </div>
      </Reveal>
    </div>
  );
}
