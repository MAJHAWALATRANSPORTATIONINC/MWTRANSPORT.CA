import { useState } from "react";
import axios from "axios";
import { CheckCircle2, Loader2, Upload, FileText, X } from "lucide-react";
import { toast } from "sonner";
import { Field } from "@/components/FormField";
import { API } from "@/data/site";
import { compressImageFile } from "@/lib/driverMedia";
import { newId, saveHistory } from "@/lib/driverStore";
import { useLang } from "@/i18n";

function FileField({ label, kind, value, onDone, onClear, testid }) {
  const p = useLang().d.applyPage;
  const [progress, setProgress] = useState(null);

  const pick = async (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return;
    setProgress(0);
    try {
      const file = await compressImageFile(picked);
      const fd = new FormData();
      fd.append("file", file);
      const { data } = await axios.post(`${API}/careers/upload`, fd, {
        onUploadProgress: (ev) => setProgress(Math.round((ev.loaded / (ev.total || ev.loaded)) * 100)),
      });
      onDone(kind, data.file_id, data.filename);
    } catch {
      toast.error(p.error);
      setProgress(null);
    }
  };

  return (
    <Field label={label}>
      {value ? (
        <div className="flex items-center justify-between gap-3 rounded-md border border-emerald-900/60 bg-[#0F1D17] px-4 py-3" data-testid={`${testid}-done`}>
          <span className="flex items-center gap-2 text-sm text-emerald-400"><FileText size={16} />{value.filename}</span>
          <button type="button" onClick={() => onClear(kind)} className="text-slate-500 hover:text-red-400" data-testid={`${testid}-remove`}><X size={16} /></button>
        </div>
      ) : (
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-slate-700 bg-[#0E1730] px-4 py-3 text-sm text-slate-300 transition-colors hover:border-orange-500 hover:text-orange-400" data-testid={testid}>
          {progress === null ? <Upload size={16} /> : <Loader2 size={16} className="animate-spin" />}
          {progress === null ? p.common.upload : `${p.common.uploading} ${progress}%`}
          <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx" className="hidden" onChange={pick} disabled={progress !== null} />
        </label>
      )}
    </Field>
  );
}

export default function ApplicationForm({ role }) {
  const { d } = useLang();
  const p = d.applyPage;
  const [basic, setBasic] = useState({ name: "", phone: "", email: "", city: "" });
  const [answers, setAnswers] = useState({});
  const [quiz, setQuiz] = useState({});
  const [files, setFiles] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [agreed, setAgreed] = useState(false);
  const [agreementError, setAgreementError] = useState(false);

  const questions = role === "driver" ? p.driverQuestions : p.roleQuestions[role];
  const setA = (id, v) => setAnswers((a) => ({ ...a, [id]: v }));
  const onFile = (kind, file_id, filename) => setFiles((f) => ({ ...f, [kind]: { file_id, filename } }));
  const onClear = (kind) => setFiles((f) => { const n = { ...f }; delete n[kind]; return n; });
  const quizScore = p.quiz.questions.reduce((s, q, i) => s + (quiz[i] === q.answer ? 1 : 0), 0);
  const EXP_FIELDS = [
    ["employer", p.exp.employer], ["position", p.exp.position], ["years", p.exp.years], ["reason", p.exp.reason],
  ];

  const submit = async (e) => {
    e.preventDefault();
    if (!agreed) {
      setAgreementError(true);
      return;
    }
    setAgreementError(false);
    setLoading(true);
    try {
      const isDriver = role === "driver";
      const qLabels = {};
      [...p.driverQuestions, ...Object.values(p.roleQuestions).flat()].forEach((q) => { qLabels[q.id] = q.q; });
      [1, 2].forEach((n) => EXP_FIELDS.forEach(([k, lbl]) => {
        qLabels[`exp${n}_${k}`] = `${n === 1 ? p.exp.entry1 : p.exp.entry2} — ${lbl}`;
      }));
      const labeledAnswers = Object.fromEntries(Object.entries(answers).map(([k, v]) => {
        const base = k.endsWith("_details") ? `${qLabels[k.replace("_details", "")] || k} — details` : (qLabels[k] || k);
        return [base, v];
      }));
      const payload = {
        role,
        ...basic,
        answers: labeledAnswers,
        quiz_score: isDriver ? quizScore : null,
        quiz_total: isDriver ? p.quiz.questions.length : null,
        files: Object.fromEntries(Object.entries(files).map(([k, v]) => [k, v.file_id])),
        agreement: true,
        agreement_at: new Date().toISOString(),
      };
      const historyId = newId();
      const summary = `${role} application\n${basic.name}\n${basic.phone}\n${basic.email}`;
      await saveHistory({
        id: historyId,
        type: "application",
        subject: `Application - ${role} - ${basic.name}`,
        status: "saved",
        createdAt: new Date().toISOString(),
        payload,
        summary,
        searchText: `${basic.name} ${role}`,
      });
      try {
        const { data } = await axios.post(`${API}/careers`, payload, { timeout: 45000 });
        await saveHistory({
          id: historyId,
          type: "application",
          subject: `Application - ${role} - ${basic.name}`,
          status: "sent",
          sentAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          payload,
          summary: `${summary}\nRef: ${data.id}`,
          sendResult: data,
          searchText: `${basic.name} ${role} ${data.id}`,
        });
        setResult({ ref: data.id, score: isDriver ? quizScore : null, total: p.quiz.questions.length });
      } catch (error) {
        await saveHistory({
          id: historyId,
          type: "application",
          subject: `Application - ${role} - ${basic.name}`,
          status: "failed",
          createdAt: new Date().toISOString(),
          payload,
          summary,
          sendResult: { ok: false, error: error?.message || "send-failed" },
          searchText: `${basic.name} ${role}`,
        });
        throw error;
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      toast.error(p.error);
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-lg border border-emerald-900/60 bg-[#0F1D17] p-10 text-center" data-testid="apply-success">
        <CheckCircle2 size={48} className="text-emerald-500" />
        <h2 className="font-condensed mt-5 text-3xl font-extrabold uppercase text-white">{p.success.title}</h2>
        <p className="mt-3 text-sm text-slate-300">
          {p.success.refLabel} <span className="font-mono-accent font-semibold text-emerald-400">{result.ref}</span>
        </p>
        {result.score !== null && (
          <p className="mt-2 text-sm text-slate-300" data-testid="apply-quiz-score">
            {p.success.scoreLabel} <span className="font-mono-accent font-semibold text-orange-400">{result.score}/{result.total}</span>
          </p>
        )}
        <p className="mt-4 max-w-sm text-sm text-slate-400">{p.success.thanks}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="overflow-x-hidden rounded-lg border border-slate-800 bg-[#111827] p-4 sm:p-8" data-testid="apply-form">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={p.common.name} required>
          <input required className="mw-input" data-testid="apply-name-input" value={basic.name} onChange={(e) => setBasic({ ...basic, name: e.target.value })} />
        </Field>
        <Field label={p.common.phone} required>
          <input required type="tel" className="mw-input" data-testid="apply-phone-input" value={basic.phone} onChange={(e) => setBasic({ ...basic, phone: e.target.value })} />
        </Field>
        <Field label={p.common.email} required>
          <input required type="email" className="mw-input" data-testid="apply-email-input" value={basic.email} onChange={(e) => setBasic({ ...basic, email: e.target.value })} />
        </Field>
        <Field label={p.common.city}>
          <input className="mw-input" data-testid="apply-city-input" value={basic.city} onChange={(e) => setBasic({ ...basic, city: e.target.value })} />
        </Field>
        <div className="sm:col-span-2 grid gap-5 sm:grid-cols-2">
          <FileField label={p.common.resume} kind="resume" value={files.resume} onDone={onFile} onClear={onClear} testid="apply-resume-upload" />
          <FileField label={p.common.jobLetterFile} kind="jobletter" value={files.jobletter} onDone={onFile} onClear={onClear} testid="apply-jobletter-upload" />
        </div>
      </div>

      <h3 className="font-condensed mt-10 text-xl font-bold uppercase tracking-wide text-orange-500">{p.exp.section}</h3>
      {[1, 2].map((n) => (
        <div key={n} className="mt-4 rounded-md border border-slate-800 bg-[#0E1730] p-5" data-testid={`exp-entry-${n}`}>
          <p className="font-mono-accent text-[10px] uppercase tracking-[0.2em] text-slate-500">{n === 1 ? p.exp.entry1 : p.exp.entry2}</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {EXP_FIELDS.map(([k, lbl]) => (
              <Field key={k} label={lbl} required={n === 1 && k !== "reason"}>
                <input
                  required={n === 1 && k !== "reason"}
                  className="mw-input"
                  data-testid={`exp${n}-${k}`}
                  value={answers[`exp${n}_${k}`] || ""}
                  onChange={(e) => setA(`exp${n}_${k}`, e.target.value)}
                />
              </Field>
            ))}
          </div>
        </div>
      ))}

      <h3 className="font-condensed mt-10 text-xl font-bold uppercase tracking-wide text-orange-500">
        {role === "driver" ? p.driverSection : p.roleSections[role]}
      </h3>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        {questions.map((q) => (
          <div key={q.id} className={q.type === "text" || q.details ? "sm:col-span-2" : ""}>
            <Field label={q.q} required>
              {q.type === "select" && (
                <select required className="mw-input" data-testid={`q-${q.id}`} value={answers[q.id] || ""} onChange={(e) => setA(q.id, e.target.value)}>
                  <option value="" disabled>—</option>
                  {q.options.map((o) => <option key={o}>{o}</option>)}
                </select>
              )}
              {q.type === "yesno" && (
                <select required className="mw-input" data-testid={`q-${q.id}`} value={answers[q.id] || ""} onChange={(e) => setA(q.id, e.target.value)}>
                  <option value="" disabled>—</option>
                  <option>{p.yes}</option>
                  <option>{p.no}</option>
                </select>
              )}
              {q.type === "text" && (
                <textarea required rows={2} className="mw-input resize-none" data-testid={`q-${q.id}`} value={answers[q.id] || ""} onChange={(e) => setA(q.id, e.target.value)} />
              )}
            </Field>
            {q.details && answers[q.id] === (q.detailsOn === "no" ? p.no : p.yes) && (
              <textarea required rows={2} className="mw-input mt-2 resize-none" placeholder={p.detailsPh} data-testid={`q-${q.id}-details`} value={answers[`${q.id}_details`] || ""} onChange={(e) => setA(`${q.id}_details`, e.target.value)} />
            )}
          </div>
        ))}
      </div>

      {role === "driver" && (
        <>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <FileField label={p.common.licenseFile} kind="license" value={files.license} onDone={onFile} onClear={onClear} testid="apply-license-upload" />
            <FileField label={p.common.abstractFile} kind="abstract" value={files.abstract} onDone={onFile} onClear={onClear} testid="apply-abstract-upload" />
            <FileField label={p.common.policeFile} kind="police" value={files.police} onDone={onFile} onClear={onClear} testid="apply-police-upload" />
          </div>

          <h3 className="font-condensed mt-10 text-xl font-bold uppercase tracking-wide text-orange-500">{p.quizSection}</h3>
          <p className="mt-2 text-sm text-slate-400">{p.quizDesc}</p>
          <div className="mt-5 space-y-6" data-testid="quiz-block">
            {p.quiz.questions.map((q, i) => (
              <div key={i} className="rounded-md border border-slate-800 bg-[#0E1730] p-5">
                <p className="text-sm font-semibold text-white">{i + 1}. {q.q}</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((o, j) => (
                    <label key={j} className={`flex cursor-pointer items-center gap-2 rounded border px-3 py-2 text-sm transition-colors ${
                      quiz[i] === j ? "border-orange-500 bg-orange-600/10 text-orange-300" : "border-slate-700 text-slate-300 hover:border-slate-500"
                    }`} data-testid={`quiz-q${i}-opt${j}`}>
                      <input type="radio" required name={`quiz-${i}`} className="accent-orange-500" checked={quiz[i] === j} onChange={() => setQuiz({ ...quiz, [i]: j })} />
                      {o}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <label className="mt-8 flex items-start gap-3 text-sm leading-relaxed text-slate-300" data-testid="apply-agreement">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => {
            setAgreed(e.target.checked);
            if (e.target.checked) setAgreementError(false);
          }}
          data-testid="apply-agreement-checkbox"
          className="mt-1 h-4 w-4 shrink-0 accent-orange-600"
        />
        <span>
          {p.agreementBefore}
          <a
            href="/terms"
            target="_blank"
            rel="noopener noreferrer"
            data-testid="apply-agreement-terms-link"
            className="font-semibold text-orange-400 underline underline-offset-2 hover:text-orange-300"
          >
            {p.agreementTerms}
          </a>
          {p.agreementMiddle}
          <a
            href="/privacy"
            target="_blank"
            rel="noopener noreferrer"
            data-testid="apply-agreement-privacy-link"
            className="font-semibold text-orange-400 underline underline-offset-2 hover:text-orange-300"
          >
            {p.agreementPrivacy}
          </a>
          {p.agreementAfter}
        </span>
      </label>
      {agreementError && (
        <p className="mt-2 text-sm text-orange-400" data-testid="apply-agreement-error" role="alert">
          {p.agreementError}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        data-testid="apply-submit-btn"
        className="font-condensed mt-8 flex w-full items-center justify-center gap-2 rounded-md bg-orange-600 py-4 text-base font-bold uppercase tracking-wider text-white transition-all hover:bg-orange-500 disabled:opacity-60"
      >
        {loading && <Loader2 size={18} className="animate-spin" />}
        {loading ? p.submitting : p.submit}
      </button>
    </form>
  );
}
