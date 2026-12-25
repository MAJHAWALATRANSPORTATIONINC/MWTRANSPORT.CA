import { useState } from "react";
import axios from "axios";
import { CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import PageHero from "@/components/PageHero";
import { Field } from "@/components/FormField";
import { Reveal } from "@/components/Reveal";
import { API, IMAGES } from "@/data/site";
import { useLang } from "@/i18n";

export default function PayInvoice() {
  const { d } = useLang();
  const p = d.payPage;
  const [form, setForm] = useState({ invoice_number: "", amount: "", email: "" });
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/payments/checkout`, {
        invoice_number: form.invoice_number.trim(),
        amount: parseFloat(form.amount),
        email: form.email.trim() || undefined,
        origin_url: window.location.origin,
      });
      window.location.href = data.checkout_url;
    } catch {
      toast.error(p.error);
      setLoading(false);
    }
  };

  return (
    <div data-testid="pay-page">
      <PageHero images={[IMAGES.aiSatellite, IMAGES.aiHighway]} eyebrow={p.hero.eyebrow} title={p.hero.title} description={p.hero.description} />

      <section className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:py-24">
        <Reveal>
          <form onSubmit={submit} className="rounded-lg border border-slate-800 bg-[#111827] p-6 sm:p-8" data-testid="pay-form">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-md bg-orange-600/10 text-orange-500">
                <CreditCard size={22} />
              </span>
              <p className="text-sm leading-relaxed text-slate-400">{p.intro}</p>
            </div>
            <div className="mt-8 grid gap-5">
              <Field label={p.invoiceNumber} required>
                <input required className="mw-input" data-testid="pay-invoice-input" placeholder="e.g. MW-1042" value={form.invoice_number} onChange={set("invoice_number")} />
              </Field>
              <Field label={p.amount} required>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-500">$</span>
                  <input required type="number" min="1" step="0.01" className="mw-input pl-8" data-testid="pay-amount-input" placeholder="0.00" value={form.amount} onChange={set("amount")} />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500">CAD</span>
                </div>
              </Field>
              <Field label={p.email}>
                <input type="email" className="mw-input" data-testid="pay-email-input" placeholder="you@company.com" value={form.email} onChange={set("email")} />
              </Field>
            </div>
            <button
              type="submit"
              disabled={loading}
              data-testid="pay-submit-btn"
              className="font-condensed mt-7 flex w-full items-center justify-center gap-2 rounded-md bg-orange-600 py-4 text-base font-bold uppercase tracking-wider text-white transition-all hover:bg-orange-500 disabled:opacity-60"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <CreditCard size={18} />}
              {loading ? p.redirecting : p.submit}
            </button>
            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck size={14} className="text-orange-500" /> {p.secure}
            </p>
          </form>
        </Reveal>
        <p className="mt-6 text-center text-xs text-slate-500">{p.questions} <a href="mailto:acc@mwtransport.ca" className="text-orange-500 hover:text-orange-400">acc@mwtransport.ca</a> · (269) 325-1241</p>
      </section>
    </div>
  );
}
