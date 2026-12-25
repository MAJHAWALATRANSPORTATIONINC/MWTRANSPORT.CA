import { useEffect, useState } from "react";

export default function VideoPlayer({
  src,
  poster,
  testid,
  className = "",
  errorLabel = "This video could not be played in this browser.",
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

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
      key={src}
      controls
      playsInline
      preload="metadata"
      poster={poster}
      className={`aspect-video w-full bg-black ${className}`}
      data-testid={testid}
      data-lenis-prevent
      onError={() => setFailed(true)}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
