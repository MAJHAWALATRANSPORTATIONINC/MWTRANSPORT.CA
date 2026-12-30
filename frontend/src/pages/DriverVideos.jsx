import { useState } from "react";
import { Play } from "lucide-react";
import { useLang } from "@/i18n";
import { SAFETY_VIDEOS } from "@/data/safetyVideos";

const VIDEOS = [
  { id: "featured", src: "/videos/featured.mp4", poster: "/images/truck-photo.jpg", titleKey: "featured" },
  { id: "intro", srcEn: "/videos/mw-intro.mp4", srcFr: "/videos/mw-intro-fr.mp4", poster: "/images/video-poster.jpg", titleKey: "intro" },
  { id: "promo", src: "/videos/mw-promo.mp4", poster: "/images/mw-promo-poster.jpg", titleKey: "promo" },
];

export default function DriverVideos() {
  const { lang, d } = useLang();
  const copy = d.driverTools;
  const [active, setActive] = useState(null);

  const srcFor = (video) => {
    if (video.src) return video.src;
    return lang === "fr" ? video.srcFr : video.srcEn;
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6" data-testid="driver-videos-page">
      <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{copy.videosEyebrow}</p>
      <h1 className="font-condensed mt-2 text-3xl font-extrabold uppercase tracking-wide text-white">{copy.videosTitle}</h1>
      <p className="mt-2 text-sm text-slate-400">{copy.videosLead}</p>

      <section className="mt-6" data-testid="safety-videos-section">
        <h2 className="font-condensed text-xl font-bold uppercase tracking-wide text-white">{d.safetyVideos.section}</h2>
        <p className="mt-1 text-xs text-slate-500">{d.safetyVideos.offline}</p>
        <div className="mt-4 space-y-4">
          {SAFETY_VIDEOS.map((video) => (
            <button
              key={video.id}
              type="button"
              onClick={() => setActive({ ...video, youtube: true })}
              data-testid={`safety-video-thumb-${video.id}`}
              className="block w-full overflow-hidden rounded-lg border border-slate-800 bg-[#111827] text-left"
            >
              <div className="relative aspect-video">
                <img src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`} alt="" className="h-full w-full object-cover" />
                <span className="absolute inset-0 flex items-center justify-center bg-black/35">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-600 text-white">
                    <Play size={20} />
                  </span>
                </span>
              </div>
              <div className="p-4">
                <p className="font-condensed text-lg font-bold uppercase tracking-wide text-white">{video.title}</p>
                <p className="mt-1 text-sm text-slate-300">{d.safetyVideos.captions[video.id]}</p>
                <p className="mt-1 text-xs text-slate-500">{d.safetyVideos.source}: {video.sourceName}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <div className="mt-6 space-y-4">
        {VIDEOS.map((video) => (
          <button
            key={video.id}
            type="button"
            onClick={() => setActive(video)}
            data-testid={`driver-video-${video.id}`}
            className="block w-full overflow-hidden rounded-lg border border-slate-800 bg-[#111827] text-left"
          >
            <div className="relative">
              <img src={video.poster} alt="" className="h-44 w-full object-cover" />
              <span className="absolute inset-0 flex items-center justify-center bg-black/35">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-600 text-white">
                  <Play size={20} />
                </span>
              </span>
            </div>
            <div className="p-4">
              <p className="font-condensed text-lg font-bold uppercase tracking-wide text-white">{copy.videoTitles[video.titleKey]}</p>
            </div>
          </button>
        ))}
      </div>

      {active && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-black" data-testid="driver-video-player">
          <button
            type="button"
            onClick={() => setActive(null)}
            className="absolute right-3 top-3 z-10 rounded-md bg-black/60 px-3 py-2 text-sm text-white"
            data-testid="driver-video-close"
          >
            {copy.close}
          </button>
          {active.youtube ? (
            <iframe
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${active.youtubeId}?autoplay=1`}
              title={active.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              data-testid="driver-video-element"
            />
          ) : (
          <video
            className="h-full w-full"
            src={srcFor(active)}
            poster={active.poster}
            controls
            autoPlay
            playsInline
            data-testid="driver-video-element"
          />
          )}
        </div>
      )}
    </div>
  );
}
