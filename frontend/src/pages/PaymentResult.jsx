import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import axios from "axios";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { API } from "@/data/site";
import { useLang } from "@/i18n";

export default function PaymentResult() {
  const [params] = useSearchParams();
  const { d } = useLang();
  const p = d.payPage;
  const sessionId = params.get("session_id");
  const [result, setResult] = useState(null);
  const isCancel = window.location.pathname.includes("cancel");

  useEffect(() => {
    if (!sessionId || isCancel) return;
    let tries = 0;
    const poll = async () => {
      try {
        const { data } = await axios.get(`${API}/payments/status/${sessionId}`);
        if (data.payment_status === "paid" || tries >= 10) {
          setResult(data);
        } else {
          tries += 1;
          setTimeout(poll, 2000);
        }
      } catch {
        setResult({ payment_status: "error" });
      }
    };
    poll();
  }, [sessionId, isCancel]);

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center" data-testid="payment-result">
      {isCancel ? (
        <>
          <XCircle size={52} className="text-orange-500" />
          <h1 className="font-condensed mt-5 text-4xl font-extrabold uppercase text-white">{p.cancelled}</h1>
          <p className="mt-3 text-sm text-slate-400">{p.cancelledText}</p>
          <Link to="/pay" data-testid="payment-retry-link" className="font-condensed mt-8 rounded-md bg-orange-600 px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-white hover:bg-orange-500">
            {p.tryAgain}
          </Link>
        </>
      ) : !result ? (
        <>
          <Loader2 size={44} className="animate-spin text-orange-500" />
          <p className="mt-4 text-sm text-slate-400" data-testid="payment-confirming">{p.confirming}</p>
        </>
      ) : result.payment_status === "paid" ? (
        <>
          <CheckCircle2 size={52} className="text-emerald-500" />
          <h1 className="font-condensed mt-5 text-4xl font-extrabold uppercase text-white">{p.paid}</h1>
          <p className="mt-3 text-sm text-slate-300" data-testid="payment-paid-detail">
            {p.invoiceNumber}: <span className="font-semibold text-white">{result.invoice_number}</span> · ${Number(result.amount).toLocaleString("en-CA", { minimumFractionDigits: 2 })} CAD
          </p>
          <p className="mt-4 max-w-sm text-sm text-slate-400">{p.paidText}</p>
        </>
      ) : (
        <>
          <XCircle size={52} className="text-orange-500" />
          <h1 className="font-condensed mt-5 text-4xl font-extrabold uppercase text-white">{p.notConfirmed}</h1>
          <p className="mt-3 text-sm text-slate-400">{p.notConfirmedText}</p>
        </>
      )}
    </div>
  );
}
