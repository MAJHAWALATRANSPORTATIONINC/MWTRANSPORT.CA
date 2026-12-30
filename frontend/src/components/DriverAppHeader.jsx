import { Link, useLocation } from "react-router-dom";
import { LangToggle, useLang } from "@/i18n";

const titles = {
  "/driver": "Home",
  "/driver/trips": "Trips",
  "/driver/scan": "Scan",
  "/driver/envelope": "Envelope",
  "/driver/history": "History",
  "/driver/expenses": "Expenses",
  "/driver/account": "Account",
  "/driver/videos": "Videos",
  "/driver/conditions": "Fuel",
  "/training": "Training",
  "/careers/driver": "Apply",
};

export default function DriverAppHeader() {
  const { pathname } = useLocation();
  const { lang } = useLang();
  const title = titles[pathname] || (pathname.startsWith("/driver/trips/") ? "Trip" : "MW Drivers");
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#0B132B]/95 px-3 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))]" data-testid="driver-app-header">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <Link to="/driver" className="flex min-h-11 items-center gap-2" aria-label="MW Drivers home">
          <img src="/icons/icon-192.png" alt="" className="h-7 w-7 rounded" />
          <span className="font-condensed text-base font-extrabold uppercase tracking-wide text-white">{title}</span>
        </Link>
        <div className="flex items-center gap-2">
          <span className="sr-only">{lang}</span>
          <LangToggle />
        </div>
      </div>
    </header>
  );
}
