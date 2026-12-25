export default function LogoWatermark({ className = "" }) {
  return (
    <img
      src="/images/logo-watermark.png"
      alt=""
      aria-hidden="true"
      className={`pointer-events-none absolute select-none opacity-[0.09] ${className}`}
    />
  );
}
