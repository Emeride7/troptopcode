import { ArrowRight, BookOpen, ClipboardCheck, Compass, Gauge as GaugeIcon, Lock, RotateCcw, TrafficCone } from "lucide-react";
import { COURSE_CHAPTERS } from "../data/courses";
import { ROAD_SIGNS } from "../data/signs";
import { INTERSECTION_SCENARIOS } from "../data/simulatorScenarios";
import type { RevisionProgressState } from "../hooks/useRevisionProgress";
import { FREE_CHAPTER_IDS, FREE_SERIES } from "../lib/access";
import { computeReadiness, PASS_PCT, READINESS_RULE, type ReadinessLevel } from "../lib/readiness";
import { Gauge } from "./Gauge";
import type { AppView } from "./Header";

interface DashboardViewProps {
  progress: RevisionProgressState;
  isActive: boolean;
  name: string;
  schoolName: string | null;
  /** Nom de l'auto-école demandée (compte en attente de validation par l'administrateur). */
  schoolRequest?: string | null;
  onNavigate: (view: AppView) => void;
  onOpenExamMode: (mode: "blanc" | "errors") => void;
  onOpenChapter: (chapterId: string) => void;
}

const LEVEL_STYLE: Record<ReadinessLevel, string> = {
  ready: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300",
  almost: "bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200",
  not_ready: "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300",
  not_started: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

function formatDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
}

export function DashboardView({ progress, isActive, name, schoolName, schoolRequest, onNavigate, onOpenExamMode, onOpenChapter }: DashboardViewProps) {
  const readiness = computeReadiness(progress.history, progress.completedChapters);
  const done = progress.completedChapters;
  const errorsCount = progress.wrongQuestionIds.length;

  // Prochaine étape recommandée
  const reachable = COURSE_CHAPTERS.filter((c) => isActive || FREE_CHAPTER_IDS.includes(c.id));
  const nextChapter = reachable.find((c) => !done.includes(c.id));
  let next: { title: string; detail: string; cta: string; run: () => void };
  if (nextChapter) {
    next = {
      title: `Chapitre ${nextChapter.number} · ${nextChapter.title}`,
      detail: `${nextChapter.durationMin} min · lecture audio disponible`,
      cta: done.length === 0 ? "Commencer" : "Continuer",
      run: () => onOpenChapter(nextChapter.id),
    };
  } else if (!isActive) {
    next = {
      title: "Vous avez terminé le mode découverte",
      detail: "Activez votre accès pour débloquer les autres chapitres, les 5 séries et les examens blancs.",
      cta: "Activer mon accès",
      run: () => onNavigate("activate"),
    };
  } else if (readiness.mockCount < 3) {
    next = {
      title: "Passez un examen blanc",
      detail: `${readiness.mockCount}/3 examens blancs passés pour mesurer votre niveau.`,
      cta: "Lancer l’examen",
      run: () => onOpenExamMode("blanc"),
    };
  } else if (errorsCount > 0) {
    next = {
      title: `Revoyez vos ${errorsCount} erreur${errorsCount > 1 ? "s" : ""}`,
      detail: "Les questions ratées reviennent jusqu’à ce que vous les maîtrisiez.",
      cta: "Réviser mes erreurs",
      run: () => onOpenExamMode("errors"),
    };
  } else {
    next = {
      title: "Entretenez votre niveau",
      detail: "Un examen blanc par semaine garde les réflexes.",
      cta: "Lancer l’examen",
      run: () => onOpenExamMode("blanc"),
    };
  }

  const stats = [
    { label: "Chapitres", value: done.length, total: COURSE_CHAPTERS.length, view: "courses" as AppView, top: "border-t-emerald-600", bar: "bg-emerald-600" },
    { label: "Panneaux", value: progress.masteredSigns.length, total: ROAD_SIGNS.length, view: "signs" as AppView, top: "border-t-amber-400", bar: "bg-amber-400" },
    { label: "Simulateur", value: progress.solvedScenarios.length, total: INTERSECTION_SCENARIOS.length, view: "simulator" as AppView, top: "border-t-red-500", bar: "bg-red-500" },
  ];

  const shortcuts: { view: AppView; title: string; text: string; icon: typeof BookOpen; locked: boolean; tint: string }[] = [
    { view: "signs", title: "Panneaux", text: `${ROAD_SIGNS.length} fiches illustrées et flashcards`, icon: TrafficCone, locked: false, tint: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300" },
    { view: "simulator", title: "Simulateur", text: "Priorités, distances d’arrêt, pluie", icon: GaugeIcon, locked: false, tint: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300" },
    { view: "benin", title: "Infos Bénin", text: "Vitesses, amendes, contrôle du véhicule", icon: Compass, locked: false, tint: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300" },
  ];

  const lastResults = progress.history.slice(0, 5);

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          Bonjour {name}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {schoolName ? `Auto-école ${schoolName} · ` : ""}
          Code de la route du Bénin, loi n° 2026-18.
        </p>
      </div>

      {!isActive && (
        <section className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-amber-900 dark:bg-amber-950/30">
          <div>
            <p className="font-display text-base font-bold text-slate-900 dark:text-white">
              {schoolRequest ? `Demande d’auto-école « ${schoolRequest} » en cours de validation` : "Compte en attente de validation"}
            </p>
            <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-300">
              {schoolRequest
                ? "L’administrateur va vous contacter. Une fois validée, l’espace « Mon auto-école » apparaît. "
                : schoolName
                ? `Votre moniteur de ${schoolName} va vous remettre votre code.`
                : "L’administrateur va valider votre compte et vous envoyer votre code."}{" "}
              En attendant, le mode découverte est gratuit : {FREE_CHAPTER_IDS.length} chapitres, la série {FREE_SERIES.join(", ")}, un extrait des panneaux et du simulateur.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("activate")}
            className="shrink-0 cursor-pointer rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            Activer mon accès
          </button>
        </section>
      )}

      <section className="grid gap-4 lg:grid-cols-12">
        <div className="order-2 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:order-1 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Prêt pour l’examen ?</h2>
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${LEVEL_STYLE[readiness.level]}`} title={READINESS_RULE}>
              {readiness.label}
            </span>
          </div>
          <div className="mt-3 flex justify-center">
            <Gauge
              value={readiness.avgPct}
              caption={
                readiness.mockCount === 0
                  ? "Passez un examen blanc pour mesurer votre niveau"
                  : `Moyenne de vos ${readiness.lastPcts.length} derniers examens blancs`
              }
            />
          </div>
          <p className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
            <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-red-500 align-middle" aria-hidden="true" />à travailler</span>
            <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-sign align-middle" aria-hidden="true" />presque</span>
            <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-emerald-600 align-middle" aria-hidden="true" />réussite dès {PASS_PCT} % (14/20)</span>
          </p>
        </div>

        <div className="relative order-1 flex flex-col justify-between overflow-hidden rounded-2xl bg-emerald-700 p-5 pl-7 text-white sm:p-6 sm:pl-8 lg:order-2 lg:col-span-7 dark:bg-emerald-800">
          <span className="flag-stripe-v absolute inset-y-0 left-0" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-amber-300">Prochaine étape</p>
            <h2 className="mt-2 font-display text-xl font-bold leading-snug sm:text-2xl [text-wrap:balance]">{next.title}</h2>
            <p className="mt-2 max-w-xl text-sm text-emerald-50">{next.detail}</p>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={next.run}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-amber-400 px-5 py-3 text-sm font-bold text-slate-950 shadow-sm hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {next.cta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            {isActive && (
              <button
                type="button"
                onClick={() => onOpenExamMode("blanc")}
                className="cursor-pointer rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Examen blanc
              </button>
            )}
          </div>
        </div>
      </section>

      <section aria-label="Progression" className="grid grid-cols-3 gap-3 sm:gap-4">
        {stats.map((s) => {
          const pct = s.total ? Math.round((s.value / s.total) * 100) : 0;
          return (
            <button
              key={s.label}
              type="button"
              onClick={() => onNavigate(s.view)}
              className={`cursor-pointer rounded-xl border border-t-4 border-slate-200 bg-white p-3.5 text-left hover:shadow-md sm:p-5 dark:border-slate-800 dark:bg-slate-900 ${s.top}`}
            >
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{s.label}</p>
              <p className="mt-1 font-display text-xl font-bold tabular-nums text-slate-900 sm:text-2xl dark:text-white">
                {s.value}
                <span className="text-sm font-medium text-slate-400">/{s.total}</span>
              </p>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div className={`h-full rounded-full transition-all ${s.bar}`} style={{ width: `${pct}%` }} />
              </div>
            </button>
          );
        })}
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        {shortcuts.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.view}
              type="button"
              onClick={() => onNavigate(s.view)}
              className="group flex cursor-pointer items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-emerald-600 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500"
            >
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${s.tint}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 font-display text-sm font-semibold text-slate-900 dark:text-white">
                  {s.title}
                  {s.locked && <Lock className="h-3.5 w-3.5 text-slate-400" aria-label="Accès complet requis" />}
                </span>
                <span className="mt-0.5 block text-xs text-slate-600 dark:text-slate-400">{s.text}</span>
              </span>
            </button>
          );
        })}
      </section>

      <section className="grid gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Derniers résultats</h2>
            <button type="button" onClick={() => onNavigate("exams")} className="cursor-pointer text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400">
              Voir les examens
            </button>
          </div>
          {lastResults.length === 0 ? (
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
              Aucun résultat pour l’instant. Votre premier quiz apparaîtra ici.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
              {lastResults.map((r, i) => {
                const pct = r.total ? Math.round((r.score / r.total) * 100) : 0;
                const pass = pct >= PASS_PCT;
                return (
                  <li key={`${r.date}-${i}`} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{r.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{formatDate(r.date)}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-xs font-semibold tabular-nums ${pass ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}>
                      {r.score}/{r.total}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Mes erreurs</h2>
            <p className={`mt-3 font-display text-3xl font-bold tabular-nums ${errorsCount > 0 ? "text-red-600 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400"}`}>{errorsCount}</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {errorsCount === 0 ? "Aucune question à retravailler." : "questions à retravailler jusqu’à maîtrise."}
            </p>
          </div>
          {isActive ? (
            <button
              type="button"
              disabled={errorsCount === 0}
              onClick={() => onOpenExamMode("errors")}
              className="mt-4 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Réviser mes erreurs
            </button>
          ) : (
            <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
              La révision des erreurs est comprise dans l’accès complet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
