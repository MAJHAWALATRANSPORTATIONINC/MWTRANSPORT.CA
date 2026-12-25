import { motion } from "framer-motion";
import { Eyebrow } from "@/components/Reveal";
import LogoWatermark from "@/components/LogoWatermark";
import RotatingImage from "@/components/RotatingImage";
import { SITE } from "@/data/site";

export default function PageHero({ image, images, eyebrow, title, description }) {
  const list = images || (image ? [image] : []);
  return (
    <section className="relative overflow-hidden" data-testid="page-hero">
      <div className="absolute inset-0">
        <RotatingImage images={list} className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B132B] via-[#0B132B]/90 to-[#0B132B]/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B] via-transparent to-transparent" />
      </div>
      <div className="mw-diagonal-lines pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 lg:block" />
      <LogoWatermark className="right-10 top-1/2 hidden w-72 -translate-y-1/2 lg:block xl:w-80" />
      <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-28 lg:py-36">
        <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="font-condensed mt-4 max-w-3xl text-4xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          {description && <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">{description}</p>}
          <p className="font-mono-accent mt-8 text-[11px] uppercase tracking-[0.25em] text-slate-500">
            USDOT {SITE.usdot} · MC {SITE.mc} · {SITE.addressShort}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
