import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PaymentMethods from "@/components/PaymentMethods";
import { Reveal, SectionHeading } from "@/components/Reveal";
import { useLang } from "@/i18n";

export default function PaymentStrip() {
  const { d } = useLang();
  const t = d.payments;

  return (
    <section className="border-b border-slate-800 bg-[#0E1730]/80" data-testid="payment-strip">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow={t.stripEyebrow} title={t.stripTitle} description={t.stripDescription} />
          <Reveal>
            <Link
              to="/pay"
              data-testid="payment-strip-link"
              className="font-condensed inline-flex min-h-11 items-center gap-2 text-sm font-bold uppercase tracking-wider text-orange-500 hover:text-orange-400"
            >
              {t.viewAll} <ArrowRight size={16} />
            </Link>
          </Reveal>
        </div>
        <Reveal className="mt-10">
          <PaymentMethods compact />
        </Reveal>
      </div>
    </section>
  );
}
