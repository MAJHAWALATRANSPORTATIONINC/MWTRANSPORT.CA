import { useEffect, useRef, useState } from "react";

export default function VideoPlayer({
  src,
  poster,
  testid,
  className = "",
  onEnded,
  videoRef,
  autoPlay = false,
  muted = false,
  errorLabel = "This video could not be played in this browser.",
}) {
  const innerRef = useRef(null);
  const ref = videoRef || innerRef;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  useEffect(() => {
    const node = ref.current;
    if (!node || failed) return;
    node.setAttribute("playsinline", "true");
    node.setAttribute("webkit-playsinline", "true");
    node.muted = muted;
    if (muted) node.setAttribute("muted", "");
    if (!autoPlay) return;
    const play = node.play();
    if (play && typeof play.catch === "function") play.catch(() => {});
  }, [autoPlay, failed, muted, ref, src]);

  if (failed) {
    return (
      <div
        className={`relative aspect-video w-full overflow-hidden bg-black ${className}`}
        data-testid={testid ? `${testid}-error` : undefined}
      >
        {poster ? <img src={poster} alt="" className="h-full w-full object-cover opacity-60" /> : null}
        <div className="absolute inset-0 flex items-center justify-center bg-[#0B132B]/75 p-6 text-center">
          <p className="max-w-md text-sm leading-relaxed text-slate-200">{errorLabel}</p>
        </div>
      </div>
    );
  }

  return (
    <video
      ref={ref}
      key={src}
      controls
      playsInline
      muted={muted}
      preload="metadata"
      poster={poster}
      className={`aspect-video w-full bg-black ${className}`}
      data-testid={testid}
      data-lenis-prevent
      onError={() => setFailed(true)}
      onEnded={onEnded}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
