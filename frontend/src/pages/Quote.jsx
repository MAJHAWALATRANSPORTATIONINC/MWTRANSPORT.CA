import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { CheckCircle2, Loader2, Phone, Mail, ShieldCheck } from "lucide-react";
import PageHero from "@/components/PageHero";
import QuoteProgress from "@/components/QuoteProgress";
import CarrierPacket from "@/components/CarrierPacket";
import FormFallback from "@/components/FormFallback";
import { Field } from "@/components/FormField";
import { Reveal } from "@/components/Reveal";
import { SITE, IMAGES, API, BACKEND_URL } from "@/data/site";
import { buildMailto, launchMailto } from "@/lib/copy";
import { useLang } from "@/i18n";

const quoteSummary = (form, labels) =>
  [
    `${labels.name}: ${form.name}`,
    `${labels.company}: ${form.company || "—"}`,
    `${labels.phone}: ${form.phone}`,
    `${labels.email}: ${form.email}`,
    `${labels.origin}: ${form.origin}`,
    `${labels.destination}: ${form.destination}`,
    `${labels.freightType}: ${form.freight_type}`,
    `${labels.weight}: ${form.weight || "—"}`,
    `${labels.pickupDate}: ${form.pickup_date || "—"}`,
    `${labels.requirements}: ${form.special_requirements || "—"}`,
  ].join("\n");

export default function Quote() {
  const { d } = useLang();
  const p = d.quotePage;
  const [params] = useSearchParams();
  const EMPTY = useMemo(
    () => ({
      name: "",
      company: "",
      phone: "",
      email: "",
      origin: params.get("origin") || "",
      destination: params.get("destination") || "",
      freight_type: p.form.freightOptions.includes(params.get("freight"))
        ? params.get("freight")
        : params.get("origin")
          ? p.form.freightOptions[5] || p.form.freightOptions[0]
          : p.form.freightOptions[0],
      weight: "",
      pickup_date: "",
      special_requirements: params.get("origin")
        ? `${p.form.laneNote} ${params.get("origin")} → ${params.get("destination") || ""}`.trim()
        : "",
    }),
    [p.form.freightOptions, p.form.laneNote, params],
  );
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [ref, setRef] = useState(null);
  const [fallback, setFallback] = useState(null);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const summary = quoteSummary(form, p.form);
    const mailto = buildMailto(SITE.email, `${p.form.mailSubject} — ${form.origin} → ${form.destination}`, summary);
    try {
      if (!BACKEND_URL) throw new Error("no-backend");
      const { data } = await axios.post(`${API}/quotes`, form, { timeout: 8000 });
      setRef(data.id || "MW-QUOTE");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setFallback({ summary, mailto });
      launchMailto(mailto);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="quote-page">
      <PageHero images={[IMAGES.aiSatellite, IMAGES.aiHighway, IMAGES.aiFlatbed]} eyebrow={p.hero.eyebrow} title={p.hero.title} description={p.hero.description} variant="lane" />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">
          <Reveal>
            {ref ? (
              <div className="rounded-lg border border-emerald-900/60 bg-[#0F1D17] p-10 text-center" data-testid="quote-success">
                <CheckCircle2 size={48} className="mx-auto text-emerald-500" />
                <h2 className="font-condensed mt-5 text-3xl font-extrabold uppercase text-white">{p.success.title}</h2>
                <p className="mt-3 text-sm text-slate-300">
                  {p.success.refLabel} <span className="font-mono-accent font-semibold text-emerald-400" data-testid="quote-reference">{ref}</span>
                </p>
                <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-slate-400">
                  {p.success.text} <a href={SITE.phoneHref} className="text-orange-400 hover:text-orange-300">{SITE.phone}</a>.
                </p>
                <button
                  onClick={() => { setForm(EMPTY); setRef(null); }}
                  data-testid="quote-another-btn"
                  className="font-condensed mt-8 rounded-md border border-slate-600 px-6 py-3 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:border-orange-500 hover:text-orange-400"
                >
                  {p.success.another}
                </button>
              </div>
            ) : fallback ? (
              <FormFallback
                testid="quote-fallback"
                title={p.fallback.title}
                text={p.fallback.text}
                summary={fallback.summary}
                mailto={fallback.mailto}
                onReset={() => { setForm(EMPTY); setFallback(null); }}
              />
            ) : (
              <form onSubmit={submit} className="rounded-lg border border-slate-800 bg-[#111827] p-6 sm:p-10" data-testid="quote-form">
                <QuoteProgress form={form} />
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field label={p.form.name} required>
                    <input required className="mw-input" data-testid="quote-name-input" value={form.name} onChange={set("name")} placeholder={p.form.namePh} />
                  </Field>
                  <Field label={p.form.company}>
                    <input className="mw-input" data-testid="quote-company-input" value={form.company} onChange={set("company")} placeholder={p.form.companyPh} />
                  </Field>
                  <Field label={p.form.phone} required>
                    <input required type="tel" className="mw-input" data-testid="quote-phone-input" value={form.phone} onChange={set("phone")} placeholder={p.form.phonePh} />
                  </Field>
                  <Field label={p.form.email} required>
                    <input required type="email" className="mw-input" data-testid="quote-email-input" value={form.email} onChange={set("email")} placeholder={p.form.emailPh} />
                  </Field>
                  <Field label={p.form.origin} required>
                    <input required className="mw-input" data-testid="quote-origin-input" value={form.origin} onChange={set("origin")} placeholder={p.form.originPh} />
                  </Field>
                  <Field label={p.form.destination} required>
                    <input required className="mw-input" data-testid="quote-destination-input" value={form.destination} onChange={set("destination")} placeholder={p.form.destinationPh} />
                  </Field>
                  <Field label={p.form.freightType} required>
                    <select required className="mw-input" data-testid="quote-freight-type-select" value={form.freight_type} onChange={set("freight_type")}>
                      {p.form.freightOptions.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </Field>
                  <Field label={p.form.weight}>
                    <input className="mw-input" data-testid="quote-weight-input" value={form.weight} onChange={set("weight")} placeholder={p.form.weightPh} />
                  </Field>
                  <Field label={p.form.pickupDate}>
                    <input type="date" className="mw-input" data-testid="quote-pickup-date-input" value={form.pickup_date} onChange={set("pickup_date")} />
                  </Field>
                  <div className="sm:col-span-2">
                    <Field label={p.form.requirements}>
                      <textarea rows={4} className="mw-input resize-none" data-testid="quote-requirements-textarea" value={form.special_requirements} onChange={set("special_requirements")} placeholder={p.form.requirementsPh} />
                    </Field>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  data-testid="quote-submit-btn"
                  className="font-condensed mt-8 flex w-full items-center justify-center gap-2 rounded-md bg-orange-600 py-4 text-base font-bold uppercase tracking-wider text-white transition-all hover:bg-orange-500 disabled:opacity-60"
                >
                  {loading && <Loader2 size={18} className="animate-spin" />}
                  {loading ? p.form.sending : p.form.submit}
                </button>
                <p className="mt-4 text-center text-xs text-slate-500">{p.form.noSpam}</p>
              </form>
            )}
          </Reveal>

          <Reveal delay={0.12}>
            <aside className="space-y-6" data-testid="quote-sidebar">
              <div className="rounded-lg border border-slate-800 bg-[#0E1730]/80 p-7">
                <p className="font-mono-accent text-[10px] uppercase tracking-[0.3em] text-orange-500">{p.sidebar.talk}</p>
                <a href={SITE.phoneHref} className="font-condensed mt-3 flex items-center gap-3 text-2xl font-extrabold text-white hover:text-orange-400" data-testid="quote-sidebar-phone">
                  <Phone size={20} className="text-orange-500" /> {SITE.phone}
                </a>
                <a href={SITE.phone2Href} className="mt-2 flex items-center gap-3 text-sm font-semibold text-slate-300 hover:text-white" data-testid="quote-sidebar-phone2">
                  <Phone size={14} className="text-orange-500" /> {SITE.phone2}
                </a>
                <a href={`mailto:${SITE.email}`} className="mt-3 flex items-center gap-3 text-sm text-slate-300 hover:text-white" data-testid="quote-sidebar-email">
                  <Mail size={16} className="text-orange-500" /> {SITE.email}
                </a>
                <p className="mt-4 text-xs leading-relaxed text-slate-500">{p.sidebar.note}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0E1730]/80 p-7">
                <p className="font-mono-accent text-[10px] uppercase tracking-[0.3em] text-orange-500">{p.sidebar.creds}</p>
                <ul className="mt-4 space-y-3">
                  {p.sidebar.credList.map((c) => (
                    <li key={c} className="flex items-center gap-2 text-sm text-slate-300">
                      <ShieldCheck size={15} className="text-orange-500" /> {c}
                    </li>
                  ))}
                </ul>
              </div>
              <CarrierPacket />
            </aside>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
