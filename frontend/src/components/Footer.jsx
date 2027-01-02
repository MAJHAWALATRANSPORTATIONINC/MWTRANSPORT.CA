import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, ShieldCheck, FileDown } from "lucide-react";
import { SITE } from "@/data/site";
import { useLang } from "@/i18n";

export default function Footer() {
  const { d } = useLang();
  const linkTargets = ["/about", "/careers", "/safety", "/training", "/driver-app", "/quote", "/contact", "/pay", "/faq", "/equipment", "/lanes"];
  const legalTargets = ["/terms", "/privacy"];
  const legalTestIds = ["footer-link-terms", "footer-link-privacy"];

  return (
    <footer className="border-t border-slate-800 bg-[#080E1F]/80" data-testid="site-footer">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5 ring-1 ring-orange-600/50">
              <img src={SITE.logo} alt="Majha Wala Transportation Inc. logo" className="h-full w-full object-contain" />
            </span>
            <span className="leading-tight">
              <span className="font-condensed block text-xl font-black uppercase leading-none tracking-wide text-white">MW <span className="text-orange-500">Transport.com</span></span>
              <span className="font-mono-accent mt-1 block text-[9px] uppercase tracking-[0.25em] text-slate-400">Majha Wala Transportation Inc.</span>
            </span>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-slate-400">{d.footer.blurb}</p>
          <div className="mt-6 space-y-2" data-testid="footer-badges">
            {d.footer.badges.map((b) => (
              <p key={b} className="flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck size={13} className="text-orange-500" /> {b}
              </p>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-condensed text-sm font-bold uppercase tracking-[0.2em] text-white">{d.footer.companyH}</h4>
          <ul className="mt-5 space-y-3 text-sm text-slate-400">
            {d.footer.links.map((label, i) => (
              <li key={linkTargets[i]}>
                <Link to={linkTargets[i]} className="transition-colors hover:text-orange-400" data-testid={`footer-link-${linkTargets[i].slice(1)}`}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="font-condensed text-sm font-bold uppercase tracking-[0.2em] text-white">{d.footer.servicesH}</h4>
          <ul className="mt-5 space-y-3 text-sm text-slate-400">
            {d.footer.serviceLinks.map((s) => (
              <li key={s}>
                <Link to="/services" className="transition-colors hover:text-orange-400">{s}</Link>
              </li>
            ))}
          </ul>
          <h4 className="font-condensed mt-8 text-sm font-bold uppercase tracking-[0.2em] text-white">{d.footer.legalH}</h4>
          <ul className="mt-5 space-y-3 text-sm text-slate-400">
            {d.footer.legalLinks.map((label, i) => (
              <li key={legalTargets[i]}>
                <Link to={legalTargets[i]} className="transition-colors hover:text-orange-400" data-testid={legalTestIds[i]}>
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={`mailto:${SITE.email}?subject=${encodeURIComponent(d.packet.mailSubject)}`}
                className="flex min-h-11 items-center gap-2 transition-colors hover:text-orange-400"
                data-testid="footer-carrier-packet-link"
              >
                <FileDown size={14} className="text-orange-500" /> {d.packet.footerLink}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-condensed text-sm font-bold uppercase tracking-[0.2em] text-white">{d.footer.contactH}</h4>
          <ul className="mt-5 space-y-4 text-sm text-slate-400">
            <li className="flex gap-3">
              <MapPin size={16} className="mt-0.5 shrink-0 text-orange-500" />
              <span data-testid="footer-address">{SITE.address}</span>
            </li>
            <li className="flex gap-3">
              <MapPin size={16} className="mt-0.5 shrink-0 text-orange-500" />
              <span data-testid="footer-address-vaughan">Vaughan Terminal — 11339 Albion Vaughan Rd, Vaughan, ON L0J 1C0</span>
            </li>
            <li className="flex gap-3">
              <Phone size={16} className="mt-0.5 shrink-0 text-orange-500" />
              <span>
                <a href={SITE.phoneHref} className="flex min-h-11 items-center transition-colors hover:text-white" data-testid="footer-phone">{SITE.phone}</a>
                <a href={SITE.phone2Href} className="flex min-h-11 items-center transition-colors hover:text-white" data-testid="footer-phone2">{SITE.phone2}</a>
              </span>
            </li>
            <li className="flex gap-3">
              <Mail size={16} className="mt-0.5 shrink-0 text-orange-500" />
              <span className="space-y-1">
                <a href={`mailto:${SITE.email}`} className="flex min-h-11 items-center transition-colors hover:text-white" data-testid="footer-email-dispatch">{d.footer.dispatch} — {SITE.email}</a>
                <a href={`mailto:${SITE.remittanceEmail}`} className="flex min-h-11 items-center transition-colors hover:text-white" data-testid="footer-email-accounts">{d.footer.accounts} — {SITE.remittanceEmail}</a>
                <a href={`mailto:${SITE.accountsEmail}`} className="flex min-h-11 items-center transition-colors hover:text-white" data-testid="footer-email-etransfer">{d.footer.etransfer} — {SITE.accountsEmail}</a>
                <a href={`mailto:${SITE.executiveEmail}`} className="flex min-h-11 items-center transition-colors hover:text-white" data-testid="footer-email-executive">{d.footer.executive} — {SITE.executiveEmail}</a>
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800/70">
        <div className="mx-auto max-w-7xl px-4 py-6 pb-28 sm:px-6 md:pb-6">
          <p className="text-xs leading-relaxed text-slate-500" data-testid="footer-legal">
            © {new Date().getFullYear()} {SITE.name} · USDOT {SITE.usdot} · MC {SITE.mc}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">{d.footer.legal2} · <a href="/login" data-testid="footer-admin-link" className="transition-colors hover:text-orange-400">Admin</a></p>
        </div>
      </div>
    </footer>
  );
}
