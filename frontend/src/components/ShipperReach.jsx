import { Mail, Phone } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import { DEPARTMENTS, SITE } from "@/data/site";
import { useLang } from "@/i18n";

export default function ShipperReach({ compact = false, directoryOnly = false }) {
  const { d } = useLang();
  const t = d.reach;

  return (
    <section className="border-b border-slate-800 bg-[#080E1F]/90" data-testid={directoryOnly ? "department-directory-section" : "shipper-reach"}>
      {!directoryOnly && (
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <p className="font-mono-accent text-[10px] font-semibold uppercase tracking-[0.25em] text-orange-500">{t.barLabel}</p>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <a
              href={SITE.phoneHref}
              data-testid="reach-call-dispatch"
              className="inline-flex items-center gap-2 rounded-md bg-orange-600 px-3 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-orange-500"
            >
              <Phone size={14} /> {SITE.phone}
            </a>
            <a
              href={SITE.phone2Href}
              data-testid="reach-call-ontario"
              className="inline-flex items-center gap-2 rounded-md border border-slate-700 px-3 py-2 text-xs font-bold uppercase tracking-wider text-white hover:border-orange-500 hover:text-orange-400"
            >
              <Phone size={14} /> {SITE.phone2}
            </a>
            <a
              href={`mailto:${SITE.email}`}
              data-testid="reach-email-dispatch"
              className="inline-flex items-center gap-2 rounded-md border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-orange-500 hover:text-orange-400"
            >
              <Mail size={14} className="text-orange-500" /> {SITE.email}
            </a>
            <CopyButton value={SITE.email} label={t.copy} copiedLabel={t.copied} testid="reach-copy-dispatch" />
          </div>
        </div>
      )}

      {(!compact || directoryOnly) && (
        <div className={directoryOnly ? "" : "border-t border-slate-800/80"}>
          <div className="mx-auto grid max-w-7xl gap-3 px-4 py-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 xl:grid-cols-4" data-testid="department-directory">
            {DEPARTMENTS.map((dept) => (
              <div key={dept.id} className="rounded-lg border border-slate-800 bg-[#111827] p-3" data-testid={`dept-${dept.id}`}>
                <p className="font-mono-accent text-[9px] uppercase tracking-[0.2em] text-slate-500">{t.departments[dept.key]}</p>
                <a href={`mailto:${dept.email}`} className="mt-1 flex min-h-11 items-center break-words text-sm font-semibold text-white hover:text-orange-400">
                  {dept.email}
                </a>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <a
                    href={`mailto:${dept.email}`}
                    className="inline-flex min-h-11 items-center rounded border border-slate-700 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-300 hover:border-orange-500 hover:text-orange-400"
                    data-testid={`dept-email-${dept.id}`}
                  >
                    {t.email}
                  </a>
                  <CopyButton value={dept.email} label={t.copy} copiedLabel={t.copied} testid={`dept-copy-${dept.id}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
