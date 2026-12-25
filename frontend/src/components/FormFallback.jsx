import { CheckCircle2, Copy, Mail, Phone } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import { SITE } from "@/data/site";
import { useLang } from "@/i18n";

export default function FormFallback({ title, text, summary, mailto, onReset, testid }) {
  const { d } = useLang();
  const t = d.formFallback;

  return (
    <div className="rounded-lg border border-emerald-900/60 bg-[#0F1D17] p-8 sm:p-10" data-testid={testid}>
      <CheckCircle2 size={44} className="text-emerald-500" />
      <h2 className="font-condensed mt-5 text-3xl font-extrabold uppercase text-white">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-300">{text}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href={mailto}
          data-testid={`${testid}-mailto`}
          className="font-condensed inline-flex items-center gap-2 rounded-md bg-orange-600 px-5 py-3 text-sm font-bold uppercase tracking-wider text-white hover:bg-orange-500"
        >
          <Mail size={16} /> {t.openEmail}
        </a>
        <CopyButton value={summary} label={t.copySummary} copiedLabel={t.copied} testid={`${testid}-copy`} className="px-4 py-3 text-xs" />
      </div>
      <div className="mt-6 space-y-2 text-sm text-slate-300">
        <a href={SITE.phoneHref} className="flex items-center gap-2 hover:text-orange-400" data-testid={`${testid}-phone`}>
          <Phone size={15} className="text-orange-500" /> {SITE.phone}
        </a>
        <a href={SITE.phone2Href} className="flex items-center gap-2 hover:text-orange-400" data-testid={`${testid}-phone2`}>
          <Phone size={15} className="text-orange-500" /> {SITE.phone2}
        </a>
        <a href={`mailto:${SITE.email}`} className="flex items-center gap-2 hover:text-orange-400">
          <Mail size={15} className="text-orange-500" /> {SITE.email}
        </a>
      </div>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          data-testid={`${testid}-reset`}
          className="font-condensed mt-8 rounded-md border border-slate-600 px-6 py-3 text-sm font-bold uppercase tracking-wider text-white hover:border-orange-500 hover:text-orange-400"
        >
          {t.another}
        </button>
      )}
      <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
        <Copy size={12} /> {t.hint}
      </p>
    </div>
  );
}
