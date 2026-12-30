import { useLang } from "@/i18n";

export default function SafetyVideo({ video, testid }) {
  const { d } = useLang();
  const copy = d.safetyVideos;
  const caption = copy.captions[video.id];

  return (
    <figure className="overflow-hidden rounded-lg border border-slate-800 bg-[#0E1730]" data-testid={testid || `safety-video-${video.id}`}>
      <div className="relative aspect-video w-full bg-black">
        <iframe
          key={video.youtubeId}
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}`}
          title={video.title}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <figcaption className="space-y-1 p-4">
        <p className="font-condensed text-base font-bold uppercase tracking-wide text-white">{video.title}</p>
        <p className="text-sm leading-relaxed text-slate-300">{caption}</p>
        <p className="text-xs text-slate-400">
          {copy.source}:{" "}
          <a href={video.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:text-orange-300">
            {video.sourceName}
          </a>
          {" · "}
          {video.duration}
        </p>
        <p className="text-xs text-slate-500">{copy.offline}</p>
      </figcaption>
    </figure>
  );
}
