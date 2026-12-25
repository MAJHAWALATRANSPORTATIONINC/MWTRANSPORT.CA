import { useState } from "react";
import axios from "axios";
import { CheckCircle2, Loader2, Phone, Mail, MapPin, Users, ShieldAlert, Briefcase, CreditCard } from "lucide-react";
import { toast } from "sonner";
import PageHero from "@/components/PageHero";
import CarrierPacket from "@/components/CarrierPacket";
import { Field } from "@/components/FormField";
import { Reveal } from "@/components/Reveal";
import { SITE, IMAGES, API } from "@/data/site";
import { useLang } from "@/i18n";

export default function Contact() {
  const { d } = useLang();
  const p = d.contactPage;
  const EMPTY = { name: "", company: "", phone: "", email: "", subject: p.form.subjects[0], message: "" };
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [ref, setRef] = useState(null);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const CARDS = [
    { icon: Phone, label: p.cards[0], value: SITE.phone, href: SITE.phoneHref, testid: "contact-card-phone" },
    { icon: Phone, label: p.cards[1], value: SITE.phone2, href: SITE.phone2Href, testid: "contact-card-phone2" },
    { icon: Mail, label: p.cards[2], value: SITE.email, href: `mailto:${SITE.email}`, testid: "contact-card-dispatch" },
    { icon: Mail, label: p.cards[3], value: SITE.accountsEmail, href: `mailto:${SITE.accountsEmail}`, testid: "contact-card-accounts" },
    { icon: Mail, label: p.cards[4], value: SITE.executiveEmail, href: `mailto:${SITE.executiveEmail}`, testid: "contact-card-executive" },
    { icon: Mail, label: p.cards[5], value: SITE.infoEmail, href: `mailto:${SITE.infoEmail}`, testid: "contact-card-info" },
    { icon: ShieldAlert, label: p.cards[6], value: SITE.safetyEmail, href: `mailto:${SITE.safetyEmail}`, testid: "contact-card-safety" },
    { icon: Briefcase, label: p.cards[7], value: SITE.hrEmail, href: `mailto:${SITE.hrEmail}`, testid: "contact-card-hr" },
  ];

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/contact`, form);
      setRef(data.id);
    } catch (err) {
      toast.error(p.form.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="contact-page">
      <PageHero images={[IMAGES.aiBorder, IMAGES.aiDock, IMAGES.aiConvoy]} eyebrow={p.hero.eyebrow} title={p.hero.title} description={p.hero.description} />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CARDS.map((c, i) => (
            <Reveal key={c.testid} delay={i * 0.07}>
              <a href={c.href} data-testid={c.testid} className="group block h-full rounded-lg border border-slate-800 bg-[#111827] p-6 transition-all hover:-translate-y-1 hover:border-orange-900/60">
                <c.icon size={22} className="text-orange-500" />
                <p className="font-mono-accent mt-4 text-[10px] uppercase tracking-[0.25em] text-slate-500">{c.label}</p>
                <p className="mt-2 break-all text-sm font-semibold text-white group-hover:text-orange-400">{c.value}</p>
              </a>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <div className="mt-5 flex items-start gap-4 rounded-lg border border-orange-900/40 bg-[#111827] p-6" data-testid="dispatch-team-strip">
            <Users size={26} className="mt-0.5 shrink-0 text-orange-500" />
            <div>
              <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{p.dispatchTeam.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">{p.dispatchTeam.text}</p>
            </div>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-5 lg:grid-cols-3" data-testid="locations-grid">
          {p.locations.map((loc, i) => (
            <Reveal key={loc.label} delay={i * 0.1}>
              <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#111827]" data-testid={`location-${i}`}>
                <iframe
                  title={loc.label}
                  src={loc.map}
                  className="h-64 w-full grayscale-[35%] invert-[92%] hue-rotate-180"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <div className="flex items-start gap-3 p-6">
                  <MapPin size={20} className="mt-0.5 shrink-0 text-orange-500" />
                  <div>
                    <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{loc.label}</p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-200">{loc.address}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-2">
          <Reveal>
            <div className="flex h-full flex-col gap-6">
              <CarrierPacket />
              <a href="/pay" data-testid="pay-invoice-card" className="group block rounded-lg border border-slate-800 bg-[#111827] p-6 transition-all hover:-translate-y-1 hover:border-orange-900/60">
                <CreditCard size={22} className="text-orange-500" />
                <p className="font-mono-accent mt-4 text-[10px] uppercase tracking-[0.25em] text-slate-500">{p.payCard.label}</p>
                <p className="mt-2 text-sm font-semibold text-white group-hover:text-orange-400">{p.payCard.text}</p>
              </a>
              <div className="flex-1 overflow-hidden rounded-lg border border-slate-800" data-testid="contact-map">
                <img src={IMAGES.aiDock} alt="Freight loading dock at night" className="h-full min-h-[320px] w-full object-cover" />
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-800" data-testid="yard-block">
              <iframe
                title="Majha Wala yard map"
                src={SITE.yard.embedUrl}
                className="min-h-[300px] w-full flex-1 border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                data-testid="yard-map"
              />
              <div className="flex flex-wrap items-center justify-between gap-4 bg-[#111827] p-5">
                <div>
                  <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{p.yard.title}</p>
                  <p className="mt-1.5 text-sm font-semibold text-white" data-testid="yard-address">{SITE.yard.address}</p>
                </div>
                <a
                  href={SITE.yard.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="yard-directions-btn"
                  className="font-condensed rounded-md bg-orange-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-orange-500"
                >
                  {p.yard.directions}
                </a>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-16 max-w-3xl">
          <Reveal>
            {ref ? (
              <div className="flex h-full flex-col items-center justify-center rounded-lg border border-emerald-900/60 bg-[#0F1D17] p-10 text-center" data-testid="contact-success">
                <CheckCircle2 size={48} className="text-emerald-500" />
                <h2 className="font-condensed mt-5 text-3xl font-extrabold uppercase text-white">{p.success.title}</h2>
                <p className="mt-3 text-sm text-slate-300">
                  {p.success.refLabel} <span className="font-mono-accent font-semibold text-emerald-400">{ref}</span>
                </p>
                <p className="mt-4 max-w-sm text-sm text-slate-400">{p.success.thanks}</p>
                <button
                  onClick={() => { setForm(EMPTY); setRef(null); }}
                  data-testid="contact-another-btn"
                  className="font-condensed mt-8 rounded-md border border-slate-600 px-6 py-3 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:border-orange-500 hover:text-orange-400"
                >
                  {p.success.another}
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="rounded-lg border border-slate-800 bg-[#111827] p-6 sm:p-8" data-testid="contact-form">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label={p.form.name} required>
                    <input required className="mw-input" data-testid="contact-name-input" value={form.name} onChange={set("name")} />
                  </Field>
                  <Field label={p.form.company}>
                    <input className="mw-input" data-testid="contact-company-input" value={form.company} onChange={set("company")} />
                  </Field>
                  <Field label={p.form.phone}>
                    <input type="tel" className="mw-input" data-testid="contact-phone-input" value={form.phone} onChange={set("phone")} />
                  </Field>
                  <Field label={p.form.email} required>
                    <input required type="email" className="mw-input" data-testid="contact-email-input" value={form.email} onChange={set("email")} />
                  </Field>
                  <div className="sm:col-span-2">
                    <Field label={p.form.subject} required>
                      <select required className="mw-input" data-testid="contact-subject-select" value={form.subject} onChange={set("subject")}>
                        {p.form.subjects.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </Field>
                  </div>
                  <div className="sm:col-span-2">
                    <Field label={p.form.message} required>
                      <textarea required rows={6} className="mw-input resize-none" data-testid="contact-message-textarea" value={form.message} onChange={set("message")} />
                    </Field>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  data-testid="contact-submit-btn"
                  className="font-condensed mt-7 flex w-full items-center justify-center gap-2 rounded-md bg-orange-600 py-4 text-base font-bold uppercase tracking-wider text-white transition-all hover:bg-orange-500 disabled:opacity-60"
                >
                  {loading && <Loader2 size={18} className="animate-spin" />}
                  {loading ? p.form.sending : p.form.submit}
                </button>
              </form>
            )}
          </Reveal>
        </div>
      </section>
    </div>
  );
}
