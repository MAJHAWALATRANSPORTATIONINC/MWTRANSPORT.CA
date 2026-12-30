import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { copyText } from "@/lib/copy";

export default function CopyButton({ value, label, copiedLabel, testid, className = "" }) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    const ok = await copyText(value);
    if (!ok) {
      toast.error(label);
      return;
    }
    setCopied(true);
    toast.success(copiedLabel || label);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      data-testid={testid}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-300 transition-colors hover:border-orange-500 hover:text-orange-400 ${className}`}
    >
      {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
      {copied ? copiedLabel || label : label}
    </button>
  );
}
