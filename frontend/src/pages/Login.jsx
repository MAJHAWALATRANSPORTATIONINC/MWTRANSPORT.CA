import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { SITE, API } from "@/data/site";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const error = location.state?.error;

  useEffect(() => {
    // If already signed in, go straight to the dashboard
    axios.get(`${API}/auth/me`, { withCredentials: true })
      .then(() => navigate("/admin", { replace: true }))
      .catch(() => {});
  }, [navigate]);

  const signIn = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + "/admin";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center" data-testid="login-page">
      <img src={SITE.logo} alt="MW Transport" className="h-16 w-16 rounded-lg" />
      <h1 className="font-condensed mt-6 text-4xl font-extrabold uppercase text-white">Admin Sign In</h1>
      {error === "denied" && (
        <p className="mt-4 w-full rounded-md border border-red-900/60 bg-red-950/40 p-3 text-sm text-red-400" data-testid="login-error">
          This Google account is not authorized for the admin area.
        </p>
      )}
      {error === "failed" && (
        <p className="mt-4 w-full rounded-md border border-red-900/60 bg-red-950/40 p-3 text-sm text-red-400" data-testid="login-error">
          Sign-in could not be completed. Please try again.
        </p>
      )}
      <p className="mt-3 text-sm text-slate-400">
        Restricted to authorized Majha Wala Transportation staff. Sign in with your Google account to view quote requests, contact messages and driver applications.
      </p>
      <button
        onClick={signIn}
        data-testid="google-login-btn"
        className="font-condensed mt-8 flex w-full items-center justify-center gap-3 rounded-md bg-orange-600 px-6 py-4 text-base font-bold uppercase tracking-wider text-white transition-all hover:bg-orange-500"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M21.35 11.1H12v2.9h5.35c-.5 2.4-2.55 3.9-5.35 3.9a5.9 5.9 0 1 1 0-11.8c1.5 0 2.85.55 3.9 1.45l2.25-2.25A8.9 8.9 0 1 0 12 20.9c4.45 0 8.55-3.2 8.55-8.9 0-.3-.05-.6-.1-.9h.9z"/></svg>
        Sign in with Google
      </button>
      <p className="mt-6 text-xs text-slate-600">Access is limited to approved company email addresses.</p>
    </div>
  );
}
