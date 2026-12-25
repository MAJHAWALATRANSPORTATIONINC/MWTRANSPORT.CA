import { useState } from "react";
import { CheckCircle2, XCircle, RotateCcw } from "lucide-react";

export default function QuizBlock({ quiz, title, desc, prefix }) {
  const [ans, setAns] = useState({});
  const [done, setDone] = useState(false);
  const total = quiz.questions.length;
  const score = quiz.questions.reduce((s, q, i) => s + (ans[i] === q.answer ? 1 : 0), 0);
  const allAnswered = Object.keys(ans).length === total;
  const passed = score >= 7;

  return (
    <div data-testid={`${prefix}-quiz`}>
      <h3 className="font-condensed text-2xl font-extrabold uppercase tracking-wide text-white">{title}</h3>
      <p className="mt-2 text-sm text-slate-400">{desc}</p>

      <div className="mt-6 space-y-5">
        {quiz.questions.map((q, i) => (
          <div key={i} className="rounded-md border border-slate-800 bg-[#0E1730] p-5">
            <p className="flex items-start gap-2 text-sm font-semibold text-white">
              {i + 1}. {q.q}
              {done && (ans[i] === q.answer
                ? <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-400" />
                : <XCircle size={17} className="mt-0.5 shrink-0 text-red-400" />)}
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {q.options.map((o, j) => {
                let cls = "border-slate-700 text-slate-300 hover:border-slate-500";
                if (done && j === q.answer) cls = "border-emerald-600 bg-emerald-950/40 text-emerald-300";
                else if (done && ans[i] === j) cls = "border-red-700 bg-red-950/40 text-red-300";
                else if (ans[i] === j) cls = "border-orange-500 bg-orange-600/10 text-orange-300";
                return (
                  <button
                    key={j}
                    type="button"
                    disabled={done}
                    onClick={() => setAns({ ...ans, [i]: j })}
                    data-testid={`${prefix}-q${i}-opt${j}`}
                    className={`rounded border px-3 py-2 text-left text-sm transition-colors ${cls} disabled:cursor-default`}
                  >
                    {o}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {done ? (
        <div className={`mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border p-5 ${passed ? "border-emerald-900/60 bg-[#0F1D17]" : "border-orange-900/60 bg-orange-950/20"}`} data-testid={`${prefix}-score`}>
          <p className="font-condensed text-xl font-bold uppercase text-white">
            {quiz.scoreLabel} <span className={passed ? "text-emerald-400" : "text-orange-400"}>{score}/{total}</span>
            <span className="ml-3 text-sm font-semibold normal-case text-slate-300">{passed ? quiz.pass : quiz.fail}</span>
          </p>
          <button
            type="button"
            onClick={() => { setAns({}); setDone(false); }}
            data-testid={`${prefix}-retake`}
            className="font-condensed flex items-center gap-2 rounded-md border border-slate-700 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-300 transition-colors hover:border-orange-500 hover:text-orange-400"
          >
            <RotateCcw size={14} /> {quiz.retake}
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={!allAnswered}
          onClick={() => setDone(true)}
          data-testid={`${prefix}-submit`}
          className="font-condensed mt-6 w-full rounded-md bg-orange-600 py-4 text-base font-bold uppercase tracking-wider text-white transition-all hover:bg-orange-500 disabled:opacity-50"
        >
          {quiz.submit}
        </button>
      )}
    </div>
  );
}
