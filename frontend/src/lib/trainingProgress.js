export const TRAINING_STORAGE_KEY = "mw-training-progress";
export const CHAPTER_COUNT = 8;
export const QUESTIONS_PER_CHAPTER = 5;
export const PASS_MARK = 4;
export const REFRESHER_YEARS = 1;

export const CHAPTER_TRACK = {
  1: "gold",
  2: "silver",
  3: "silver",
  4: "silver",
  5: "gold",
  6: "gold",
  7: "gold",
  8: "silver",
};

export const emptyChapter = () => ({
  attempts: [],
  bestScore: 0,
  passed: false,
  lastScore: null,
  lastPassed: false,
  timeSpentMs: 0,
  startedAt: null,
  completedAt: null,
  consecutiveFails: 0,
  needsReviewBeforeRetry: false,
});

export const emptyProgress = () => ({
  currentView: 1,
  started: {},
  chapters: {},
  driver: { fullName: "", employeeId: "", unit: "" },
  acknowledged: false,
  completedAt: null,
});

export const loadProgress = () => {
  try {
    const raw = localStorage.getItem(TRAINING_STORAGE_KEY);
    if (!raw) return emptyProgress();
    const parsed = JSON.parse(raw);
    return { ...emptyProgress(), ...parsed, driver: { ...emptyProgress().driver, ...(parsed.driver || {}) } };
  } catch {
    return emptyProgress();
  }
};

export const saveProgress = (progress) => {
  try {
    localStorage.setItem(TRAINING_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    /* ignore quota / private mode */
  }
};

export const clearProgress = () => {
  try {
    localStorage.removeItem(TRAINING_STORAGE_KEY);
  } catch {
    /* ignore */
  }
};

export const chapterRecord = (progress, number) => {
  const rec = progress.chapters?.[number];
  return rec ? { ...emptyChapter(), ...rec } : null;
};

export const chapterPassed = (progress, number) => Boolean(chapterRecord(progress, number)?.passed);

export const passedCount = (progress) =>
  Array.from({ length: CHAPTER_COUNT }, (_, i) => i + 1).filter((n) => chapterPassed(progress, n)).length;

export const allChaptersPassed = (progress) => passedCount(progress) === CHAPTER_COUNT;

export const bestScore = (progress, number) => {
  const rec = chapterRecord(progress, number);
  if (!rec || typeof rec.bestScore !== "number" || !rec.attempts?.length) return rec?.passed ? rec.bestScore : null;
  return rec.bestScore;
};

export const overallScore = (progress) => {
  let earned = 0;
  let possible = 0;
  for (let n = 1; n <= CHAPTER_COUNT; n += 1) {
    const rec = chapterRecord(progress, n);
    if (!rec?.attempts?.length) continue;
    earned += rec.bestScore || 0;
    possible += QUESTIONS_PER_CHAPTER;
  }
  return { earned, possible, attempted: possible / QUESTIONS_PER_CHAPTER };
};

export const chapterStatus = (progress, number) => {
  const rec = chapterRecord(progress, number);
  if (rec?.passed) return "passed";
  if (rec?.attempts?.length) return "needsReview";
  if (progress.started?.[number]) return "inProgress";
  return "notStarted";
};

export const ensureChapter = (progress, number) => {
  const prev = chapterRecord(progress, number) || emptyChapter();
  if (!prev.startedAt) prev.startedAt = new Date().toISOString();
  return {
    ...progress,
    started: { ...progress.started, [number]: true },
    chapters: { ...progress.chapters, [number]: prev },
  };
};

export const addChapterTime = (progress, number, ms) => {
  if (!number || ms <= 0) return progress;
  const prev = chapterRecord(progress, number) || emptyChapter();
  return {
    ...progress,
    chapters: {
      ...progress.chapters,
      [number]: { ...prev, timeSpentMs: (prev.timeSpentMs || 0) + ms, startedAt: prev.startedAt || new Date().toISOString() },
    },
  };
};

export const markChapterReviewed = (progress, number) => {
  const prev = chapterRecord(progress, number);
  if (!prev) return progress;
  return {
    ...progress,
    chapters: {
      ...progress.chapters,
      [number]: { ...prev, needsReviewBeforeRetry: false },
    },
  };
};

export const recordAttempt = (progress, number, answers, score) => {
  const prev = chapterRecord(progress, number) || emptyChapter();
  const passed = score >= PASS_MARK;
  const consecutiveFails = passed ? 0 : (prev.consecutiveFails || 0) + 1;
  const attempt = {
    at: new Date().toISOString(),
    score,
    passed,
    answers,
  };
  const best = Math.max(prev.bestScore || 0, score);
  return {
    ...progress,
    started: { ...progress.started, [number]: true },
    chapters: {
      ...progress.chapters,
      [number]: {
        ...prev,
        attempts: [...(prev.attempts || []), attempt],
        bestScore: best,
        passed: prev.passed || passed,
        lastScore: score,
        lastPassed: passed,
        consecutiveFails,
        needsReviewBeforeRetry: consecutiveFails >= 2,
        completedAt: prev.completedAt || (passed ? attempt.at : null),
        startedAt: prev.startedAt || attempt.at,
      },
    },
  };
};

export const totalTimeSpentMs = (progress) =>
  Array.from({ length: CHAPTER_COUNT }, (_, i) => chapterRecord(progress, i + 1)?.timeSpentMs || 0).reduce((a, b) => a + b, 0);

export const refresherExpiry = (completedAtIso) => {
  if (!completedAtIso) return null;
  const d = new Date(completedAtIso);
  d.setFullYear(d.getFullYear() + REFRESHER_YEARS);
  return d;
};

export const formatDuration = (ms, lang = "en") => {
  const totalMin = Math.max(0, Math.round((ms || 0) / 60000));
  const hours = Math.floor(totalMin / 60);
  const minutes = totalMin % 60;
  if (lang === "fr") {
    if (hours && minutes) return `${hours} h ${minutes} min`;
    if (hours) return `${hours} h`;
    return `${minutes} min`;
  }
  if (hours && minutes) return `${hours} h ${minutes} min`;
  if (hours) return `${hours} h`;
  return `${minutes} min`;
};

const csvEscape = (value) => {
  const s = String(value ?? "");
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
};

export const buildComplianceCsv = ({ progress, chapters, lang, driver, completedAtIso }) => {
  const expiry = refresherExpiry(completedAtIso);
  const headers = [
    "carrier",
    "usdot",
    "mc",
    "driver_name",
    "employee_or_licence_id",
    "unit",
    "language",
    "completed_at",
    "refresher_expiry",
    "overall_percent",
    "total_time_minutes",
    ...chapters.flatMap((ch) => [
      `ch${ch.number}_title`,
      `ch${ch.number}_track`,
      `ch${ch.number}_score`,
      `ch${ch.number}_attempts`,
      `ch${ch.number}_time_minutes`,
      `ch${ch.number}_completed_at`,
    ]),
    "acknowledgement",
  ];
  const scores = chapters.map((ch) => bestScore(progress, ch.number) ?? 0);
  const overall = ((scores.reduce((a, b) => a + b, 0) / (CHAPTER_COUNT * QUESTIONS_PER_CHAPTER)) * 100).toFixed(0);
  const row = [
    "Majha Wala Transportation Inc.",
    "4163476",
    "1600290",
    driver.fullName,
    driver.employeeId || "",
    driver.unit,
    lang,
    completedAtIso || "",
    expiry ? expiry.toISOString() : "",
    overall,
    Math.round(totalTimeSpentMs(progress) / 60000),
    ...chapters.flatMap((ch) => {
      const rec = chapterRecord(progress, ch.number);
      return [
        ch.title,
        CHAPTER_TRACK[ch.number],
        `${bestScore(progress, ch.number) ?? 0}/${QUESTIONS_PER_CHAPTER}`,
        rec?.attempts?.length || 0,
        Math.round((rec?.timeSpentMs || 0) / 60000),
        rec?.completedAt || "",
      ];
    }),
    progress.acknowledged ? "yes" : "no",
  ];
  return `${headers.map(csvEscape).join(",")}\n${row.map(csvEscape).join(",")}\n`;
};

export const downloadTextFile = (filename, text, mime = "text/csv;charset=utf-8") => {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};
