import { motion, useReducedMotion } from "framer-motion";
import { Eyebrow } from "@/components/Reveal";
import LogoWatermark from "@/components/LogoWatermark";
import RotatingImage from "@/components/RotatingImage";
import { SITE } from "@/data/site";

const VARIANTS = {
  fade: {
    initial: { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
  route: {
    initial: { opacity: 0, x: -36 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  },
  shield: {
    initial: { opacity: 0, scale: 0.96 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
  chapters: {
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
  story: {
    initial: { opacity: 0, letterSpacing: "0.08em" },
    animate: { opacity: 1, letterSpacing: "0em" },
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
  lane: {
    initial: { opacity: 0, x: 28 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
  dispatch: {
    initial: { opacity: 0, y: -16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
  drive: {
    initial: { opacity: 0, x: -24, y: 12 },
    animate: { opacity: 1, x: 0, y: 0 },
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
  quiet: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.35 },
  },
};

function HeroAccent({ variant }) {
  if (variant === "route") {
    return (
      <div className="mt-8 hidden max-w-md items-center gap-2 sm:flex" aria-hidden="true">
        <span className="h-2 w-2 rounded-full bg-orange-500" />
        <span className="h-px flex-1 bg-gradient-to-r from-orange-500 to-slate-600" />
        <span className="h-2 w-2 rounded-full border border-orange-400" />
      </div>
    );
  }
  if (variant === "shield") {
    return <div className="mt-8 h-10 w-10 rounded-full border-2 border-orange-500/70 mw-hero-pulse" aria-hidden="true" />;
  }
  if (variant === "chapters") {
    return (
      <ol className="mt-8 flex gap-1.5" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i} className="h-1.5 w-6 rounded-full bg-orange-600/80" style={{ opacity: 0.35 + i * 0.08 }} />
        ))}
      </ol>
    );
  }
  if (variant === "lane") {
    return (
      <div className="mt-8 flex max-w-xs items-center gap-3" aria-hidden="true">
        <span className="font-mono-accent text-[10px] uppercase tracking-[0.2em] text-slate-400">A</span>
        <span className="relative h-px flex-1 bg-slate-600">
          <span className="mw-lane-dot absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-orange-500" />
        </span>
        <span className="font-mono-accent text-[10px] uppercase tracking-[0.2em] text-slate-400">B</span>
      </div>
    );
  }
  if (variant === "dispatch") {
    return (
      <div className="mt-8 flex items-end gap-1" aria-hidden="true">
        {[8, 14, 10, 18, 12].map((h, i) => (
          <span key={i} className="w-1.5 rounded-sm bg-orange-500/80 mw-dispatch-bar" style={{ height: h, animationDelay: `${i * 0.12}s` }} />
        ))}
      </div>
    );
  }
  if (variant === "drive") {
    return <div className="mw-road-dashes mt-8 h-1.5 max-w-sm rounded-full" aria-hidden="true" />;
  }
  if (variant === "story") {
    return <div className="mt-8 h-px max-w-xs bg-gradient-to-r from-orange-500 via-slate-500 to-transparent" aria-hidden="true" />;
  }
  return null;
}

export default function PageHero({ image, images, eyebrow, title, description, variant = "fade" }) {
  const list = images || (image ? [image] : []);
  const reduced = useReducedMotion();
  const motionProps = reduced
    ? { initial: false, animate: { opacity: 1 } }
    : VARIANTS[variant] || VARIANTS.fade;

  return (
    <section className="relative overflow-hidden" data-testid="page-hero" data-hero-variant={variant}>
      <div className="absolute inset-0">
        <RotatingImage images={list} className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B132B] via-[#0B132B]/90 to-[#0B132B]/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B] via-transparent to-transparent" />
      </div>
      <div className="mw-diagonal-lines pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 lg:block" />
      <LogoWatermark className="right-10 top-1/2 hidden w-72 -translate-y-1/2 lg:block xl:w-80" />
      <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-28 lg:py-36">
        <motion.div {...motionProps}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="font-condensed mt-4 max-w-3xl text-4xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          {description && <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">{description}</p>}
          <HeroAccent variant={reduced ? "quiet" : variant} />
          <p className="font-mono-accent mt-8 text-[11px] uppercase tracking-[0.25em] text-slate-500">
            USDOT {SITE.usdot} · MC {SITE.mc} · {SITE.addressShort}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
