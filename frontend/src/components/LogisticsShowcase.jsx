import { useRef, useState } from "react";
import { Play } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/Reveal";
import VideoPlayer from "@/components/VideoPlayer";

const PARTS = [
  {
    id: "part-1",
    src: "/media/smart-logistics-part-1.mp4",
    poster: "/media/smart-logistics-part-1.jpg",
  },
  {
    id: "part-2",
    src: "/media/smart-logistics-part-2.mp4",
    poster: "/media/smart-logistics-part-2.jpg",
  },
];

export default function LogisticsShowcase({ content }) {
  const videoRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const part = PARTS[index];
  const labels = [content.part1, content.part2];
  const captions = [content.caption1, content.caption2];

  const selectPart = (next, shouldPlay = false) => {
    setIndex(next);
    setAutoPlay(shouldPlay);
  };

  const handleEnded = () => {
    if (index === 0) selectPart(1, true);
    else setAutoPlay(false);
  };

  return (
    <div data-testid="logistics-showcase">
      <SectionHeading eyebrow={content.eyebrow} title={content.title} description={content.description} align="center" />
      <Reveal className="mt-10">
        <div className="mx-auto max-w-5xl">
          <div className="mb-4 flex flex-wrap items-center justify-center gap-2" data-testid="showcase-tabs">
            {PARTS.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectPart(i, false)}
                data-testid={`showcase-tab-${item.id}`}
                className={`font-condensed rounded-md px-4 py-2.5 text-sm font-bold uppercase tracking-wider transition-colors ${
                  index === i
                    ? "bg-orange-600 text-white"
                    : "border border-slate-700 text-slate-300 hover:border-orange-500 hover:text-orange-400"
                }`}
              >
                {labels[i]}
              </button>
            ))}
            <button
              type="button"
              onClick={() => selectPart(0, true)}
              data-testid="showcase-play-sequence"
              className="font-condensed inline-flex items-center gap-2 rounded-md border border-orange-700 px-4 py-2.5 text-sm font-bold uppercase tracking-wider text-orange-400 transition-colors hover:bg-orange-600 hover:text-white"
            >
              <Play size={14} /> {content.playAll}
            </button>
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-800 bg-black shadow-2xl" data-lenis-prevent>
            <VideoPlayer
              src={part.src}
              poster={part.poster}
              testid="showcase-video-player"
              videoRef={videoRef}
              autoPlay={autoPlay}
              muted
              onEnded={handleEnded}
              errorLabel={content.error}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm leading-relaxed text-slate-400" data-testid="showcase-caption">
              {captions[index]}
            </p>
            <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">
              {index + 1} / {PARTS.length}
            </p>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
