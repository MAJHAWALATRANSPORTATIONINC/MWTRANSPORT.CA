import { ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { useLang } from "@/i18n";

export default function TrustCredentials() {
  const { d } = useLang();
  const t = d.trustStrip;

  return (
    <section className="border-b border-slate-800 bg-[#0E1730]/90" data-testid="trust-credentials">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <p className="font-mono-accent text-center text-[10px] font-semibold uppercase tracking-[0.3em] text-orange-500">{t.eyebrow}</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {t.items.map((item, i) => (
            <Reveal key={item} delay={i * 0.04}>
              <div className="flex h-full items-start gap-2.5 rounded-lg border border-slate-800 bg-[#111827] px-4 py-3.5" data-testid={`trust-item-${i}`}>
                <ShieldCheck size={16} className="mt-0.5 shrink-0 text-orange-500" />
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-200">{item}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
