import { FileDown } from "lucide-react";
import { SITE } from "@/data/site";
import { buildMailto } from "@/lib/copy";
import { useLang } from "@/i18n";

export default function CarrierPacket() {
  const { d } = useLang();
  const href = buildMailto(
    SITE.email,
    d.packet.mailSubject,
    d.packet.mailBody,
  );
  return (
    <div className="rounded-lg border border-slate-800 bg-[#0E1730]/80 p-7" data-testid="carrier-packet-card">
      <p className="font-mono-accent text-[10px] uppercase tracking-[0.3em] text-orange-500">{d.packet.eyebrow}</p>
      <h3 className="font-condensed mt-3 text-2xl font-extrabold uppercase text-white">{d.packet.title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-slate-400">{d.packet.text}</p>
      <a
        href={href}
        data-testid="carrier-packet-download-btn"
        className="font-condensed mt-5 inline-flex items-center gap-2 rounded-md bg-orange-600 px-5 py-3 text-sm font-bold uppercase tracking-wider text-white transition-all hover:-translate-y-0.5 hover:bg-orange-500"
      >
        <FileDown size={16} /> {d.packet.button}
      </a>
    </div>
  );
}
