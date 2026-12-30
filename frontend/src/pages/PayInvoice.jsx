import { Mail, Phone, ShieldCheck } from "lucide-react";
import PageHero from "@/components/PageHero";
import PaymentMethods from "@/components/PaymentMethods";
import CopyButton from "@/components/CopyButton";
import { Reveal, SectionHeading } from "@/components/Reveal";
import { IMAGES, SITE } from "@/data/site";
import { buildMailto } from "@/lib/copy";
import { useLang } from "@/i18n";

export default function PayInvoice() {
  const { d } = useLang();
  const p = d.payPage;
  const t = d.payments;
  const setupMailto = buildMailto(
    SITE.remittanceEmail,
    p.setupSubject,
    p.setupBody,
  );

  return (
    <div data-testid="pay-page">
      <PageHero images={[IMAGES.aiSatellite, IMAGES.aiHighway]} eyebrow={p.hero.eyebrow} title={p.hero.title} description={p.hero.description} variant="quiet" />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <Reveal>
          <SectionHeading eyebrow={t.stripEyebrow} title={t.pageTitle} description={t.pageDescription} />
        </Reveal>
        <Reveal className="mt-10">
          <PaymentMethods />
        </Reveal>

        <Reveal className="mt-12">
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-6 sm:p-8" data-testid="billing-terms">
            <h2 className="font-condensed text-2xl font-extrabold uppercase text-white">{t.termsTitle}</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {t.terms.map((term) => (
                <div key={term.title} className="rounded-lg border border-slate-800 bg-[#0E1730]/80 p-5">
                  <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{term.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{term.text}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal className="mt-8">
          <div className="rounded-xl border border-orange-900/40 bg-[#111827] p-6 sm:p-8" data-testid="remittance-desk">
            <h2 className="font-condensed text-2xl font-extrabold uppercase text-white">{t.deskTitle}</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400">{t.deskText}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="font-mono-accent text-[10px] uppercase tracking-[0.2em] text-slate-500">{t.remittanceLabel}</p>
                <a href={`mailto:${SITE.remittanceEmail}`} className="mt-1 block text-sm font-semibold text-white hover:text-orange-400" data-testid="pay-remittance-email">
                  {SITE.remittanceEmail}
                </a>
                <CopyButton value={SITE.remittanceEmail} label={t.copyEmail} copiedLabel={t.copied} testid="copy-remittance-email" className="mt-2" />
              </div>
              <div>
                <p className="font-mono-accent text-[10px] uppercase tracking-[0.2em] text-slate-500">{t.etransferLabel}</p>
                <a href={`mailto:${SITE.accountsEmail}`} className="mt-1 block text-sm font-semibold text-white hover:text-orange-400">
                  {SITE.accountsEmail}
                </a>
                <CopyButton value={SITE.accountsEmail} label={t.copyEmail} copiedLabel={t.copied} testid="copy-pay-etransfer" className="mt-2" />
              </div>
              <div>
                <p className="font-mono-accent text-[10px] uppercase tracking-[0.2em] text-slate-500">{t.phoneLabel}</p>
                <a href={SITE.phoneHref} className="mt-1 flex items-center gap-2 text-sm font-semibold text-white hover:text-orange-400">
                  <Phone size={14} className="text-orange-500" /> {SITE.phone}
                </a>
              </div>
            </div>
            <a
              href={setupMailto}
              data-testid="request-invoice-setup-btn"
              className="font-condensed mt-8 inline-flex items-center gap-2 rounded-md bg-orange-600 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white hover:bg-orange-500"
            >
              <Mail size={16} /> {p.setupCta}
            </a>
            <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck size={14} className="text-orange-500" /> {p.privacy}
            </p>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
