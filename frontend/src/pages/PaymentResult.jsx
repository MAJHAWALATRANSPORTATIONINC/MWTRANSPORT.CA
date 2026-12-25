import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { SITE } from "@/data/site";
import { buildMailto } from "@/lib/copy";
import { useLang } from "@/i18n";

export default function PaymentResult() {
  const { d } = useLang();
  const p = d.payPage;
  const setupMailto = buildMailto(SITE.remittanceEmail, p.setupSubject, p.setupBody);

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center" data-testid="payment-result">
      <Mail size={48} className="text-orange-500" />
      <h1 className="font-condensed mt-5 text-4xl font-extrabold uppercase text-white">{p.resultTitle}</h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-400">{p.resultText}</p>
      <a
        href={setupMailto}
        data-testid="payment-setup-mailto"
        className="font-condensed mt-8 rounded-md bg-orange-600 px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-white hover:bg-orange-500"
      >
        {p.setupCta}
      </a>
      <Link to="/pay" data-testid="payment-options-link" className="mt-4 text-sm font-semibold text-orange-400 hover:text-orange-300">
        {p.backToOptions}
      </Link>
    </div>
  );
}
