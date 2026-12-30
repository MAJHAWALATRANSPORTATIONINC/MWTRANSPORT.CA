import { NavLink, useLocation } from "react-router-dom";
import { ClipboardList, History, Home, MoreHorizontal, ScanLine } from "lucide-react";
import { useState } from "react";
import { isDriverShellPath } from "@/lib/pwa";

const tabs = [
  ["/driver", "Home", Home],
  ["/driver/trips", "Trips", ClipboardList],
  ["/driver/scan", "Scan", ScanLine],
  ["/driver/envelope", "Envelope", ClipboardList],
  ["/driver/history", "History", History],
];

const more = [
  ["/training", "Training"],
  ["/careers/driver", "Apply"],
  ["/driver/videos", "Videos"],
  ["/driver/expenses", "Expenses"],
  ["/driver/account", "Account"],
];

export default function DriverAppTabs() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  if (!isDriverShellPath(pathname)) return null;

  const tabClass = ({ isActive }) =>
    `flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 px-0.5 text-[10px] font-bold uppercase ${
      isActive ? "text-orange-400" : "text-slate-300"
    }`;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-800 bg-[#0B132B] pb-[env(safe-area-inset-bottom)]" data-testid="driver-app-tabs" aria-label="Driver app">
      {open ? (
        <div className="grid grid-cols-2 gap-2 border-b border-slate-800 p-3" data-testid="driver-more-menu">
          {more.map(([to, label]) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-md border border-slate-700 px-3 text-sm text-slate-100">
              {label}
            </NavLink>
          ))}
        </div>
      ) : null}
      <div className="grid grid-cols-6">
        {tabs.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === "/driver"} className={tabClass} data-testid={`driver-tab-${label.toLowerCase()}`}>
            <Icon size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
        <button type="button" onClick={() => setOpen((value) => !value)} className="flex min-h-12 flex-col items-center justify-center text-[10px] font-bold uppercase text-slate-300" data-testid="driver-tab-more" aria-expanded={open}>
          <MoreHorizontal size={16} />
          More
        </button>
      </div>
    </nav>
  );
}
