import { NavLink } from "react-router-dom";
import { BookOpen, Camera, ClipboardList, Fuel, History, Play, ScanLine } from "lucide-react";
import { useLang } from "@/i18n";
import {
  DRIVER_APPLY_PATH,
  DRIVER_ENVELOPE_PATH,
  DRIVER_EXPENSES_PATH,
  DRIVER_PHOTOS_PATH,
  DRIVER_TRAINING_PATH,
  DRIVER_VIDEOS_PATH,
  isStandaloneDisplay,
} from "@/lib/pwa";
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
    `font-condensed flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-0.5 py-2 text-[9px] font-bold uppercase tracking-wide ${
      isActive ? "bg-orange-600 text-white" : "bg-[#0B132B] text-slate-300"
    }`;

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-800 bg-[#0B132B] pb-[env(safe-area-inset-bottom)]"
      data-testid="driver-app-tabs"
      aria-label={copy.tabsLabel}
    >
      <div className="relative grid grid-cols-5">
        <NavLink to={DRIVER_TRAINING_PATH} data-testid="driver-tab-training" className={tabClass}>
          <BookOpen size={15} /> <span className="truncate">{copy.tabTraining}</span>
        </NavLink>
        <NavLink to={DRIVER_VIDEOS_PATH} data-testid="driver-tab-videos" className={tabClass}>
          <Play size={15} /> <span className="truncate">{copy.tabVideos}</span>
        </NavLink>
        <NavLink
          to={DRIVER_PHOTOS_PATH}
          data-testid="driver-tab-photos"
          className="flex flex-col items-center justify-end pb-1"
        >
          <span className="-mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-orange-600 text-white shadow-lg shadow-orange-950/50">
            <Camera size={20} />
          </span>
          <span className="font-condensed mt-0.5 text-[9px] font-bold uppercase tracking-wide text-orange-300">{copy.tabPhotos}</span>
        </NavLink>
        <NavLink to={DRIVER_ENVELOPE_PATH} data-testid="driver-tab-envelope" className={tabClass}>
          <ClipboardList size={15} /> <span className="truncate">{copy.tabEnvelope}</span>
        </NavLink>
        <NavLink to={DRIVER_EXPENSES_PATH} data-testid="driver-tab-expenses" className={tabClass}>
          <Fuel size={15} /> <span className="truncate">{copy.tabExpenses}</span>
        </NavLink>
      </div>
      <div className="grid grid-cols-3 border-t border-slate-800">
        <NavLink to="/driver/scan" data-testid="driver-tab-scan" className={tabClass}>
          <ScanLine size={15} /> <span className="truncate">{copy.tabScan}</span>
        </NavLink>
        <NavLink to="/driver/history" data-testid="driver-tab-history" className={tabClass}>
          <History size={15} /> <span className="truncate">{copy.tabHistory}</span>
        </NavLink>
        <NavLink to="/driver/trips" data-testid="driver-tab-trips" className={tabClass}>
          <ClipboardList size={15} /> <span className="truncate">{copy.tabTrips}</span>
        </NavLink>
      </div>
      <NavLink
        to={DRIVER_APPLY_PATH}
        data-testid="driver-tab-apply"
        className={({ isActive }) =>
          `font-condensed block border-t border-slate-800 py-1.5 text-center text-[10px] font-bold uppercase tracking-wider ${
            isActive ? "bg-orange-600 text-white" : "bg-[#0B132B] text-slate-300"
          }`
        }
      >
        {copy.tabApply}
      </NavLink>
    </nav>
  );
}
