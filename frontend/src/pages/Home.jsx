import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { Truck, Globe2, MapPinned, CalendarClock, Construction, Snowflake, Container, ShieldCheck, ArrowRight, CheckCircle2, Phone, Quote as QuoteIcon, Share2, Volume2, VolumeX } from "lucide-react";
import Marquee from "@/components/Marquee";
import { requestDriverInstall } from "@/lib/installFlow";
import LogoWatermark from "@/components/LogoWatermark";
import CoverageSection from "@/components/CoverageSection";
import DualVideoShowcase from "@/components/DualVideoShowcase";
import SmartOpsSection from "@/components/SmartOpsSection";
import BrokerTrust from "@/components/BrokerTrust";
import TrustCredentials from "@/components/TrustCredentials";
import LanesAndSteps from "@/components/LanesAndSteps";
import PaymentStrip from "@/components/PaymentStrip";
import TerminalCards from "@/components/TerminalCards";
import ShipperReach from "@/components/ShipperReach";
import { Reveal, Eyebrow, SectionHeading } from "@/components/Reveal";
import { SITE, IMAGES } from "@/data/site";
import { copyText } from "@/lib/copy";
import { useLang } from "@/i18n";
import RotatingImage from "@/components/RotatingImage";
import { toast } from "sonner";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const SERVICE_ICONS = [Truck, Construction, Globe2, MapPinned, CalendarClock, Snowflake, Container];
const FLEET_PHOTOS = [IMAGES.fleetFront, IMAGES.fleetSide, IMAGES.oversize, IMAGES.fleetPair, IMAGES.fleetWinter, IMAGES.fleetLowboy, IMAGES.fleetNight, IMAGES.fleetForest];
const HOME_COPY_CLASS = "text-base leading-relaxed text-slate-100 sm:text-lg";
const HERO_VIDEO = "/videos/featured.mp4";
const HERO_POSTER = "/images/truck-photo.jpg";

const CustomerDiscountSection = () => {
  const { d } = useLang();
  const copy = d.home.customerDiscount;
  const homeUrl = `https://${SITE.domain}/`;

  const shareHome = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ url: homeUrl });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    const ok = await copyText(homeUrl);
    if (ok) toast.success(copy.copied);
  };

  return (
    <section className="border-b border-slate-800 bg-[#0B132B]" data-testid="customer-discount-section">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-3xl space-y-8">
          <div>
            <h2 className={`${HOME_COPY_CLASS} font-semibold`} data-testid="customer-discount-heading">
              {copy.heading}
            </h2>
            <p className={`mt-3 ${HOME_COPY_CLASS}`} data-testid="customer-discount-text">
              {copy.text}
            </p>
          </div>
          <div>
            <h2 className={`${HOME_COPY_CLASS} font-semibold`} data-testid="customer-discount-share-heading">
              {copy.shareHeading}
            </h2>
            <p className={`mt-3 ${HOME_COPY_CLASS}`} data-testid="customer-discount-share-text">
              {copy.shareText}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={shareHome}
              data-testid="customer-discount-share-btn"
              className={`inline-flex items-center gap-2 rounded-md border border-slate-600 px-4 py-2.5 ${HOME_COPY_CLASS} transition-colors hover:border-orange-500 hover:text-orange-400`}
            >
              <Share2 size={16} /> {copy.shareButton}
            </button>
            <Link
              to="/terms#promotion-terms"
              data-testid="customer-discount-terms-link"
              className={`${HOME_COPY_CLASS} font-semibold text-orange-400 underline underline-offset-4 hover:text-orange-300`}
            >
              {copy.termsLink}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

const Hero = () => {
  const ref = useRef(null);
  const videoRef = useRef(null);
  const soundBlocked = useRef(false);
  const userMuted = useRef(false);
  const inView = useRef(true);
  const { d } = useLang();
  const copy = d.home.featuredFilm;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const video = videoRef.current;
    const node = ref.current;
    if (!video || !node) return undefined;

    const playWithPreferredSound = async () => {
      video.playsInline = true;
      const wantSound = !userMuted.current && !soundBlocked.current;
      if (wantSound) {
        video.muted = false;
        video.defaultMuted = false;
        try {
          await video.play();
          setMuted(false);
          return;
        } catch {
          soundBlocked.current = true;
        }
      }
      video.muted = true;
      video.defaultMuted = true;
      setMuted(true);
      try {
        await video.play();
      } catch {}
    };

    playWithPreferredSound();

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.2);
        inView.current = visible;
        if (visible) {
          playWithPreferredSound();
        } else {
          video.pause();
        }
      },
      { threshold: [0, 0.2, 0.5] }
    );
    observer.observe(node);

    const unlockSound = (event) => {
      if (event?.target?.closest?.('[data-testid="hero-sound-btn"]')) return;
      if (!soundBlocked.current || userMuted.current) return;
      const current = videoRef.current;
      if (!current) return;
      current.muted = false;
      current.defaultMuted = false;
      setMuted(false);
      soundBlocked.current = false;
      if (inView.current) {
        current.play().catch(() => {
          current.muted = true;
          current.defaultMuted = true;
          setMuted(true);
          soundBlocked.current = true;
        });
      }
    };

    window.addEventListener("pointerdown", unlockSound);
    window.addEventListener("keydown", unlockSound);
    window.addEventListener("touchstart", unlockSound, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("pointerdown", unlockSound);
      window.removeEventListener("keydown", unlockSound);
      window.removeEventListener("touchstart", unlockSound);
    };
  }, [reducedMotion]);

  const toggleSound = (event) => {
    event.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    userMuted.current = nextMuted;
    soundBlocked.current = false;
    video.muted = nextMuted;
    video.defaultMuted = nextMuted;
    setMuted(nextMuted);
    if (!nextMuted && inView.current) {
      video.play().catch(() => {});
    }
  };

  return (
    <section ref={ref} className="relative flex min-h-[92vh] items-center overflow-hidden" data-testid="home-hero">
      <motion.div className="absolute inset-0" style={{ y, scale }}>
        {reducedMotion ? (
          <img
            src={HERO_POSTER}
            alt=""
            className="h-full w-full object-cover"
            data-testid="home-hero-still"
          />
        ) : (
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            src={HERO_VIDEO}
            poster={HERO_POSTER}
            autoPlay
            loop
            playsInline
            preload="auto"
            controls={false}
            disablePictureInPicture
            controlsList="nodownload nofullscreen noremoteplayback"
            data-testid="home-hero-video"
          />
        )}
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B132B] via-[#0B132B]/85 to-[#0B132B]/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B] via-transparent to-[#0B132B]/60" />
      <LogoWatermark className="-right-8 bottom-10 hidden w-80 lg:block" />

      <div className="relative mx-auto w-full max-w-7xl px-4 py-24 sm:px-6">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.8 }}
          className="font-mono-accent text-[11px] font-semibold uppercase tracking-[0.35em] text-orange-500"
          data-testid="hero-eyebrow"
        >
          {d.home.heroEyebrow}
        </motion.p>

        <h1 className="font-condensed mt-6 uppercase leading-none tracking-tight text-white" data-testid="hero-headline">
          <span className="block overflow-hidden">
            <motion.img
              src="/images/logo-watermark.png"
              alt="MW crowned logo"
              data-testid="hero-logo"
              className="block h-[clamp(8.5rem,22vw,16rem)] w-auto"
              initial={{ y: "110%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.25, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
          </span>
          <span className="block overflow-hidden pb-1">
            <motion.span
              className="mt-2 block text-[clamp(2rem,5.5vw,4.25rem)] font-extrabold leading-none tracking-[0.08em] text-orange-500"
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ delay: 0.42, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              TRANSPORT.COM
            </motion.span>
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.68, duration: 0.7 }}
          className="font-mono-accent mt-7 text-xs font-semibold uppercase tracking-[0.4em] text-slate-300"
          data-testid="hero-tagline"
        >
          {d.home.heroLines.map((l) => l.replace(/\.$/, "")).join(" · ")}
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.7 }}
          className="mt-7 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg"
          data-testid="hero-subcopy"
        >
          {d.home.heroSub}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.7 }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <Link
            to="/quote"
            data-testid="hero-quote-btn"
            className="font-condensed group flex items-center gap-2 rounded-md bg-orange-600 px-7 py-4 text-base font-bold uppercase tracking-wider text-white shadow-xl shadow-orange-950/50 transition-all hover:-translate-y-0.5 hover:bg-orange-500"
          >
            {d.home.quoteBtn} <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/careers"
            data-testid="hero-driver-btn"
            className="font-condensed rounded-md border border-slate-500 px-7 py-4 text-base font-bold uppercase tracking-wider text-white transition-colors hover:border-orange-500 hover:text-orange-400"
          >
            {d.home.driverBtn}
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.15, duration: 0.8 }}
          className="mt-12 flex flex-wrap gap-x-8 gap-y-3"
          data-testid="hero-trust-chips"
        >
          {d.home.chips.map((chip) => (
            <span key={chip} className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-slate-400">
              <ShieldCheck size={14} className="text-orange-500" /> {chip}
            </span>
          ))}
        </motion.div>
      </div>

      {!reducedMotion ? (
        <button
          type="button"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={toggleSound}
          data-testid="hero-sound-btn"
          aria-label={muted ? copy.unmute : copy.mute}
          aria-pressed={!muted}
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-[#0B132B]/75 text-white shadow-lg shadow-black/40 ring-1 ring-white/20 transition-colors hover:bg-[#0B132B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
        >
          {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      ) : null}
    </section>
  );
};

export default function Home() {
  const { d } = useLang();
  const dualTargets = ["/quote", "/careers"];
  const dualImages = [IMAGES.crossborder, IMAGES.oversize];
  const dualTestIds = ["path-shippers", "path-drivers"];

  return (
    <div data-testid="home-page">
      <Hero />
      <Marquee />
      <TrustCredentials />
      <ShipperReach directoryOnly />

      <section className="relative overflow-hidden border-b border-slate-800 bg-[#0E1730]/80" data-testid="stats-band">
        <LogoWatermark className="-left-10 top-1/2 w-56 -translate-y-1/2" />
        <div className="relative mx-auto grid max-w-7xl grid-cols-2 gap-px lg:grid-cols-4">
          {d.home.stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08} className="px-6 py-10 text-center sm:py-12">
              <p className="font-condensed text-4xl font-black uppercase text-white sm:text-5xl">{s.value}</p>
              <p className="font-mono-accent mt-2 text-[10px] uppercase tracking-[0.25em] text-slate-400">{s.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-b border-slate-800 bg-[#0E1730]/80" data-testid="home-intro-video">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
          <DualVideoShowcase content={d.home.video} />
        </div>
      </section>

      <LanesAndSteps />

      <SmartOpsSection content={d.home.ops} />

      <CoverageSection />

      <BrokerTrust />

      <PaymentStrip />

      <TerminalCards />

      <section className="border-b border-slate-800 bg-[#0B132B]" data-testid="driver-app-home-cta">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="font-condensed text-2xl font-extrabold uppercase tracking-wide text-white">{d.driverAppPage.homeCta}</p>
          <button
            type="button"
            onClick={() => requestDriverInstall()}
            data-testid="home-driver-app-link"
            className="font-condensed inline-flex min-h-12 items-center justify-center rounded-md bg-orange-600 px-6 py-3 text-sm font-bold uppercase tracking-wider text-white"
          >
            {d.nav.driverApp}
          </button>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28" data-testid="dual-paths">
        <SectionHeading eyebrow={d.home.dual.eyebrow} title={d.home.dual.title} description={d.home.dual.description} />
        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {d.home.dual.cards.map((card, i) => (
            <Reveal key={card.tag} delay={i * 0.12}>
              <Link to={dualTargets[i]} className="group relative flex min-h-[12rem] flex-col overflow-hidden rounded-lg border border-slate-800 sm:block" data-testid={dualTestIds[i]}>
                <div className="h-36 overflow-hidden sm:aspect-[16/9] sm:h-auto">
                  <img src={dualImages[i]} alt="" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div className="absolute inset-0 hidden bg-gradient-to-t from-[#0B132B] via-[#0B132B]/70 to-[#0B132B]/25 sm:block" />
                <div className="relative bg-[#0B132B] p-5 sm:absolute sm:inset-x-0 sm:bottom-0 sm:bg-transparent sm:p-9 sm:[text-shadow:0_2px_10px_rgba(11,19,43,0.9)]">
                  <p className="font-mono-accent text-[10px] font-semibold uppercase tracking-[0.3em] text-orange-500">{card.tag}</p>
                  <h3 className="font-condensed mt-3 text-3xl font-extrabold uppercase leading-none text-white sm:text-4xl">{card.title}</h3>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">{card.text}</p>
                  <span className="font-condensed mt-5 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-orange-500 transition-colors group-hover:text-orange-400">
                    {card.cta} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-800 bg-[#0E1730]/80" data-testid="services-overview">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow={d.home.services.eyebrow} title={d.home.services.title} description={d.home.services.description} />
            <Reveal delay={0.1}>
              <Link to="/services" className="font-condensed group flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-orange-500 hover:text-orange-400" data-testid="services-view-all-link">
                {d.home.services.viewAll} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {d.home.services.cards.map((s, i) => {
              const Icon = SERVICE_ICONS[i];
              return (
                <Reveal key={s.title} delay={i * 0.08}>
                  <div className="group h-full rounded-lg border border-slate-800 bg-[#111827] p-7 transition-all hover:-translate-y-1 hover:border-orange-900/60" data-testid={`service-card-${i}`}>
                    <span className="flex h-12 w-12 items-center justify-center rounded-md bg-orange-600/10 text-orange-500 transition-colors group-hover:bg-orange-600 group-hover:text-white">
                      <Icon size={22} />
                    </span>
                    <h3 className="font-condensed mt-5 text-xl font-bold uppercase tracking-wide text-white">{s.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-400">{s.text}</p>
                  </div>
                </Reveal>
              );
            })}
            <Reveal delay={0.32}>
              <Link
                to="/quote"
                data-testid="service-card-cta"
                className="group flex h-full flex-col justify-between rounded-lg border border-orange-900/60 bg-gradient-to-br from-orange-950/60 to-[#111827] p-7 transition-all hover:-translate-y-1 hover:border-orange-600"
              >
                <div>
                  <h3 className="font-condensed text-xl font-bold uppercase tracking-wide text-white">{d.home.services.ctaCard.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{d.home.services.ctaCard.text}</p>
                </div>
                <span className="font-condensed mt-6 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-orange-500 transition-colors group-hover:text-orange-400">
                  {d.home.services.ctaCard.button} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      <CustomerDiscountSection />

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28" data-testid="why-choose-us">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="relative">
              <div className="overflow-hidden rounded-lg border border-slate-800">
                <RotatingImage images={[IMAGES.fleetFront, IMAGES.fleetPair, IMAGES.fleetWinter]} alt="Majha Wala Transportation fleet" className="aspect-[4/3] w-full" testid="why-fleet-rotator" />
              </div>
              <div className="absolute -bottom-6 -right-4 hidden rounded-lg border border-orange-900/50 bg-[#0B132B]/80 px-6 py-5 shadow-2xl sm:block">
                <p className="font-condensed text-3xl font-black text-orange-500">{d.home.why.overlayValue}</p>
                <p className="font-mono-accent mt-1 text-[10px] uppercase tracking-[0.25em] text-slate-400">{d.home.why.overlayLabel}</p>
              </div>
            </div>
          </Reveal>
          <div>
            <SectionHeading eyebrow={d.home.why.eyebrow} title={d.home.why.title} description={d.home.why.description} />
            <ul className="mt-8 space-y-4">
              {d.home.why.items.map((item, i) => (
                <Reveal key={item} delay={i * 0.06}>
                  <li className="flex items-start gap-3 text-sm text-slate-300 sm:text-base">
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-orange-500" /> {item}
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-y border-slate-800 bg-[#080E1F]/80" data-testid="fleet-strip">
        <LogoWatermark className="-right-12 -top-8 w-72" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <SectionHeading eyebrow={d.home.fleet.eyebrow} title={d.home.fleet.title} description={d.home.fleet.description} />
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {FLEET_PHOTOS.map((src, i) => (
              <Reveal key={src} delay={i * 0.1}>
                <figure className="group relative overflow-hidden rounded-lg border border-slate-800" data-testid={`fleet-photo-${i}`}>
                  <img src={src} alt={d.home.fleet.labels[i]} className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B]/90 via-transparent to-transparent" />
                  <figcaption className="font-mono-accent absolute bottom-4 left-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-white">
                    {d.home.fleet.labels[i]}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-slate-800 bg-[#0E1730]/80" data-testid="testimonials">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <SectionHeading eyebrow={d.home.testimonials.eyebrow} title={d.home.testimonials.title} description={d.home.testimonials.description} align="center" />
          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {d.home.testimonials.items.map((item, i) => (
              <Reveal key={item.lane} delay={i * 0.1}>
                <figure className="flex h-full flex-col rounded-lg border border-slate-800 bg-[#111827] p-8 transition-all hover:-translate-y-1 hover:border-orange-900/60" data-testid={`testimonial-${i}`}>
                  <QuoteIcon size={22} className="text-orange-600" />
                  <blockquote className="mt-5 flex-1 text-sm leading-relaxed text-slate-300">"{item.quote}"</blockquote>
                  <figcaption className="mt-6 border-t border-slate-800 pt-5">
                    <p className="text-sm font-semibold text-white">{item.name}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{item.role}</p>
                    <div className="mt-4 flex items-end justify-between gap-3">
                      <p className="font-mono-accent text-[10px] uppercase tracking-[0.2em] text-orange-500">{item.lane}</p>
                      <div className="text-right">
                        <p className="font-condensed text-2xl font-black leading-none text-white">{item.stat}</p>
                        <p className="font-mono-accent mt-1 text-[9px] uppercase tracking-[0.15em] text-slate-500">{item.statLabel}</p>
                      </div>
                    </div>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-b border-slate-800 bg-[#080E1F]/80" data-testid="safety-band">
        <div className="absolute inset-0">
          <img src={IMAGES.fleetSide} alt="" className="h-full w-full object-cover opacity-[0.14]" />
          <div className="absolute inset-0 bg-[#080E1F]/82" />
        </div>
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:py-20">
          <Reveal>
            <Eyebrow>{d.home.safety.eyebrow}</Eyebrow>
            <h2 className="font-condensed mt-4 text-3xl font-extrabold uppercase leading-[0.95] text-white sm:text-4xl">
              {d.home.safety.title}
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400">{d.home.safety.text}</p>
            <Link to="/safety" className="font-condensed group mt-7 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-orange-500 hover:text-orange-400" data-testid="safety-learn-more-link">
              {d.home.safety.link} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="grid grid-cols-2 gap-3">
              {d.home.safety.badges.map((b) => (
                <div key={b} className="flex items-center gap-2 rounded-md border border-slate-800 bg-[#111827]/90 px-4 py-3.5" data-testid={`safety-badge-${b.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>
                  <ShieldCheck size={15} className="shrink-0 text-orange-500" />
                  <span className="font-mono-accent text-[10px] font-semibold uppercase tracking-[0.15em] text-slate-300">{b}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="relative overflow-hidden" data-testid="home-cta">
        <div className="absolute inset-0">
          <img src={IMAGES.highway} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-[#0B132B]/88" />
        </div>
        <div className="mw-diagonal-lines pointer-events-none absolute inset-0" />
        <LogoWatermark className="-bottom-8 -right-8 w-72" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:py-32">
          <Reveal>
            <Eyebrow>{d.home.cta.eyebrow}</Eyebrow>
            <h2 className="font-condensed mx-auto mt-4 max-w-3xl text-4xl font-black uppercase leading-[0.92] text-white sm:text-5xl lg:text-6xl">
              {d.home.cta.title}
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-base text-slate-300 sm:text-lg">{d.home.cta.text}</p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link to="/quote" data-testid="cta-quote-btn" className="font-condensed rounded-md bg-orange-600 px-8 py-4 text-base font-bold uppercase tracking-wider text-white shadow-xl shadow-orange-950/50 transition-all hover:-translate-y-0.5 hover:bg-orange-500">
                {d.home.cta.quote}
              </Link>
              <a href={SITE.phoneHref} data-testid="cta-call-btn" className="font-condensed flex items-center gap-2 rounded-md border border-slate-500 px-8 py-4 text-base font-bold uppercase tracking-wider text-white transition-colors hover:border-orange-500 hover:text-orange-400">
                <Phone size={17} /> {SITE.phone}
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
