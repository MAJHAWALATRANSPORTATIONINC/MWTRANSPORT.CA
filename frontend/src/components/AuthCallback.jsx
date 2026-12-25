import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { API } from "@/data/site";

export default function AuthCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;
    const sessionId = location.hash.split("session_id=")[1]?.split("&")[0];
    if (!sessionId) {
      navigate("/login", { replace: true });
      return;
    }
    axios.post(`${API}/auth/session`, { session_id: sessionId }, { withCredentials: true })
      .then((res) => navigate("/admin", { replace: true, state: { user: res.data } }))
      .catch((err) => {
        const forbidden = err?.response?.status === 403;
        navigate("/login", { replace: true, state: { error: forbidden ? "denied" : "failed" } });
      });
  }, [location, navigate]);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center" data-testid="auth-callback">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-orange-500" />
      <p className="mt-4 text-sm text-slate-400">Signing you in…</p>
    </div>
  );
}
