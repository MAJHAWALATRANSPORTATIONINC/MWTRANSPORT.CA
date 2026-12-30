import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { useLang } from "@/i18n";

const POSTER = "/images/majha-wala-logo-poster.jpg";
const SRC_FULL = "/videos/majha-wala-logo-music.mp4";
const SRC_PHONE = "/videos/majha-wala-logo-music-720.mp4";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const filmSrc = () => {
  if (typeof window === "undefined") return SRC_FULL;
  return window.matchMedia("(max-width: 767px)").matches ? SRC_PHONE : SRC_FULL;
};

export default function LogoFilm() {
  const { d } = useLang();
  const copy = d.home.logoFilm;
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const pendingAction = useRef(null);
  const mutedAutoplayStarted = useRef(false);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);
  const [inView, setInView] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [src] = useState(filmSrc);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [ended, setEnded] = useState(false);
  const [soundStarted, setSoundStarted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.35);
        setInView(visible);
        if (visible) setShouldLoad(true);
      },
      { threshold: [0, 0.35, 0.6] }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const runPendingAction = async () => {
    const video = videoRef.current;
    const action = pendingAction.current;
    if (!video || !action) return;
    pendingAction.current = null;
    if (action === "music") {
      video.muted = false;
      video.defaultMuted = false;
      video.volume = 1;
      setMuted(false);
      try {
        video.currentTime = 0;
      } catch {}
    } else if (action === "muted") {
      video.muted = true;
      video.defaultMuted = true;
      setMuted(true);
    }
    try {
      await video.play();
    } catch {
      if (action === "music") setMuted(video.muted);
    }
  };

  useEffect(() => {
    if (ready) runPendingAction();
  }, [ready]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ready || reducedMotion || soundStarted || mutedAutoplayStarted.current || !inView) {
      return undefined;
    }
    mutedAutoplayStarted.current = true;
    video.muted = true;
    video.defaultMuted = true;
    setMuted(true);
    video.play().catch(() => {
      mutedAutoplayStarted.current = false;
    });
    return undefined;
  }, [ready, reducedMotion, soundStarted, inView]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    const onPlay = () => {
      setPlaying(true);
      setEnded(false);
      setHasStarted(true);
    };
    const onPause = () => setPlaying(false);
    const onEnded = () => {
      setPlaying(false);
      setEnded(true);
    };
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("ended", onEnded);
    return () => {
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("ended", onEnded);
    };
  }, [shouldLoad, ready]);

  const playWithMusic = () => {
    setShouldLoad(true);
    setSoundStarted(true);
    pendingAction.current = "music";
    if (videoRef.current && ready) runPendingAction();
  };

  const playFromPoster = () => {
    setShouldLoad(true);
    pendingAction.current = "muted";
    if (videoRef.current && ready) runPendingAction();
  };

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      if (video.ended) {
        try {
          video.currentTime = 0;
        } catch {}
      }
      try {
        await video.play();
      } catch {}
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  };

  const replay = async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      video.currentTime = 0;
    } catch {}
    try {
      await video.play();
    } catch {}
  };

  const showPoster = failed || (!playing && !ended && (reducedMotion || !ready) && !soundStarted);
  const showTapPlay = reducedMotion && !playing && !hasStarted;
  const showTransport = hasStarted || soundStarted;

  return (
    <section
      ref={sectionRef}
      className="border-b border-slate-800 bg-[#080E1F]"
      data-testid="logo-film-section"
      aria-labelledby="logo-film-heading"
    >
      <h2 id="logo-film-heading" className="sr-only">
        {copy.title}
      </h2>
      <div className="relative aspect-video w-full overflow-hidden bg-black" data-lenis-prevent>
        <img
          src={POSTER}
          alt=""
          width={1920}
          height={1080}
          className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-200 ${
            showPoster ? "opacity-100" : "opacity-0"
          }`}
          data-testid="logo-film-poster"
        />
        {shouldLoad && !failed ? (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-contain"
            poster={POSTER}
            playsInline
            muted={muted}
            preload="metadata"
            controls={false}
            disablePictureInPicture
            data-testid="logo-film-player"
            aria-label={copy.title}
            onLoadedData={() => setReady(true)}
            onError={() => setFailed(true)}
          >
            <source src={src} type="video/mp4" />
          </video>
        ) : null}
        {showTapPlay ? (
          <button
            type="button"
            onClick={playFromPoster}
            data-testid="logo-film-tap-play"
            className="absolute inset-0 flex items-center justify-center bg-[#0B132B]/35 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
            aria-label={copy.play}
          >
            <span className="inline-flex items-center gap-2 rounded-md bg-orange-600 px-5 py-3 font-condensed text-sm font-bold uppercase tracking-wider shadow-lg shadow-orange-950/50">
              <Play size={16} /> {copy.play}
            </span>
          </button>
        ) : null}
      </div>

      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-4 sm:px-6">
        <button
          type="button"
          onClick={playWithMusic}
          data-testid="logo-film-play-music"
          className="font-condensed inline-flex items-center gap-2 rounded-md bg-orange-600 px-5 py-3 text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-orange-950/40 transition-colors hover:bg-orange-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080E1F]"
        >
          <Volume2 size={16} /> {copy.playWithMusic}
        </button>
        {showTransport ? (
          <>
            <button
              type="button"
              onClick={togglePlay}
              data-testid="logo-film-pause"
              className="font-condensed inline-flex items-center gap-2 rounded-md border border-slate-600 px-4 py-3 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:border-orange-500 hover:text-orange-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
            >
              {playing ? <Pause size={16} /> : <Play size={16} />}
              {playing ? copy.pause : copy.play}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              data-testid="logo-film-mute"
              aria-pressed={muted}
              className="font-condensed inline-flex items-center gap-2 rounded-md border border-slate-600 px-4 py-3 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:border-orange-500 hover:text-orange-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
            >
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              {muted ? copy.unmute : copy.mute}
            </button>
            <button
              type="button"
              onClick={replay}
              data-testid="logo-film-replay"
              className="font-condensed inline-flex items-center gap-2 rounded-md border border-slate-600 px-4 py-3 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:border-orange-500 hover:text-orange-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
            >
              <RotateCcw size={16} /> {copy.replay}
            </button>
          </>
        ) : null}
        <p className="sr-only" aria-live="polite" data-testid="logo-film-status">
          {playing ? (muted ? copy.statusMuted : copy.statusMusic) : ended ? copy.statusEnded : copy.statusIdle}
        </p>
      </div>
    </section>
  );
}
