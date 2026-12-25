import { useEffect, useState } from "react";

export default function RotatingImage({ images, className = "", alt = "", interval = 4500, testid }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (images.length < 2) return undefined;
    const t = setInterval(() => setI((v) => (v + 1) % images.length), interval);
    return () => clearInterval(t);
  }, [images.length, interval]);

  return (
    <div className={`relative overflow-hidden ${className}`} data-testid={testid}>
      {images.map((src, idx) => (
        <img
          key={src}
          src={src}
          alt={idx === i ? alt : ""}
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out"
          style={{ opacity: idx === i ? 1 : 0 }}
        />
      ))}
    </div>
  );
}
