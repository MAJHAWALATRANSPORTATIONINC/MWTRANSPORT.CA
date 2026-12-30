import { Banknote, Building2, CreditCard, Landmark, Mail } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import { SITE } from "@/data/site";
import { useLang } from "@/i18n";

const ICONS = [Mail, Landmark, Building2, CreditCard, Banknote];

const linkPaymentEmails = (text) => {
  const parts = String(text || "").split(/(Acc@mwtransport\.ca|accounts@mwtransport\.ca)/gi);
  return parts.map((part, index) => {
    if (/^(Acc@mwtransport\.ca|accounts@mwtransport\.ca)$/i.test(part)) {
      return (
        <a key={`${part}-${index}`} href={`mailto:${part}`} className="inline-flex min-h-11 items-center font-semibold text-orange-400 hover:text-orange-300">
          {part}
        </a>
      );
    }
    return <span key={`${part}-${index}`}>{part}</span>;
  });
};

export default function PaymentMethods({ compact = false }) {
  const { d } = useLang();
  const t = d.payments;

  return (
    <div data-testid="payment-methods">
      <div className={`grid gap-4 ${compact ? "sm:grid-cols-2 lg:grid-cols-5" : "md:grid-cols-2 xl:grid-cols-3"}`}>
        {t.methods.map((method, i) => {
          const Icon = ICONS[i] || CreditCard;
          return (
            <article
              key={method.id}
              className="flex h-full flex-col rounded-xl border border-slate-800 bg-[#111827] p-5"
              data-testid={`payment-method-${method.id}`}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-md bg-orange-600/10 text-orange-500">
                <Icon size={20} />
              </span>
              <h3 className="font-condensed mt-4 text-xl font-extrabold uppercase text-white">{method.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">{linkPaymentEmails(method.text)}</p>
              {method.id === "etransfer" && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <a href={`mailto:${SITE.accountsEmail}`} className="inline-flex min-h-11 items-center text-sm font-semibold text-orange-400 hover:text-orange-300" data-testid="etransfer-email">
                    {SITE.accountsEmail}
                  </a>
                  <CopyButton value={SITE.accountsEmail} label={t.copyEmail} copiedLabel={t.copied} testid="copy-etransfer-email" />
                </div>
              )}
              {method.note && (
                <p className="mt-3 rounded-md border border-orange-900/50 bg-orange-950/30 px-3 py-2 text-xs font-semibold text-orange-300" data-testid={`payment-note-${method.id}`}>
                  {method.note}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
