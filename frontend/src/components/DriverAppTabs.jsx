import { NavLink } from "react-router-dom";
import { BookOpen, ClipboardList } from "lucide-react";
import { useLang } from "@/i18n";
import { DRIVER_APPLY_PATH, DRIVER_TRAINING_PATH, isStandaloneDisplay } from "@/lib/pwa";
import { useEffect, useState } from "react";

export default function DriverAppTabs() {
  const { d } = useLang();
  const copy = d.driverApp;
  const [standalone, setStandalone] = useState(isStandaloneDisplay);

  useEffect(() => {
    const media = window.matchMedia("(display-mode: standalone)");
    const onDisplay = () => setStandalone(isStandaloneDisplay());
    media.addEventListener?.("change", onDisplay);
    return () => media.removeEventListener?.("change", onDisplay);
  }, []);

  if (!standalone) return null;

  const tabClass = ({ isActive }) =>
    `font-condensed flex flex-1 flex-col items-center justify-center gap-1 px-2 py-3 text-[11px] font-bold uppercase tracking-wider ${
      isActive ? "bg-orange-600 text-white" : "bg-[#0B132B] text-slate-300"
    }`;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 gap-px border-t border-slate-800 bg-slate-800 pb-[env(safe-area-inset-bottom)]"
      data-testid="driver-app-tabs"
      aria-label={copy.tabsLabel}
    >
      <NavLink to={DRIVER_TRAINING_PATH} data-testid="driver-tab-training" className={tabClass}>
        <BookOpen size={16} /> {copy.tabTraining}
      </NavLink>
      <NavLink to={DRIVER_APPLY_PATH} data-testid="driver-tab-apply" className={tabClass}>
        <ClipboardList size={16} /> {copy.tabApply}
      </NavLink>
    </nav>
  );
}
