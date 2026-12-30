import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Phone } from "lucide-react";
import { SITE, NAV_LINKS } from "@/data/site";
import { useLang, LangToggle } from "@/i18n";
import { isAppInstalled, requestDriverInstall } from "@/lib/installFlow";

const Logo = () => (
  <Link to="/" className="flex items-center gap-3" data-testid="header-logo">
    <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-lg bg-white p-0.5 shadow-lg shadow-black/40 ring-1 ring-orange-600/50 sm:h-14 sm:w-14">
      <img src={SITE.logo} alt="Majha Wala Transportation Inc. logo" className="h-full w-full object-contain" />
    </span>
    <span className="leading-none">
      <span className="font-condensed block text-lg font-black uppercase leading-none tracking-wide text-white sm:text-2xl">
        MW <span className="text-orange-500">Transport.com</span>
      </span>
      <span className="font-mono-accent mt-1 hidden whitespace-nowrap text-[9px] uppercase tracking-[0.25em] text-slate-400 sm:block">
        Majha Wala Transportation Inc.
      </span>
    </span>
  </Link>
);

export default function Header() {
  const [open, setOpen] = useState(false);
  const [installed, setInstalled] = useState(isAppInstalled);
  const { d } = useLang();
  const navigate = useNavigate();

  useEffect(() => {
    const sync = () => setInstalled(isAppInstalled());
    window.addEventListener("mw-installchange", sync);
    window.addEventListener("appinstalled", sync);
    return () => {
      window.removeEventListener("mw-installchange", sync);
      window.removeEventListener("appinstalled", sync);
    };
  }, []);

  const driverLabel = installed ? d.driverAppPage.openApp : d.nav.driverApp;
  const onDriverApp = (event) => {
    event.preventDefault();
    setOpen(false);
    if (installed) navigate("/training");
    else requestDriverInstall();
  };

  return (
    <header className="sticky top-0 z-50" data-testid="site-header">
      <div className="hidden border-b border-slate-800/80 bg-[#080E1F] md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5">
          <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-slate-400" data-testid="header-trust-strip">
            {d.header.trust}
          </p>
          <div className="flex items-center gap-5 font-mono-accent text-[10px] uppercase tracking-[0.2em] text-slate-400">
            <a href={`mailto:${SITE.email}`} className="transition-colors hover:text-white" data-testid="header-email-link">{SITE.email}</a>
            <a href={SITE.phoneHref} className="transition-colors hover:text-white" data-testid="header-phone-link">{SITE.phone}</a>
            <a href={SITE.phone2Href} className="transition-colors hover:text-white" data-testid="header-phone2-link">{SITE.phone2}</a>
          </div>
        </div>
      </div>

      <div className="border-b border-slate-800/80 bg-[#0B132B] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6">
          <Logo />
          <nav className="hidden min-w-0 flex-1 items-center justify-end gap-2 xl:flex 2xl:gap-4" data-testid="desktop-nav">
            {NAV_LINKS.map((l) => (
              l.key === "driverApp" ? (
                <button
                  key={l.to}
                  type="button"
                  onClick={onDriverApp}
                  data-testid="nav-driverApp"
                  className="font-condensed whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-300 transition-colors hover:text-white 2xl:text-sm 2xl:tracking-[0.12em]"
                >
                  {driverLabel}
                </button>
              ) : (
              <NavLink
                key={l.to}
                to={l.to}
                data-testid={`nav-${l.key}`}
                className={({ isActive }) =>
                  `font-condensed whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.08em] 2xl:text-sm 2xl:tracking-[0.12em] transition-colors ${
                    isActive ? "text-orange-500" : "text-slate-300 hover:text-white"
                  }`
                }
              >
                {d.nav[l.key]}
              </NavLink>
              )
            ))}
          </nav>
          <div className="hidden shrink-0 items-center gap-2 xl:flex">
            <LangToggle />
            <a
              href={SITE.phoneHref}
              data-testid="header-call-dispatch-btn"
              className="font-condensed flex items-center gap-2 whitespace-nowrap rounded-md border border-slate-600 px-2.5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-orange-500 hover:text-orange-400 2xl:px-4 2xl:text-sm"
            >
              <Phone size={15} /> <span className="hidden 2xl:inline">{d.header.call}</span>
            </a>
            <Link
              to="/quote"
              data-testid="header-request-quote-btn"
              className="font-condensed whitespace-nowrap rounded-md bg-orange-600 px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-orange-900/40 transition-all hover:bg-orange-500 2xl:px-5 2xl:text-sm"
            >
              {d.header.quote}
            </Link>
          </div>
          <div className="flex items-center gap-2 xl:hidden">
            <LangToggle />
            <button
              className="flex h-11 w-11 items-center justify-center rounded-md border border-slate-700 text-white"
              onClick={() => setOpen(true)}
              aria-label={d.header.openMenu}
              data-testid="mobile-menu-open-btn"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-[#0B132B]/98 backdrop-blur-xl xl:hidden"
            data-testid="mobile-menu"
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <Logo />
              <button
                className="flex h-11 w-11 items-center justify-center rounded-md border border-slate-700 text-white"
                onClick={() => setOpen(false)}
                aria-label={d.header.closeMenu}
                data-testid="mobile-menu-close-btn"
              >
                <X size={20} />
              </button>
            </div>
            <nav className="flex flex-1 flex-col justify-center gap-1 px-8">
              {NAV_LINKS.map((l, i) => (
                <motion.div
                  key={l.to}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.06 * i }}
                >
                  {l.key === "driverApp" ? (
                    <button
                      type="button"
                      onClick={onDriverApp}
                      data-testid="mobile-nav-driverApp"
                      className="font-condensed block min-h-12 w-full border-b border-slate-800/70 py-4 text-left text-2xl font-bold uppercase tracking-wide text-white sm:text-3xl"
                    >
                      {driverLabel}
                    </button>
                  ) : (
                  <NavLink
                    to={l.to}
                    onClick={() => setOpen(false)}
                    data-testid={`mobile-nav-${l.key}`}
                    className={({ isActive }) =>
                      `font-condensed block min-h-12 border-b border-slate-800/70 py-4 text-2xl font-bold uppercase tracking-wide sm:text-3xl ${
                        isActive ? "text-orange-500" : "text-white"
                      }`
                    }
                  >
                    {d.nav[l.key]}
                  </NavLink>
                  )}
                </motion.div>
              ))}
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-8">
                <Link
                  to="/quote"
                  onClick={() => setOpen(false)}
                  data-testid="mobile-menu-quote-btn"
                  className="font-condensed block rounded-md bg-orange-600 py-4 text-center text-lg font-bold uppercase tracking-wider text-white"
                >
                  {d.header.quote}
                </Link>
              </motion.div>
            </nav>
            <p className="font-mono-accent px-8 pb-8 text-[10px] uppercase tracking-[0.25em] text-slate-500">
              USDOT {SITE.usdot} · MC {SITE.mc} · Edmonton, AB
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
