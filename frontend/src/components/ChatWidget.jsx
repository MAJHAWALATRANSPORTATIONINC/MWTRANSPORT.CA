import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { MessageCircle, X, Send, Loader2 } from "lucide-react";
import { API, BACKEND_URL, SITE } from "@/data/site";
import { getFaqReply } from "@/data/faqAssistant";
import { useLang } from "@/i18n";
import { useLocation } from "react-router-dom";
import { isStandaloneDisplay } from "@/lib/pwa";
import { loadDraft } from "@/lib/driverStore";

const BACKEND_TIMEOUT_MS = 45000;

const isDriverRoute = (pathname) =>
  pathname === "/training" ||
  pathname === "/driver-app" ||
  pathname === "/careers" ||
  pathname.startsWith("/careers/") ||
  pathname.startsWith("/driver/");

const cleanReply = (reply) =>
  String(reply || "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/^#{1,4}\s*/gm, "")
    .replace(/^---$/gm, "")
    .trim();

export default function ChatWidget() {
  const { d, lang } = useLang();
  const { pathname } = useLocation();
  const t = d.chat;
  const standaloneTabs = isStandaloneDisplay();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef(null);
  const sessionRef = useRef(null);
  if (!sessionRef.current) {
    sessionRef.current = localStorage.getItem("mw_chat_session") || `s-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem("mw_chat_session", sessionRef.current);
  }

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ role: "assistant", content: t.greeting }]);
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const send = async (content) => {
    const msg = (content ?? text).trim();
    if (!msg || busy) return;
    setText("");
    setMessages((m) => [...m, { role: "user", content: msg }]);
    setBusy(true);

    const fallback = () => getFaqReply(msg, lang);

    try {
      if (!BACKEND_URL) {
        setMessages((m) => [...m, { role: "assistant", content: fallback() }]);
        return;
      }

      const driverMode = isStandaloneDisplay() || isDriverRoute(pathname);
      let context = "";
      if (driverMode) {
        const strip = (value) => JSON.parse(JSON.stringify(value || {}, (key, item) => (key === "dataUrl" || key === "blob" || key === "pdfBlob" ? undefined : item)));
        const [envelope, expense, photos] = await Promise.all([loadDraft("envelope"), loadDraft("expense"), loadDraft("photos")]);
        let conditions = null;
        try { conditions = JSON.parse(localStorage.getItem("mw-last-conditions") || "null"); } catch { conditions = null; }
        context = JSON.stringify({ envelope: strip(envelope), expense: strip(expense), photos: strip(photos), conditions }).slice(0, 5500);
      }
      const { data } = await axios.post(
        `${API}/chat`,
        { session_id: sessionRef.current, message: msg, mode: driverMode ? "driver" : "site", lang, context },
        { timeout: BACKEND_TIMEOUT_MS },
      );
      const reply = cleanReply(data?.reply);
      if (!reply) throw new Error("empty reply");
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: fallback() }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        data-testid="chat-open-btn"
        aria-label={t.open}
        className={`fixed right-3 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-orange-600 text-white shadow-[0_8px_30px_rgba(249,115,22,0.45)] transition-all hover:bg-orange-500 md:bottom-5 md:right-5 md:h-14 md:w-14 ${standaloneTabs ? "bottom-24" : "bottom-[4.75rem]"}`}
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {open && (
        <div
          className={`fixed right-3 z-40 flex h-[min(540px,calc(100vh-180px))] w-[calc(100vw-24px)] max-w-sm flex-col overflow-hidden rounded-xl border border-slate-700 bg-[#0B132B] shadow-2xl md:bottom-[84px] md:right-5 md:h-[540px] ${standaloneTabs ? "bottom-[168px]" : "bottom-[8.5rem]"}`}
          data-testid="chat-panel"
        >
          <div className="flex items-center gap-3 border-b border-slate-800 bg-[#111827] px-4 py-3">
            <img src={SITE.logo} alt="" className="h-9 w-9 rounded-md" />
            <div>
              <p className="font-condensed text-sm font-bold uppercase tracking-wider text-white">{t.title}</p>
              <p className="text-[11px] text-slate-400">{t.subtitle}</p>
            </div>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" data-testid="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "text-right" : "text-left"}>
                <span className={`inline-block max-w-[85%] whitespace-pre-wrap rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
                  m.role === "user" ? "bg-orange-600 text-white" : "border border-slate-800 bg-[#0E1730] text-slate-200"
                }`}>
                  {m.content}
                </span>
              </div>
            ))}
            {busy && (
              <div className="text-left" data-testid="chat-typing">
                <span className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0E1730] px-3.5 py-2.5 text-sm text-slate-400">
                  <Loader2 size={14} className="animate-spin" /> {t.typing}
                </span>
              </div>
            )}
          </div>

          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-2 px-4 pb-2">
              {t.quick.map((q, i) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  data-testid={`chat-quick-${i}`}
                  className="rounded-full border border-orange-900/60 px-3 py-1.5 text-xs font-semibold text-orange-400 transition-colors hover:bg-orange-600 hover:text-white"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => { e.preventDefault(); send(); }}
            className="flex items-center gap-2 border-t border-slate-800 bg-[#111827] px-3 py-3"
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t.placeholder}
              data-testid="chat-input"
              className="mw-input flex-1 !py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={busy || !text.trim()}
              data-testid="chat-send-btn"
              aria-label={t.send}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-orange-600 text-white transition-colors hover:bg-orange-500 disabled:opacity-50"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
