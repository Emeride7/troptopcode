import { COURSE_CHAPTERS } from "../data/courses";
import type { ExamHistoryEntry } from "../hooks/useRevisionProgress";

/** Seuils (en % de bonnes réponses). 70 % = seuil de réussite des examens blancs (14/20). À ajuster avec vos auto-écoles. */
export const PASS_PCT = 70;
export const READY_AVG_PCT = 80;
export const READY_MIN_EXAMS = 3;

export type ReadinessLevel = "ready" | "almost" | "not_ready" | "not_started";

export interface Readiness {
  level: ReadinessLevel;
  label: string;
  /** Moyenne (en %) des derniers examens blancs, ou null s'il n'y en a pas. */
  avgPct: number | null;
  mockCount: number;
  lastPcts: number[];
  chaptersDone: number;
  chaptersTotal: number;
}

export const READINESS_RULE = `« Prêt » = au moins ${READY_MIN_EXAMS} examens blancs, moyenne des ${READY_MIN_EXAMS} derniers ≥ ${READY_AVG_PCT} % et aucun sous ${PASS_PCT} % (seuil de réussite : 14/20).`;

const isMock = (h: ExamHistoryEntry) => /^examen blanc/i.test(h.title ?? "");

/** L'historique est trié du plus récent au plus ancien. */
export function computeReadiness(
  history: ExamHistoryEntry[] | undefined,
  completedChapters: string[] | undefined
): Readiness {
  const mocks = (history ?? []).filter((h) => isMock(h) && h.total > 0);
  const lastPcts = mocks.slice(0, READY_MIN_EXAMS).map((h) => Math.round((h.score / h.total) * 100));
  const avgPct = lastPcts.length ? Math.round(lastPcts.reduce((a, b) => a + b, 0) / lastPcts.length) : null;
  const chaptersDone = (completedChapters ?? []).length;

  let level: ReadinessLevel;
  if (mocks.length === 0 && chaptersDone === 0) level = "not_started";
  else if (
    mocks.length >= READY_MIN_EXAMS &&
    avgPct !== null &&
    avgPct >= READY_AVG_PCT &&
    lastPcts.every((p) => p >= PASS_PCT)
  )
    level = "ready";
  else if (mocks.length >= 2 && avgPct !== null && avgPct >= PASS_PCT) level = "almost";
  else level = "not_ready";

  const label = { ready: "Prêt", almost: "Presque prêt", not_ready: "Pas encore prêt", not_started: "Pas commencé" }[level];
  return {
    level,
    label,
    avgPct,
    mockCount: mocks.length,
    lastPcts,
    chaptersDone,
    chaptersTotal: COURSE_CHAPTERS.length,
  };
}
