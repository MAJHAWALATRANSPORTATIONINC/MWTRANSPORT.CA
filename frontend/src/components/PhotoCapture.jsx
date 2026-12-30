import { useRef } from "react";
import { Camera, ImagePlus, X } from "lucide-react";
import { compressAndStamp } from "@/lib/driverMedia";

export default function PhotoCapture({ photos = [], onChange, stampLines = [], labels, testid = "photo-capture" }) {
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);

  const addFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const next = [...photos];
    for (const file of files) {
      next.push(await compressAndStamp(file, stampLines));
    }
    onChange(next);
  };

  return (
    <div data-testid={testid}>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => cameraRef.current?.click()}
          data-testid={`${testid}-camera`}
          className="font-condensed inline-flex items-center gap-2 rounded-md bg-orange-600 px-3 py-2 text-xs font-bold uppercase tracking-wider text-white"
        >
          <Camera size={14} /> {labels.camera}
        </button>
        <button
          type="button"
          onClick={() => galleryRef.current?.click()}
          data-testid={`${testid}-gallery`}
          className="font-condensed inline-flex items-center gap-2 rounded-md border border-slate-600 px-3 py-2 text-xs font-bold uppercase tracking-wider text-slate-200"
        >
          <ImagePlus size={14} /> {labels.gallery}
        </button>
      </div>
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = "";
        }}
      />
      {photos.length > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {photos.map((photo) => (
            <div key={photo.id} className="relative overflow-hidden rounded-md border border-slate-700">
              <img src={photo.dataUrl} alt="" className="h-24 w-full object-cover" />
              <button
                type="button"
                onClick={() => onChange(photos.filter((p) => p.id !== photo.id))}
                className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white"
                aria-label={labels.remove}
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
