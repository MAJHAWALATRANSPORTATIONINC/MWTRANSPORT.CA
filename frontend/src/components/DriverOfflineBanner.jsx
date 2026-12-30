import { useEffect, useState } from "react";
import { listHistory } from "@/lib/driverStore";

export default function DriverOfflineBanner() {
  const [offline, setOffline] = useState(typeof navigator !== "undefined" ? !navigator.onLine : false);
  const [queued, setQueued] = useState(0);

  useEffect(() => {
    const sync = async () => {
      setOffline(!navigator.onLine);
      const rows = await listHistory();
      setQueued(rows.filter((row) => row.status === "failed" || row.status === "saved").length);
    };
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  if (!offline && !queued) return null;
  return (
    <div className="bg-orange-700 px-3 py-2 text-center text-xs font-semibold text-white" data-testid="driver-offline-banner" role="status">
      {offline ? "Offline. Sends stay queued on this phone." : `${queued} item${queued === 1 ? "" : "s"} waiting to send.`}
    </div>
  );
}
