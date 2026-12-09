import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabase";

export interface ExamHistoryEntry {
  date: string;
  title: string;
  score: number;
  total: number;
}

export interface RevisionProgressState {
  completedChapters: string[];
  masteredSigns: string[];
  bestScores: Record<string, number>;
  history: ExamHistoryEntry[];
  wrongQuestionIds: string[];
  checkedVehicleItems: string[];
  solvedScenarios: string[];
  theme: "light" | "dark";
}

const LEGACY_STORAGE_KEY = "troptop_benin_v2";
const userStorageKey = (uid: string) => `troptop_benin_v3_${uid}`;

export type SyncStatus = "idle" | "syncing" | "synced" | "offline" | "error";

interface StoredProgress {
  state: RevisionProgressState;
  updatedAt: number;
}

function defaultState(): RevisionProgressState {
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  return {
    completedChapters: [],
    masteredSigns: [],
    bestScores: {},
    history: [],
    wrongQuestionIds: [],
    checkedVehicleItems: [],
    solvedScenarios: [],
    theme: prefersDark ? "dark" : "light",
  };
}

function normalizeState(raw: unknown): RevisionProgressState {
  return { ...defaultState(), ...(raw as Partial<RevisionProgressState>) };
}

function readStored(uid: string): StoredProgress | null {
  try {
    const raw = localStorage.getItem(userStorageKey(uid));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredProgress;
    if (!parsed?.state) return null;
    return { state: normalizeState(parsed.state), updatedAt: Number(parsed.updatedAt) || 0 };
  } catch {
    return null;
  }
}

function writeStored(uid: string | null, state: RevisionProgressState, updatedAt: number) {
  try {
    if (uid) localStorage.setItem(userStorageKey(uid), JSON.stringify({ state, updatedAt }));
    else localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

/** Progression locale d'avant la connexion (anciennes versions) : sert de point de départ au premier compte. */
function loadLegacyState(): RevisionProgressState {
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  const fallback: RevisionProgressState = {
    completedChapters: [],
    masteredSigns: [],
    bestScores: {},
    history: [],
    wrongQuestionIds: [],
    checkedVehicleItems: [],
    solvedScenarios: [],
    theme: prefersDark ? "dark" : "light",
  };

  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...fallback, ...parsed };
    }
    // Migrate legacy keys if present
    const legacyHist = localStorage.getItem("cp_hist");
    const legacyErrs = localStorage.getItem("cp_errs");
    const legacyTheme = localStorage.getItem("cp_theme");
    return {
      ...fallback,
      history: legacyHist
        ? JSON.parse(legacyHist).map((x: { d: string; t: string; s: number; n: number }) => ({
            date: x.d,
            title: x.t,
            score: x.s,
            total: x.n,
          }))
        : [],
      wrongQuestionIds: legacyErrs ? JSON.parse(legacyErrs) : [],
      theme: legacyTheme === "dark" || legacyTheme === "light" ? legacyTheme : fallback.theme,
    };
  } catch {
    return fallback;
  }
}

export function speakFrench(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    if (!text.trim()) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "fr-FR";
    utterance.rate = 0.98;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Speech synthesis unavailable in restricted contexts
  }
}

export function stopSpeaking() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}

/** `cloud` : vrai pour les comptes activés (les comptes en mode découverte gardent leur progression sur l'appareil seulement). */
export function useRevisionProgress(uid: string | null = null, cloud = true) {
  const [initial] = useState(() => {
    const stored = uid ? readStored(uid) : null;
    return {
      state: stored ? stored.state : loadLegacyState(),
      updatedAt: stored?.updatedAt ?? 0,
    };
  });
  const [state, setState] = useState<RevisionProgressState>(initial.state);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");

  const stateRef = useRef(state);
  stateRef.current = state;
  const updatedAtRef = useRef(initial.updatedAt);
  const dirtyRef = useRef(false); // vrai uniquement après une action de l'utilisateur
  const hydratedRef = useRef(false); // vrai une fois la comparaison avec le cloud faite
  const timerRef = useRef<number | undefined>(undefined);

  // Toute modification passe par ici : elle marque la progression comme "modifiée" (horodatage utilisé pour la synchro).
  const update = useCallback((fn: (prev: RevisionProgressState) => RevisionProgressState) => {
    dirtyRef.current = true;
    setState(fn);
  }, []);

  const push = useCallback(async () => {
    if (!supabase || !uid || !cloud) return;
    window.clearTimeout(timerRef.current);
    timerRef.current = undefined;
    if (updatedAtRef.current === 0) updatedAtRef.current = Date.now();
    writeStored(uid, stateRef.current, updatedAtRef.current);
    setSyncStatus(navigator.onLine ? "syncing" : "offline");
    try {
      const { error } = await supabase.from("progress").upsert({
        user_id: uid,
        state: stateRef.current,
        updated_at_ms: updatedAtRef.current,
      });
      if (error) throw error;
      setSyncStatus("synced");
    } catch {
      setSyncStatus(navigator.onLine ? "error" : "offline");
    }
  }, [uid, cloud]);

  // Au démarrage (et au retour du réseau) : compare local / cloud, la version la plus récente gagne.
  useEffect(() => {
    if (!cloud) {
      hydratedRef.current = false;
      return;
    }
    if (!supabase || !uid) {
      hydratedRef.current = true;
      return;
    }
    let cancelled = false;
    const hydrate = async () => {
      if (hydratedRef.current) return;
      try {
        const { data, error } = await supabase!
          .from("progress")
          .select("state, updated_at_ms")
          .eq("user_id", uid)
          .maybeSingle();
        if (error) throw error;
        if (cancelled) return;
        const cloud = data ? { state: data.state as unknown, updatedAt: Number(data.updated_at_ms) } : null;
        const cloudAt = Number(cloud?.updatedAt) || 0;
        hydratedRef.current = true;
        if (cloud?.state && cloudAt > updatedAtRef.current) {
          dirtyRef.current = false;
          updatedAtRef.current = cloudAt;
          setState(normalizeState(cloud.state));
          setSyncStatus("synced");
        } else if (!cloud?.state || updatedAtRef.current > cloudAt) {
          await push();
        } else {
          setSyncStatus("synced");
        }
      } catch {
        // Hors-ligne : on garde la progression locale et on réessaie au retour du réseau.
        if (!cancelled) setSyncStatus(navigator.onLine ? "error" : "offline");
      }
    };
    void hydrate();
    window.addEventListener("online", hydrate);
    return () => {
      cancelled = true;
      window.removeEventListener("online", hydrate);
    };
  }, [uid, cloud, push]);

  // Thème + sauvegarde locale + envoi différé vers Supabase
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    const wasDirty = dirtyRef.current;
    if (wasDirty) {
      dirtyRef.current = false;
      updatedAtRef.current = Date.now();
    }
    writeStored(uid, state, updatedAtRef.current);
    if (wasDirty && uid && hydratedRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => void push(), 1500);
    }
  }, [state, uid, push]);

  // Envoie immédiatement les changements en attente quand l'appli passe en arrière-plan.
  useEffect(() => {
    const flushPending = () => {
      if (document.visibilityState === "hidden" && timerRef.current !== undefined) void push();
    };
    document.addEventListener("visibilitychange", flushPending);
    return () => document.removeEventListener("visibilitychange", flushPending);
  }, [push]);

  /** À appeler avant la déconnexion pour ne perdre aucun changement. */
  const flush = useCallback(async () => {
    if (timerRef.current === undefined) return;
    await Promise.race([push(), new Promise<void>((resolve) => window.setTimeout(resolve, 1500))]);
  }, [push]);

  const toggleTheme = useCallback(() => {
    update((prev) => ({
      ...prev,
      theme: prev.theme === "dark" ? "light" : "dark",
    }));
  }, []);

  const toggleChapterComplete = useCallback((chapterId: string) => {
    update((prev) => {
      const exists = prev.completedChapters.includes(chapterId);
      return {
        ...prev,
        completedChapters: exists
          ? prev.completedChapters.filter((id) => id !== chapterId)
          : [...prev.completedChapters, chapterId],
      };
    });
  }, []);

  const markSignMastered = useCallback((signId: string, mastered: boolean) => {
    update((prev) => {
      const exists = prev.masteredSigns.includes(signId);
      if (mastered && !exists) {
        return { ...prev, masteredSigns: [...prev.masteredSigns, signId] };
      }
      if (!mastered && exists) {
        return { ...prev, masteredSigns: prev.masteredSigns.filter((id) => id !== signId) };
      }
      return prev;
    });
  }, []);

  const recordQuestionOutcome = useCallback((questionId: string, isCorrect: boolean) => {
    update((prev) => {
      const exists = prev.wrongQuestionIds.includes(questionId);
      if (isCorrect && exists) {
        return {
          ...prev,
          wrongQuestionIds: prev.wrongQuestionIds.filter((id) => id !== questionId),
        };
      }
      if (!isCorrect && !exists) {
        return {
          ...prev,
          wrongQuestionIds: [...prev.wrongQuestionIds, questionId],
        };
      }
      return prev;
    });
  }, []);

  const recordExamResult = useCallback(
    (examKey: string, title: string, score: number, total: number) => {
      const today = new Date().toISOString().slice(0, 10);
      update((prev) => ({
        ...prev,
        bestScores: {
          ...prev.bestScores,
          [examKey]: Math.max(prev.bestScores[examKey] ?? 0, score),
        },
        history: [{ date: today, title, score, total }, ...prev.history].slice(0, 12),
      }));
    },
    []
  );

  const toggleVehicleChecklistItem = useCallback((itemId: string) => {
    update((prev) => {
      const exists = prev.checkedVehicleItems.includes(itemId);
      return {
        ...prev,
        checkedVehicleItems: exists
          ? prev.checkedVehicleItems.filter((id) => id !== itemId)
          : [...prev.checkedVehicleItems, itemId],
      };
    });
  }, []);

  const markScenarioSolved = useCallback((scenarioId: string) => {
    update((prev) => {
      if (prev.solvedScenarios.includes(scenarioId)) return prev;
      return {
        ...prev,
        solvedScenarios: [...prev.solvedScenarios, scenarioId],
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    update((prev) => ({
      completedChapters: [],
      masteredSigns: [],
      bestScores: {},
      history: [],
      wrongQuestionIds: [],
      checkedVehicleItems: [],
      solvedScenarios: [],
      theme: prev.theme,
    }));
  }, []);

  return {
    state,
    toggleTheme,
    toggleChapterComplete,
    markSignMastered,
    recordQuestionOutcome,
    recordExamResult,
    toggleVehicleChecklistItem,
    markScenarioSolved,
    resetProgress,
    syncStatus,
    flush,
  };
}
