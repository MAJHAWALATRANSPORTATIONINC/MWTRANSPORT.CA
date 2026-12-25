import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { en } from "./en";
import { fr } from "./fr";
import { legalEn } from "./legal-en";
import { legalFr } from "./legal-fr";

const mergeDeep = (base, over) => {
  if (Array.isArray(base) || Array.isArray(over)) return over ?? base;
  if (base && over && typeof base === "object" && typeof over === "object") {
    const out = { ...base };
    for (const k of Object.keys(over)) out[k] = k in base ? mergeDeep(base[k], over[k]) : over[k];
    return out;
  }
  return over ?? base;
};

const enFull = { ...en, ...legalEn };
const frFull = mergeDeep(enFull, { ...fr, ...legalFr });

const LangCtx = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(() => {
    try {
      return localStorage.getItem("mw-lang") || "en";
    } catch {
      return "en";
    }
  });

  const setLang = (l) => {
    try {
      localStorage.setItem("mw-lang", l);
    } catch {}
    setLangState(l);
  };

  useEffect(() => {
    document.documentElement.lang = lang === "fr" ? "fr-CA" : "en";
  }, [lang]);

  const value = useMemo(
    () => ({ lang, setLang, d: lang === "fr" ? frFull : enFull }),
    [lang],
  );

  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>;
};

export const useLang = () => useContext(LangCtx);

export const LangToggle = ({ className = "" }) => {
  const { lang, setLang } = useLang();
  return (
    <div className={`flex items-center overflow-hidden rounded-md border border-slate-700 ${className}`} data-testid="lang-toggle">
      {["en", "fr"].map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          data-testid={`lang-${l}-btn`}
          className={`font-mono-accent px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors ${
            lang === l ? "bg-orange-600 text-white" : "text-slate-400 hover:text-white"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
};
