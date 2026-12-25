import { Link } from "react-router-dom";
import { Phone } from "lucide-react";
import { SITE } from "@/data/site";
import { useLang } from "@/i18n";

export default function MobileCTA() {
  const { d } = useLang();
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-px border-t border-slate-800 bg-slate-800 md:hidden"
      data-testid="mobile-cta-bar"
    >
      <a
        href={SITE.phoneHref}
        data-testid="mobile-call-dispatch-btn"
        className="font-condensed flex items-center justify-center gap-2 bg-[#0B132B] px-2 py-4 text-xs font-bold uppercase tracking-wide text-white"
      >
        <Phone size={16} className="text-orange-500" /> {d.mobileCta.call}
      </a>
      <Link
        to="/quote"
        data-testid="mobile-request-quote-btn"
        className="font-condensed flex items-center justify-center bg-orange-600 px-2 py-4 text-xs font-bold uppercase tracking-wide text-white"
      >
        {d.mobileCta.quote}
      </Link>
    </div>
  );
}
