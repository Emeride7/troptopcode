import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, GraduationCap, Info, Search } from "lucide-react";
import type { SchoolInfo } from "../context/AuthContext";
import { COURSE_CHAPTERS } from "../data/courses";
import type { RevisionProgressState } from "../hooks/useRevisionProgress";
import { computeReadiness, READINESS_RULE, type Readiness, type ReadinessLevel } from "../lib/readiness";
import { friendlyFunctionError } from "../lib/errors";
import { invokeFunction, supabase } from "../lib/supabase";
import { codeMessage, formatCode, SchoolCodesList, useCopy, type SchoolCodeRow } from "./SchoolCodes";

interface Student {
  id: string;
  email: string;
  name: string;
  activatedAt: string | null;
  status: string;
  state: Partial<RevisionProgressState> | null;
  lastActivity: number;
  readiness: Readiness;
}

type Level = ReadinessLevel | "all";

const RANK: Record<ReadinessLevel, number> = { ready: 0, almost: 1, not_ready: 2, not_started: 3 };
const CHIP: Record<ReadinessLevel, string> = {
  ready: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-300",
  almost: "bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200",
  not_ready: "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300",
  not_started: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

function ago(ms: number): string {
  if (!ms) return "jamais";
  const days = Math.floor((Date.now() - ms) / 86400000);
  if (days <= 0) return "aujourd’hui";
  if (days === 1) return "hier";
  return `il y a ${days} jours`;
}

export function SchoolView({ school }: { school: SchoolInfo }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [codes, setCodes] = useState<SchoolCodeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"students" | "waiting" | "codes">("students");
  const [assigning, setAssigning] = useState<string | null>(null);
  const [assignError, setAssignError] = useState("");
  const { copied, run } = useCopy();
  const [filter, setFilter] = useState<Level>("all");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    const [profilesRes, codesRes] = await Promise.all([
      supabase.from("profiles").select("id, email, display_name, activated_at, status").eq("school_id", school.id),
      supabase
        .from("school_codes")
        .select("code, created_at, expires_at, used_by, used_at, reserved_for")
        .eq("school_id", school.id)
        .order("created_at", { ascending: false }),
    ]);
    if (profilesRes.error || codesRes.error) {
      setError("Impossible de charger les données. Vérifiez votre connexion et réessayez.");
      setLoading(false);
      return;
    }
    const profiles = (profilesRes.data ?? []) as { id: string; email: string; display_name: string | null; activated_at: string | null; status: string }[];
    const ids = profiles.map((p) => p.id);
    const progressById = new Map<string, { state: Partial<RevisionProgressState>; updated_at_ms: number }>();
    if (ids.length) {
      const { data, error: pErr } = await supabase.from("progress").select("user_id, state, updated_at_ms").in("user_id", ids);
      if (pErr) {
        setError("Impossible de charger la progression des élèves.");
        setLoading(false);
        return;
      }
      for (const row of (data ?? []) as { user_id: string; state: Partial<RevisionProgressState>; updated_at_ms: number }[]) {
        progressById.set(row.user_id, { state: row.state, updated_at_ms: Number(row.updated_at_ms) || 0 });
      }
    }
    setStudents(
      profiles.map((p) => {
        const prog = progressById.get(p.id);
        return {
          id: p.id,
          email: p.email,
          name: (p.display_name ?? "").trim() || p.email,
          activatedAt: p.activated_at,
          status: p.status,
          state: prog?.state ?? null,
          lastActivity: prog?.updated_at_ms ?? 0,
          readiness: computeReadiness(prog?.state?.history, prog?.state?.completedChapters),
        };
      })
    );
    setCodes((codesRes.data ?? []) as SchoolCodeRow[]);
    setError("");
    setLoading(false);
  }, [school.id]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 60000);
    const onFocus = () => void load();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  const members = useMemo(() => students.filter((s) => s.status === "active"), [students]);
  const waiting = useMemo(() => students.filter((s) => s.status === "pending"), [students]);

  const counts = useMemo(() => {
    const c = { ready: 0, almost: 0, not_ready: 0, not_started: 0 };
    members.forEach((s) => (c[s.readiness.level] += 1));
    return c;
  }, [members]);

  const availableCodes = codes.filter((c) => !c.used_by && !c.reserved_for && new Date(c.expires_at).getTime() > Date.now()).length;

  const assign = async (studentId: string) => {
    setAssigning(studentId);
    setAssignError("");
    try {
      await invokeFunction<{ code: string }>("assign-school-code", { studentId });
      await load();
    } catch (err) {
      setAssignError(friendlyFunctionError(err));
    } finally {
      setAssigning(null);
    }
  };
  const usersById = useMemo(() => Object.fromEntries(students.map((s) => [s.id, s.name])), [students]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members
      .filter((s) =>
        filter === "all"
          ? true
          : filter === "not_ready"
            ? s.readiness.level === "not_ready" || s.readiness.level === "not_started"
            : s.readiness.level === filter
      )
      .filter((s) => !q || s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q))
      .sort((a, b) => RANK[a.readiness.level] - RANK[b.readiness.level] || b.lastActivity - a.lastActivity);
  }, [members, filter, search]);

  const tiles: { key: Level; label: string; value: number }[] = [
    { key: "all", label: "Élèves", value: members.length },
    { key: "ready", label: "Prêts", value: counts.ready },
    { key: "almost", label: "Presque prêts", value: counts.almost },
    { key: "not_ready", label: "Pas encore prêts", value: counts.not_ready + counts.not_started },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
          <GraduationCap className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{school.name}</h1>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">Suivi de vos élèves et de vos codes d’accès.</p>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => {
          const active = tab === "students" && filter === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                setTab("students");
                setFilter(t.key === "not_ready" ? "not_ready" : t.key);
              }}
              className={`cursor-pointer rounded-xl border border-t-4 p-4 text-left transition-colors ${
                { all: "border-t-slate-400", ready: "border-t-emerald-600", almost: "border-t-amber-400", not_ready: "border-t-red-500", not_started: "border-t-slate-400" }[t.key]
              } ${
                active
                  ? "border-x-emerald-600 border-b-emerald-600 bg-emerald-50 dark:border-x-emerald-500 dark:border-b-emerald-500 dark:bg-emerald-950/30"
                  : "border-x-slate-200 border-b-slate-200 bg-white hover:shadow-md dark:border-x-slate-800 dark:border-b-slate-800 dark:bg-slate-900"
              }`}
            >
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{t.label}</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{t.value}</p>
            </button>
          );
        })}
      </div>

      <div className="flex gap-1 border-b border-slate-200 dark:border-slate-800" role="tablist">
        {(
          [
            ["students", `Élèves (${members.length})`],
            ["waiting", `En attente (${waiting.length})`],
            ["codes", `Codes (${availableCodes})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`-mb-px cursor-pointer border-b-2 px-4 py-2.5 text-sm font-semibold ${
              tab === id
                ? "border-emerald-700 text-emerald-800 dark:border-emerald-400 dark:text-emerald-300"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-slate-500" role="status">Chargement…</p>
      ) : tab === "codes" ? (
        <SchoolCodesList codes={codes} schoolName={school.name} usersById={usersById} />
      ) : tab === "waiting" ? (
        <div className="space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Ces personnes ont créé un compte en choisissant votre auto-école et attendent leur code. Attribuez-leur un code
            de votre lot : il ne fonctionnera que pour elles.
          </p>
          {assignError && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
              {assignError}
            </p>
          )}
          {waiting.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
              Personne n’attend de code pour le moment.
            </p>
          ) : (
            <ul className="space-y-3">
              {waiting.map((s) => {
                const reserved = codes.find((c) => c.reserved_for === s.id && !c.used_by);
                return (
                  <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-slate-900 dark:text-white">{s.name}</span>
                      {s.name !== s.email && <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{s.email}</span>}
                    </span>
                    {reserved ? (
                      <span className="flex basis-full flex-wrap items-center gap-2 sm:basis-auto">
                        <span className="font-mono text-sm font-semibold tracking-wider text-slate-900 dark:text-white">{formatCode(reserved.code)}</span>
                        <button
                          type="button"
                          onClick={() => run(reserved.code, formatCode(reserved.code))}
                          className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                        >
                          {copied === reserved.code ? "Copié" : "Copier"}
                        </button>
                        <a
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                          target="_blank"
                          rel="noreferrer"
                          href={`https://wa.me/?text=${encodeURIComponent(codeMessage(reserved.code, school.name))}`}
                        >
                          WhatsApp
                        </a>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={assigning === s.id}
                        onClick={() => void assign(s.id)}
                        className="cursor-pointer rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                      >
                        {assigning === s.id ? "Attribution…" : "Donner un code"}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher un nom ou un email"
                aria-label="Rechercher un élève"
                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <p className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{READINESS_RULE}</span>
            </p>
          </div>

          {visible.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
              {members.length === 0
                ? "Aucun élève actif pour l’instant. Chaque élève apparaît ici dès qu’il active son code."
                : "Aucun élève ne correspond à ce filtre."}
            </p>
          ) : (
            <ul className="space-y-3">
              {visible.map((s) => {
                const r = s.readiness;
                const open = openId === s.id;
                const history = s.state?.history ?? [];
                return (
                  <li key={s.id} className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => setOpenId(open ? null : s.id)}
                      aria-expanded={open}
                      className="grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 p-4 text-left sm:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_8.5rem]"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-slate-900 dark:text-white">{s.name}</span>
                        {s.name !== s.email && <span className="block truncate text-xs text-slate-500 dark:text-slate-400">{s.email}</span>}
                      </span>
                      <span className={`justify-self-end rounded-full px-2.5 py-1 text-xs font-semibold sm:order-last ${CHIP[r.level]}`}>{r.label}</span>
                      <span className="col-span-2 grid grid-cols-3 gap-3 text-xs sm:col-span-3 sm:contents">
                        <span>
                          <span className="block text-slate-500 dark:text-slate-400">Chapitres</span>
                          <span className="font-semibold tabular-nums text-slate-900 dark:text-white">{r.chaptersDone}/{r.chaptersTotal}</span>
                        </span>
                        <span>
                          <span className="block text-slate-500 dark:text-slate-400">Examens blancs</span>
                          <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                            {r.mockCount === 0 ? "aucun" : `${r.mockCount} · moy. ${r.avgPct} %`}
                          </span>
                        </span>
                        <span>
                          <span className="block text-slate-500 dark:text-slate-400">Dernière activité</span>
                          <span className="font-semibold text-slate-900 dark:text-white">{ago(s.lastActivity)}</span>
                        </span>
                      </span>
                    </button>
                    {open && (
                      <div className="border-t border-slate-100 p-4 text-sm dark:border-slate-800">
                        <p className="mb-2 flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          Chapitres maîtrisés : {(s.state?.completedChapters ?? [])
                            .map((id) => COURSE_CHAPTERS.find((c) => c.id === id)?.number ?? id)
                            .join(", ") || "aucun"}
                        </p>
                        {history.length === 0 ? (
                          <p className="text-slate-600 dark:text-slate-400">Aucun quiz passé pour l’instant.</p>
                        ) : (
                          <ul className="grid gap-1.5 sm:grid-cols-2">
                            {history.slice(0, 8).map((h, i) => (
                              <li key={`${h.date}-${i}`} className="flex justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                                <span className="truncate text-slate-700 dark:text-slate-200">{h.title}</span>
                                <span className="shrink-0 font-mono text-xs font-semibold tabular-nums">{h.score}/{h.total}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
