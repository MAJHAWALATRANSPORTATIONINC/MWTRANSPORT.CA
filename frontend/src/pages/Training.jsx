import { useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Download,
  ExternalLink,
  Mail,
  Printer,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import PageHero from "@/components/PageHero";
import SafetyVideo from "@/components/SafetyVideo";
import { safetyVideoForChapter } from "@/data/safetyVideos";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { IMAGES, SITE } from "@/data/site";
import curriculumEn from "@/data/curriculum.json";
import curriculumFr from "@/data/curriculum-fr.json";
import { useLang } from "@/i18n";
import { trainingUi as uiEn } from "@/i18n/training-en";
import { trainingUi as uiFr } from "@/i18n/training-fr";
import {
  CHAPTER_COUNT,
  CHAPTER_TRACK,
  PASS_MARK,
  QUESTIONS_PER_CHAPTER,
  addChapterTime,
  allChaptersPassed,
  bestScore,
  buildComplianceCsv,
  chapterPassed,
  chapterRecord,
  chapterStatus,
  clearProgress,
  downloadTextFile,
  emptyProgress,
  ensureChapter,
  formatDuration,
  loadProgress,
  markChapterReviewed,
  overallScore,
  passedCount,
  recordAttempt,
  refresherExpiry,
  saveProgress,
  totalTimeSpentMs,
} from "@/lib/trainingProgress";

const trackClass = (track) =>
  track === "gold" ? "bg-amber-500/15 text-amber-300 border-amber-700/60" : "bg-slate-500/15 text-slate-200 border-slate-600";

function TrackBadge({ ui, number }) {
  const track = CHAPTER_TRACK[number];
  return (
    <span
      className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${trackClass(track)}`}
      data-testid={`chapter-track-${number}`}
    >
      {ui.tracks[track]}
    </span>
  );
}

function FlowSteps({ ui, active }) {
  const steps = [
    ["tell", ui.flow.tell],
    ["show", ui.flow.show],
    ["practice", ui.flow.practice],
    ["test", ui.flow.test],
  ];
  return (
    <ol className="mt-4 flex flex-wrap gap-2" data-testid="chapter-flow">
      {steps.map(([key, label], i) => (
        <li
          key={key}
          className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
            active === key ? "border-orange-500 bg-orange-600/15 text-orange-300" : "border-slate-700 text-slate-400"
          }`}
        >
          {i + 1}. {label}
        </li>
      ))}
    </ol>
  );
}

const statusLabel = (ui, status, score) => {
  if (status === "passed") return `${ui.stepper.passed} ${score}/${QUESTIONS_PER_CHAPTER}`;
  if (status === "needsReview") return ui.stepper.needsReview;
  if (status === "inProgress") return ui.stepper.inProgress;
  return ui.stepper.notStarted;
};

const statusClass = (status) => {
  if (status === "passed") return "bg-emerald-950/50 text-emerald-300";
  if (status === "needsReview" || status === "inProgress") return "bg-orange-950/40 text-orange-300";
  return "bg-slate-800 text-slate-300";
};

function ChapterLesson({ chapter, ui, onStartQuiz, quizAvailable, reviewRequired }) {
  return (
    <div data-testid={`chapter-lesson-${chapter.number}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">
            {ui.reader.chapter} {chapter.number} · {ui.reader.readingTime} {chapter.estimatedMinutes} min
          </p>
          <h2 className="font-condensed mt-2 text-3xl font-extrabold uppercase tracking-wide text-white">{chapter.title}</h2>
          <div className="mt-3">
            <TrackBadge ui={ui} number={chapter.number} />
          </div>
          <FlowSteps ui={ui} active="tell" />
        </div>
      </div>
      {reviewRequired && (
        <div className="mt-5 rounded-md border border-orange-800/60 bg-orange-950/20 p-4 text-sm text-orange-200" data-testid="review-required-banner">
          <p className="font-semibold">{ui.quiz.reviewRequiredTitle}</p>
          <p className="mt-1 text-orange-100/80">{ui.quiz.reviewRequiredBody}</p>
        </div>
      )}

      <div className="mt-6 rounded-md border border-slate-800 bg-[#0E1730] p-5">
        <h3 className="font-condensed text-sm font-bold uppercase tracking-[0.18em] text-orange-400">{ui.reader.citations}</h3>
        <ul className="mt-3 space-y-2">
          {chapter.regulatoryBasis.map((c) => (
            <li key={c} className="flex items-start gap-2 text-sm leading-relaxed text-slate-300">
              <ShieldCheck size={15} className="mt-0.5 shrink-0 text-orange-500" /> {c}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6">
        <h3 className="font-condensed text-lg font-bold uppercase tracking-wide text-white">{ui.reader.objectives}</h3>
        <ul className="mt-3 space-y-2">
          {chapter.objectives.map((o) => (
            <li key={o} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" /> {o}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 space-y-7">
        {chapter.sections.map((section) => (
          <section key={section.heading}>
            <h3 className="font-condensed text-lg font-bold uppercase tracking-wide text-white">{section.heading}</h3>
            {section.content && <p className="mt-3 text-sm leading-relaxed text-slate-300">{section.content}</p>}
            {section.bullets && (
              <ul className="mt-3 space-y-2">
                {section.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" /> {b}
                  </li>
                ))}
              </ul>
            )}
            {section.table && (
              <div className="mt-4 overflow-x-auto rounded-md border border-slate-800">
                <table className="min-w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#0E1730] text-slate-200">
                    <tr>
                      {section.table.columns.map((col) => (
                        <th key={col} className="px-3 py-2.5 font-semibold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row) => (
                      <tr key={row[0]} className="border-t border-slate-800 align-top text-slate-300">
                        {row.map((cell, i) => (
                          <td key={`${row[0]}-${i}`} className="px-3 py-2.5 leading-relaxed">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}
      </div>

      <FlowSteps ui={ui} active="show" />

      <div className="mt-6 rounded-md border border-slate-800 bg-[#0E1730] p-5">
        <h3 className="font-condensed flex items-center gap-2 text-lg font-bold uppercase tracking-wide text-white">
          <ClipboardCheck size={18} className="text-orange-500" /> {ui.reader.checklist}
        </h3>
        <ul className="mt-4 space-y-2">
          {chapter.checklist.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300">
              <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-orange-500" /> {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 rounded-md border border-orange-900/40 bg-[#0E1730] p-5">
        <h3 className="font-condensed text-lg font-bold uppercase tracking-wide text-white">{ui.reader.takeaways}</h3>
        <ul className="mt-4 space-y-2">
          {chapter.keyTakeaways.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" /> {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6">
        <h3 className="font-condensed text-lg font-bold uppercase tracking-wide text-white">{ui.reader.sources}</h3>
        <ul className="mt-3 space-y-2">
          {chapter.sources.map((src) => (
            <li key={src.url}>
              <a
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-2 text-sm text-orange-400 transition-colors hover:text-orange-300"
              >
                <ExternalLink size={14} className="mt-0.5 shrink-0" /> {src.title}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8 rounded-md border border-orange-800/50 bg-[#0E1730] p-5" data-testid={`practice-box-${chapter.number}`}>
        <FlowSteps ui={ui} active="practice" />
        <h3 className="font-condensed mt-4 text-lg font-bold uppercase tracking-wide text-white">{ui.practice.title}</h3>
        <p className="mt-2 text-sm text-slate-400">{ui.practice.lead}</p>
        <p className="mt-3 text-sm leading-relaxed text-slate-200">{ui.practice.items[chapter.number]}</p>
      </div>

      {safetyVideoForChapter(chapter.number) ? (
        <div className="mt-8">
          <SafetyVideo video={safetyVideoForChapter(chapter.number)} testid={`chapter-video-${chapter.number}`} />
        </div>
      ) : null}

      <FlowSteps ui={ui} active="test" />
      <button
        type="button"
        onClick={onStartQuiz}
        data-testid={`start-quiz-${chapter.number}`}
        className="font-condensed mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-orange-600 py-4 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-orange-500"
      >
        {quizAvailable ? ui.reader.reviewQuiz : ui.reader.startQuiz} <ChevronRight size={16} />
      </button>
    </div>
  );
}

function ChapterQuiz({ chapter, ui, record, onSubmit, onContinue, continueLabel, onBack, onReviewRequired }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);

  const allAnswered = chapter.quiz.every((_, i) => answers[i] !== undefined);
  const score = result?.score ?? 0;
  const passed = Boolean(result?.passed);
  const chapterAlreadyPassed = Boolean(record?.passed);
  const mustReview = Boolean(record?.needsReviewBeforeRetry) && !passed;

  const submit = () => {
    if (!allAnswered) return;
    const nextScore = chapter.quiz.reduce((s, q, i) => s + (answers[i] === q.answer ? 1 : 0), 0);
    const next = { score: nextScore, passed: nextScore >= PASS_MARK, answers: { ...answers } };
    setResult(next);
    setSubmitted(true);
    onSubmit(answers, nextScore);
  };

  const retake = () => {
    setAnswers({});
    setSubmitted(false);
    setResult(null);
  };

  return (
    <div data-testid={`chapter-quiz-${chapter.number}`}>
      <button type="button" onClick={onBack} className="text-sm text-orange-400 hover:text-orange-300" data-testid="back-to-lesson">
        ← {ui.reader.backToLesson}
      </button>
      <h2 className="font-condensed mt-4 text-2xl font-extrabold uppercase tracking-wide text-white">{ui.quiz.title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">{ui.quiz.desc}</p>
      {record?.attempts?.length ? (
        <p className="font-mono-accent mt-2 text-[10px] uppercase tracking-[0.2em] text-slate-500">
          {ui.quiz.attempt} {record.attempts.length}
        </p>
      ) : null}

      <div className="mt-6 space-y-5">
        {chapter.quiz.map((q, i) => {
          const chosen = submitted ? result?.answers?.[i] : answers[i];
          const correct = chosen === q.answer;
          return (
            <div key={q.id} className="rounded-md border border-slate-800 bg-[#0E1730] p-5" data-testid={`quiz-q-${q.id}`}>
              <p className="flex items-start gap-2 text-sm font-semibold text-white">
                {i + 1}. {q.q}
                {submitted &&
                  (correct ? (
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-400" />
                  ) : (
                    <XCircle size={17} className="mt-0.5 shrink-0 text-red-400" />
                  ))}
              </p>
              <div className="mt-3 grid gap-2">
                {q.options.map((opt, j) => {
                  let cls = "border-slate-700 text-slate-300 hover:border-slate-500";
                  if (submitted && j === q.answer) cls = "border-emerald-600 bg-emerald-950/40 text-emerald-300";
                  else if (submitted && chosen === j) cls = "border-red-700 bg-red-950/40 text-red-300";
                  else if (!submitted && answers[i] === j) cls = "border-orange-500 bg-orange-600/10 text-orange-300";
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers({ ...answers, [i]: j })}
                      data-testid={`quiz-${q.id}-opt${j}`}
                      className={`rounded border px-3 py-2 text-left text-sm transition-colors ${cls} disabled:cursor-default`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <div className="mt-4 space-y-1.5 rounded border border-slate-800 bg-[#111827] p-3 text-sm" data-testid={`quiz-feedback-${q.id}`}>
                  <p className="text-slate-300">
                    <span className="font-semibold text-white">{ui.quiz.yourAnswer}:</span> {q.options[chosen] ?? "—"}
                  </p>
                  <p className="text-emerald-300">
                    <span className="font-semibold">{ui.quiz.correctAnswer}:</span> {q.options[q.answer]}
                  </p>
                  <p className="text-slate-400">
                    <span className="font-semibold text-slate-200">{ui.quiz.reference}:</span> {q.reference}
                  </p>
                  <p className="leading-relaxed text-slate-300">
                    <span className="font-semibold text-slate-200">{ui.quiz.explanation}:</span> {q.explanation}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {submitted ? (
        <div
          className={`mt-6 rounded-lg border p-5 ${passed ? "border-emerald-900/60 bg-[#0F1D17]" : "border-orange-900/60 bg-orange-950/20"}`}
          data-testid="quiz-result"
        >
          <p className="font-condensed text-xl font-bold uppercase text-white">
            {ui.quiz.scoreLabel}{" "}
            <span className={passed ? "text-emerald-400" : "text-orange-400"}>
              {score}/{QUESTIONS_PER_CHAPTER}
            </span>
            <span className="ml-3 text-sm font-semibold normal-case text-slate-300">{passed ? ui.quiz.pass : ui.quiz.fail}</span>
          </p>
          {mustReview && (
            <div className="mt-4 rounded-md border border-orange-800/60 bg-orange-950/20 p-4 text-sm text-orange-100" data-testid="quiz-review-required">
              <p className="font-semibold">{ui.quiz.reviewRequiredTitle}</p>
              <p className="mt-1 text-orange-100/80">{ui.quiz.reviewRequiredBody}</p>
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            {mustReview ? (
              <button
                type="button"
                onClick={onReviewRequired}
                data-testid="quiz-review-chapter"
                className="font-condensed flex items-center gap-2 rounded-md bg-orange-600 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-orange-500"
              >
                {ui.quiz.reviewChapter}
              </button>
            ) : (
              <button
                type="button"
                onClick={retake}
                data-testid="quiz-retake"
                className="font-condensed flex items-center gap-2 rounded-md border border-slate-700 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-300 transition-colors hover:border-orange-500 hover:text-orange-400"
              >
                <RotateCcw size={14} /> {ui.quiz.retake}
              </button>
            )}
            {(passed || chapterAlreadyPassed) && (
              <button
                type="button"
                onClick={onContinue}
                data-testid="quiz-continue"
                className="font-condensed flex items-center gap-2 rounded-md bg-orange-600 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-orange-500"
              >
                {continueLabel} <ChevronRight size={14} />
              </button>
            )}
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={!allAnswered}
          onClick={submit}
          data-testid="quiz-submit"
          className="font-condensed mt-6 w-full rounded-md bg-orange-600 py-4 text-base font-bold uppercase tracking-wider text-white transition-all hover:bg-orange-500 disabled:opacity-50"
        >
          {ui.quiz.submit}
        </button>
      )}
      {!submitted && !allAnswered && <p className="mt-2 text-xs text-slate-500">{ui.quiz.unanswered}</p>}
    </div>
  );
}

function CompletionRecord({ ui, lang, progress, chapters, onChange }) {
  const unlocked = allChaptersPassed(progress);
  const [error, setError] = useState("");
  const driver = progress.driver;
  const generated = Boolean(progress.completedAt && progress.acknowledged && driver.fullName && driver.unit);
  const scores = chapters.map((ch) => bestScore(progress, ch.number) ?? 0);
  const overallAvg = scores.length ? (scores.reduce((a, b) => a + b, 0) / (CHAPTER_COUNT * QUESTIONS_PER_CHAPTER)) * 100 : 0;
  const completedAtIso = progress.completedAt;
  const completedAt = completedAtIso ? new Date(completedAtIso) : null;
  const locale = lang === "fr" ? "fr-CA" : "en-CA";

  const expiry = refresherExpiry(completedAtIso);
  const totalTime = formatDuration(totalTimeSpentMs(progress), lang);

  const mailto = useMemo(() => {
    const expiryText = expiry ? expiry.toLocaleDateString(locale) : "";
    const lines = [
      `${ui.cert.recordTitle}`,
      `${ui.cert.carrier}`,
      `${ui.cert.driver}: ${driver.fullName}`,
      `${ui.cert.unitLabel}: ${driver.unit}`,
      `${ui.cert.employee}: ${driver.employeeId || ui.cert.notProvided}`,
      `${ui.cert.completed}: ${completedAtIso ? new Date(completedAtIso).toLocaleString(locale) : ""}`,
      `${ui.cert.expiry}: ${expiryText}`,
      `${ui.cert.timeSpent}: ${totalTime}`,
      `${ui.cert.language}: ${lang === "fr" ? "FR" : "EN"}`,
      "",
      ...chapters.map((ch, i) => `${ch.number}. ${ch.title}: ${scores[i]}/${QUESTIONS_PER_CHAPTER}`),
      "",
      `${ui.cert.overall}: ${overallAvg.toFixed(0)}%`,
    ];
    const subject = `${ui.cert.emailSubject} — ${driver.fullName} — ${ui.cert.unitLabel} ${driver.unit}`;
    return `mailto:${SITE.safetyEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
  }, [ui, driver, completedAtIso, locale, lang, chapters, scores, overallAvg, expiry, totalTime]);

  const downloadCsv = () => {
    const csv = buildComplianceCsv({ progress, chapters, lang, driver, completedAtIso });
    const stamp = (completedAtIso || new Date().toISOString()).slice(0, 10);
    downloadTextFile(`mw-training-${driver.unit || "unit"}-${stamp}.csv`, csv);
  };

  if (!unlocked) {
    return (
      <div className="rounded-lg border border-slate-800 bg-[#111827] p-7" data-testid="certificate-locked">
        <Award className="text-orange-500" size={28} />
        <h2 className="font-condensed mt-4 text-2xl font-extrabold uppercase tracking-wide text-white">{ui.cert.title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">{ui.reader.lockedCertificate}</p>
      </div>
    );
  }

  const generate = () => {
    if (!driver.fullName.trim() || !driver.unit.trim() || !progress.acknowledged) {
      setError(ui.cert.missing);
      return;
    }
    setError("");
    onChange({ ...progress, completedAt: new Date().toISOString() });
  };

  return (
    <div data-testid="certificate-panel">
      <div className="no-print rounded-lg border border-slate-800 bg-[#111827] p-6 sm:p-8">
        <h2 className="font-condensed text-2xl font-extrabold uppercase tracking-wide text-white">{ui.cert.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">{ui.cert.intro}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm text-slate-300">
            {ui.cert.fullName}
            <input
              className="mw-input mt-2"
              value={driver.fullName}
              onChange={(e) => onChange({ ...progress, driver: { ...driver, fullName: e.target.value } })}
              data-testid="cert-full-name"
            />
          </label>
          <label className="block text-sm text-slate-300">
            {ui.cert.employeeId}
            <input
              className="mw-input mt-2"
              value={driver.employeeId}
              onChange={(e) => onChange({ ...progress, driver: { ...driver, employeeId: e.target.value } })}
              data-testid="cert-employee-id"
            />
          </label>
          <label className="block text-sm text-slate-300 sm:col-span-2">
            {ui.cert.unit}
            <input
              className="mw-input mt-2"
              value={driver.unit}
              onChange={(e) => onChange({ ...progress, driver: { ...driver, unit: e.target.value } })}
              data-testid="cert-unit"
            />
          </label>
        </div>
        <label className="mt-5 flex items-start gap-3 text-sm leading-relaxed text-slate-300">
          <Checkbox
            checked={progress.acknowledged}
            onCheckedChange={(v) => onChange({ ...progress, acknowledged: Boolean(v) })}
            data-testid="cert-ack"
            className="mt-1 border-orange-500 data-[state=checked]:bg-orange-600"
          />
          <span>
            <span className="font-semibold text-white">{ui.cert.ackLabel}.</span> {ui.cert.ackText}
          </span>
        </label>
        {error && <p className="mt-3 text-sm text-orange-400">{error}</p>}
        <button
          type="button"
          onClick={generate}
          data-testid="cert-generate"
          className="font-condensed mt-6 w-full rounded-md bg-orange-600 py-3.5 text-sm font-bold uppercase tracking-wider text-white hover:bg-orange-500"
        >
          {ui.cert.generate}
        </button>
      </div>

      {generated && (
        <div className="mt-8">
          <div className="no-print mb-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              data-testid="cert-print"
              className="font-condensed inline-flex items-center gap-2 rounded-md bg-orange-600 px-5 py-3 text-sm font-bold uppercase tracking-wider text-white hover:bg-orange-500"
            >
              <Printer size={16} /> {ui.cert.print}
            </button>
            <a
              href={mailto}
              data-testid="cert-email"
              className="font-condensed inline-flex items-center gap-2 rounded-md border border-orange-700 px-5 py-3 text-sm font-bold uppercase tracking-wider text-orange-400 hover:bg-orange-600 hover:text-white"
            >
              <Mail size={16} /> {ui.cert.email}
            </a>
            <button
              type="button"
              onClick={downloadCsv}
              data-testid="cert-csv"
              className="font-condensed inline-flex items-center gap-2 rounded-md border border-slate-600 px-5 py-3 text-sm font-bold uppercase tracking-wider text-slate-200 hover:border-orange-500 hover:text-orange-400"
            >
              <Download size={16} /> {ui.cert.csv}
            </button>
          </div>

          <article
            id="training-certificate"
            data-testid="training-certificate"
            className="training-certificate rounded-lg border border-slate-700 bg-white p-8 text-slate-900 shadow-xl"
          >
            <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-700">{ui.cert.carrier}</p>
            <h2 className="font-condensed mt-2 text-3xl font-black uppercase leading-none text-slate-950">{ui.cert.recordTitle}</h2>
            <p className="mt-2 text-sm text-slate-700">{ui.cert.program}</p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {ui.cert.usdot} {SITE.usdot} · {ui.cert.mc} {SITE.mc}
            </p>
            <div className="mt-6 grid gap-2 text-sm sm:grid-cols-2">
              <p>
                <span className="font-semibold">{ui.cert.driver}:</span> {driver.fullName}
              </p>
              <p>
                <span className="font-semibold">{ui.cert.unitLabel}:</span> {driver.unit}
              </p>
              <p>
                <span className="font-semibold">{ui.cert.employee}:</span> {driver.employeeId || ui.cert.notProvided}
              </p>
              <p>
                <span className="font-semibold">{ui.cert.completed}:</span> {completedAt?.toLocaleString(locale)}
              </p>
              <p>
                <span className="font-semibold">{ui.cert.expiry}:</span> {expiry?.toLocaleDateString(locale)}
              </p>
              <p>
                <span className="font-semibold">{ui.cert.timeSpent}:</span> {totalTime}
              </p>
              <p>
                <span className="font-semibold">{ui.cert.language}:</span> {lang === "fr" ? "Français (Canada)" : "English"}
              </p>
            </div>
            <table className="mt-6 w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-300">
                  <th className="py-2 pr-3">{ui.cert.chapterCol}</th>
                  <th className="py-2 pr-3">{ui.cert.trackCol}</th>
                  <th className="py-2 pr-3">{ui.cert.scoreCol}</th>
                  <th className="py-2 pr-3">{ui.cert.attemptsCol}</th>
                  <th className="py-2">{ui.cert.timeCol}</th>
                </tr>
              </thead>
              <tbody>
                {chapters.map((ch) => {
                  const rec = chapterRecord(progress, ch.number);
                  return (
                    <tr key={ch.id} className="border-b border-slate-200">
                      <td className="py-2 pr-3">
                        {ch.number}. {ch.title}
                      </td>
                      <td className="py-2 pr-3">{ui.tracks[CHAPTER_TRACK[ch.number]]}</td>
                      <td className="py-2 pr-3">
                        {bestScore(progress, ch.number)}/{QUESTIONS_PER_CHAPTER}
                      </td>
                      <td className="py-2 pr-3">{rec?.attempts?.length || 0}</td>
                      <td className="py-2">{formatDuration(rec?.timeSpentMs || 0, lang)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-4 text-sm font-semibold">
              {ui.cert.overall}: {overallAvg.toFixed(0)}%
            </p>
            <p className="mt-6 text-sm leading-relaxed text-slate-700">{ui.cert.ackText}</p>
            <div className="mt-10 grid gap-8 sm:grid-cols-2">
              <div>
                <div className="h-10 border-b border-slate-400" />
                <p className="mt-2 text-xs uppercase tracking-wider text-slate-600">{ui.cert.signature}</p>
              </div>
              <div>
                <div className="h-10 border-b border-slate-400" />
                <p className="mt-2 text-xs uppercase tracking-wider text-slate-600">{ui.cert.dateLine}</p>
              </div>
            </div>
            <p className="mt-8 text-xs leading-relaxed text-slate-500">{ui.cert.retention}</p>
          </article>

          <article
            id="training-wallet-card"
            data-testid="training-wallet-card"
            className="training-wallet-card mt-6 max-w-md rounded-lg border-2 border-slate-800 bg-white p-5 text-slate-900 shadow-xl"
          >
            <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-700">{ui.cert.carrier}</p>
            <h3 className="font-condensed mt-1 text-xl font-black uppercase text-slate-950">{ui.cert.walletTitle}</h3>
            <p className="mt-1 text-xs font-semibold text-slate-800">
              {ui.cert.usdot} {SITE.usdot} · {ui.cert.mc} {SITE.mc}
            </p>
            <div className="mt-4 space-y-1 text-sm">
              <p>
                <span className="font-semibold">{ui.cert.driver}:</span> {driver.fullName}
              </p>
              <p>
                <span className="font-semibold">{ui.cert.unitLabel}:</span> {driver.unit}
              </p>
              <p>
                <span className="font-semibold">{ui.cert.completed}:</span> {completedAt?.toLocaleDateString(locale)}
              </p>
              <p>
                <span className="font-semibold">{ui.cert.expiry}:</span> {expiry?.toLocaleDateString(locale)}
              </p>
            </div>
            <div className="mt-6">
              <div className="h-8 border-b border-slate-400" />
              <p className="mt-1 text-[10px] uppercase tracking-wider text-slate-600">{ui.cert.signature}</p>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-slate-600">{ui.cert.walletNote}</p>
          </article>
        </div>
      )}
    </div>
  );
}

export default function Training() {
  const { lang, d } = useLang();
  const ui = lang === "fr" ? uiFr : uiEn;
  const curriculum = lang === "fr" ? curriculumFr : curriculumEn;
  const chapters = curriculum.chapters;
  const [progress, setProgress] = useState(() => loadProgress());
  const [view, setView] = useState(() => loadProgress().currentView || 1);
  const [mode, setMode] = useState("lesson");
  const [resetOpen, setResetOpen] = useState(false);

  const persist = (next, nextView = view) => {
    const withView = { ...next, currentView: nextView };
    setProgress(withView);
    saveProgress(withView);
  };

  const tickRef = useRef(Date.now());

  useEffect(() => {
    saveProgress({ ...progress, currentView: view });
  }, [progress, view]);

  useEffect(() => {
    tickRef.current = Date.now();
    if (typeof view !== "number") return undefined;
    const flush = () => {
      const now = Date.now();
      const elapsed = now - tickRef.current;
      tickRef.current = now;
      if (elapsed < 1000) return;
      setProgress((prev) => {
        const next = addChapterTime(prev, view, elapsed);
        saveProgress({ ...next, currentView: view });
        return next;
      });
    };
    const id = setInterval(flush, 10000);
    const onHide = () => flush();
    window.addEventListener("beforeunload", onHide);
    return () => {
      clearInterval(id);
      window.removeEventListener("beforeunload", onHide);
      flush();
    };
  }, [view]);

  const passed = passedCount(progress);
  const scores = overallScore(progress);
  const currentChapter = typeof view === "number" ? chapters.find((c) => c.number === view) : null;

  const openChapter = (number) => {
    setView(number);
    setMode("lesson");
    persist(ensureChapter({ ...progress, started: { ...progress.started, [number]: true } }, number), number);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openCertificate = () => {
    setView("certificate");
    setMode("lesson");
    persist(progress, "certificate");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitQuiz = (answers, score) => {
    persist(recordAttempt(progress, currentChapter.number, answers, score), currentChapter.number);
  };

  const resetAll = () => {
    clearProgress();
    const fresh = emptyProgress();
    setProgress(fresh);
    setView(1);
    setMode("lesson");
    setResetOpen(false);
  };

  return (
    <div data-testid="training-page">
      <div className="no-print">
        <PageHero
          images={[IMAGES.fleetNight, IMAGES.fleetWinter, IMAGES.aiConvoy]}
          eyebrow={ui.hero.eyebrow}
          title={ui.hero.title}
          description={ui.hero.description}
        />
      </div>

      <section className="no-print mx-auto flex max-w-7xl flex-wrap gap-2 px-4 pt-6 sm:px-6" data-testid="training-tool-links">
        {[
          ["/driver-app", d.nav.driverApp],
          ["/driver/envelope", d.driverAppPage.tools.envelope],
          ["/driver/expenses", d.driverAppPage.tools.expenses],
          ["/driver/photos", d.driverAppPage.tools.photos],
          ["/driver/scan", d.driverAppPage.tools.scan],
          ["/driver/history", d.driverAppPage.tools.history],
          ["/driver/videos", d.driverAppPage.tools.videos],
          ["/careers/driver", d.driverAppPage.tools.apply],
        ].map(([to, label]) => (
          <a key={to} href={to} className="rounded-md border border-slate-700 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200">
            {label}
          </a>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="no-print rounded-lg border border-slate-800 bg-[#111827] p-5 sm:p-7" data-testid="training-dashboard">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{ui.dashboard.title}</p>
              <p className="mt-2 text-sm text-slate-400">{ui.disclaimer}</p>
              <p className="mt-2 text-sm text-slate-300" data-testid="pass-standard-note">{ui.passStandard}</p>
            </div>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              data-testid="training-reset"
              className="font-condensed rounded-md border border-slate-700 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-300 hover:border-orange-500 hover:text-orange-400"
            >
              {ui.dashboard.reset}
            </button>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-300">{ui.dashboard.chaptersPassed}</span>
                <span className="font-condensed text-lg font-bold text-white" data-testid="progress-chapters">
                  {passed} {ui.dashboard.ofChapters}
                </span>
              </div>
              <Progress value={(passed / CHAPTER_COUNT) * 100} className="mt-2 h-2.5 bg-slate-800 [&>div]:bg-orange-600" />
            </div>
            <div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-300">{ui.dashboard.overallScore}</span>
                <span className="font-condensed text-lg font-bold text-white" data-testid="progress-score">
                  {scores.possible ? `${scores.earned}/${scores.possible}` : "—"}
                </span>
              </div>
              <Progress
                value={scores.possible ? (scores.earned / scores.possible) * 100 : 0}
                className="mt-2 h-2.5 bg-slate-800 [&>div]:bg-orange-600"
              />
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="no-print rounded-lg border border-slate-800 bg-[#111827] p-4 lg:sticky lg:top-24 lg:self-start" data-testid="chapter-stepper">
            <p className="font-mono-accent px-2 text-[10px] uppercase tracking-[0.25em] text-orange-500">{ui.stepper.title}</p>
            <nav className="mt-3 space-y-1.5">
              {chapters.map((ch) => {
                const status = chapterStatus(progress, ch.number);
                const score = bestScore(progress, ch.number);
                const active = view === ch.number;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => openChapter(ch.number)}
                    data-testid={`chapter-nav-${ch.number}`}
                    className={`w-full rounded-md border px-3 py-2.5 text-left transition-colors ${
                      active ? "border-orange-600 bg-orange-600/10" : "border-transparent hover:border-slate-700 hover:bg-[#0E1730]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-condensed text-sm font-bold uppercase tracking-wide text-white">
                        {ch.number}. {ch.title}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span className="font-mono-accent text-[10px] uppercase tracking-[0.15em] text-slate-500">
                        {ch.estimatedMinutes} {ui.stepper.minutes}
                      </span>
                      <TrackBadge ui={ui} number={ch.number} />
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${statusClass(status)}`} data-testid={`chapter-status-${ch.number}`}>
                        {statusLabel(ui, status, score)}
                      </span>
                    </div>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={openCertificate}
                data-testid="chapter-nav-certificate"
                className={`mt-2 w-full rounded-md border px-3 py-2.5 text-left transition-colors ${
                  view === "certificate" ? "border-orange-600 bg-orange-600/10" : "border-slate-800 hover:border-slate-700"
                }`}
              >
                <span className="font-condensed flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-white">
                  <Award size={15} className="text-orange-500" /> {ui.stepper.certificate}
                </span>
                <span className="mt-1 block text-[11px] text-slate-400">
                  {allChaptersPassed(progress) ? ui.cert.generate : ui.stepper.certificateLocked}
                </span>
              </button>
            </nav>
          </aside>

          <div className="rounded-lg border border-slate-800 bg-[#111827] p-5 sm:p-8" data-testid="training-main">
            {view === "certificate" ? (
              <CompletionRecord ui={ui} lang={lang} progress={progress} chapters={chapters} onChange={(next) => persist(next, "certificate")} />
            ) : currentChapter && mode === "quiz" ? (
              <ChapterQuiz
                key={currentChapter.number}
                chapter={currentChapter}
                ui={ui}
                record={chapterRecord(progress, currentChapter.number)}
                onSubmit={submitQuiz}
                onBack={() => setMode("lesson")}
                onReviewRequired={() => {
                  persist(markChapterReviewed(progress, currentChapter.number), currentChapter.number);
                  setMode("lesson");
                }}
                continueLabel={currentChapter.number < CHAPTER_COUNT ? ui.reader.continueNext : ui.reader.continueCertificate}
                onContinue={() => {
                  if (currentChapter.number < CHAPTER_COUNT) openChapter(currentChapter.number + 1);
                  else openCertificate();
                }}
              />
            ) : currentChapter ? (
              <ChapterLesson
                chapter={currentChapter}
                ui={ui}
                reviewRequired={Boolean(chapterRecord(progress, currentChapter.number)?.needsReviewBeforeRetry)}
                quizAvailable={Boolean(chapterRecord(progress, currentChapter.number)?.attempts?.length) || chapterPassed(progress, currentChapter.number)}
                onStartQuiz={() => {
                  setMode("quiz");
                  persist(markChapterReviewed(ensureChapter(progress, currentChapter.number), currentChapter.number), currentChapter.number);
                }}
              />
            ) : null}
          </div>
        </div>

        <div className="no-print mt-10 text-center">
          <a
            href="/safety-rules"
            data-testid="training-rules-link"
            className="font-condensed inline-flex items-center gap-2 rounded-md border border-orange-700 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-orange-400 transition-colors hover:bg-orange-600 hover:text-white"
          >
            <BookOpen size={16} /> {ui.rulesCta} <ChevronRight size={16} />
          </a>
        </div>
      </section>

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent className="border-slate-800 bg-[#111827] text-slate-200">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white">{ui.dashboard.resetTitle}</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">{ui.dashboard.resetBody}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-slate-700 bg-transparent text-slate-300">{ui.dashboard.resetCancel}</AlertDialogCancel>
            <AlertDialogAction onClick={resetAll} data-testid="training-reset-confirm" className="bg-orange-600 hover:bg-orange-500">
              {ui.dashboard.resetConfirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
