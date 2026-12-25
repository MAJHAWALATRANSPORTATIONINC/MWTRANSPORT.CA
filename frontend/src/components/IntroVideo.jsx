import { Reveal, SectionHeading } from "@/components/Reveal";
import { useLang } from "@/i18n";

export default function IntroVideo({ content }) {
  const { lang } = useLang();
  const src = lang === "fr" ? "/videos/mw-intro-fr.mp4" : "/videos/mw-intro.mp4";
  return (
    <div data-testid="intro-video">
      <SectionHeading eyebrow={content.eyebrow} title={content.title} description={content.description} align="center" />
      <Reveal className="mt-10">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-lg border border-slate-800 shadow-2xl">
          <video key={src} controls preload="none" poster="/images/video-poster.jpg" className="aspect-video w-full bg-black" data-testid="intro-video-player">
            <source src={src} type="video/mp4" />
          </video>
        </div>
        <p className="mt-4 text-center">
          <a href={src} download className="font-condensed text-sm font-bold uppercase tracking-wider text-orange-500 transition-colors hover:text-orange-400" data-testid="intro-video-download">
            {content.download}
          </a>
        </p>
      </Reveal>
    </div>
  );
}
