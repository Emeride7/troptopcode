import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Check, Copy, Download } from "lucide-react";
import { friendlyFunctionError } from "../lib/errors";
import { invokeFunction, supabase } from "../lib/supabase";
import { formatCode, SchoolCodesList, useCopy, type SchoolCodeRow } from "./SchoolCodes";

interface SchoolRow {
  id: string;
  name: string;
  owner_id: string | null;
  created_at: string;
}
interface ProfileLite {
  id: string;
  email: string;
  display_name: string | null;
  school_id: string | null;
  phone: string | null;
  account_type: "student" | "school" | null;
  requested_school_name: string | null;
  created_at: string | null;
}
type CodeRow = SchoolCodeRow & { school_id: string };

const input =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/30 dark:border-slate-700 dark:bg-slate-950 dark:text-white";
const btn =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800";
const btnPrimary =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500";

function downloadCsv(name: string, codes: string[]) {
  const blob = new Blob([`code\n${codes.join("\n")}\n`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `codes-${name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminSchools() {
  const [schools, setSchools] = useState<SchoolRow[]>([]);
  const [profiles, setProfiles] = useState<ProfileLite[]>([]);
  const [codes, setCodes] = useState<CodeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [name, setName] = useState("");
  const [managerEmail, setManagerEmail] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const [count, setCount] = useState(20);
  const [busySchool, setBusySchool] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [reviewing, setReviewing] = useState<string | null>(null);
  const [fresh, setFresh] = useState<{ schoolId: string; codes: string[] } | null>(null);
  const [viewCodes, setViewCodes] = useState<string | null>(null);
  const { copied, run } = useCopy();

  const load = useCallback(async () => {
    if (!supabase) return;
    const [s, p, c] = await Promise.all([
      supabase.from("schools").select("id, name, owner_id, created_at").order("created_at", { ascending: false }),
      supabase.from("profiles").select("id, email, display_name, school_id, phone, account_type, requested_school_name, created_at"),
      supabase.from("school_codes").select("code, school_id, created_at, expires_at, used_by, used_at").order("created_at", { ascending: false }),
    ]);
    if (s.error || p.error || c.error) {
      setLoadError("Impossible de charger les auto-écoles. Le script supabase/migrations/002_schools.sql a-t-il été exécuté ?");
    } else {
      setLoadError("");
      setSchools((s.data ?? []) as SchoolRow[]);
      setProfiles((p.data ?? []) as ProfileLite[]);
      setCodes((c.data ?? []) as CodeRow[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const emailById = useMemo(() => Object.fromEntries(profiles.map((p) => [p.id, p.email])), [profiles]);
  const nameById = useMemo(
    () => Object.fromEntries(profiles.map((p) => [p.id, (p.display_name ?? "").trim() || p.email])),
    [profiles]
  );

  const owners = useMemo(() => new Set(schools.map((s) => s.owner_id)), [schools]);
  const requests = useMemo(
    () => profiles.filter((p) => p.account_type === "school" && !owners.has(p.id)),
    [profiles, owners]
  );

  const review = async (uid: string, approve: boolean, schoolLabel: string) => {
    if (!approve && !window.confirm(`Refuser la demande de « ${schoolLabel} » ? Le compte restera un compte élève.`)) return;
    setReviewing(uid);
    setActionError("");
    try {
      await invokeFunction("review-school-application", { uid, approve });
      await load();
    } catch (err) {
      setActionError(friendlyFunctionError(err));
    } finally {
      setReviewing(null);
    }
  };

  const create = async (e: FormEvent) => {
    e.preventDefault();
    setCreateError("");
    setCreating(true);
    try {
      await invokeFunction("create-school", { name, managerEmail });
      setName("");
      setManagerEmail("");
      await load();
    } catch (err) {
      setCreateError(friendlyFunctionError(err));
    } finally {
      setCreating(false);
    }
  };

  const generate = async (school: SchoolRow) => {
    setBusySchool(school.id);
    setActionError("");
    try {
      const res = await invokeFunction<{ codes: string[] }>("generate-school-codes", {
        schoolId: school.id,
        count,
        validityDays: 90,
      });
      setFresh({ schoolId: school.id, codes: res.codes });
      await load();
    } catch (err) {
      setActionError(friendlyFunctionError(err));
    } finally {
      setBusySchool(null);
    }
  };

  return (
    <div className="space-y-8">
      {requests.length > 0 && (
        <section className="rounded-xl border border-amber-300 bg-amber-50 p-5 dark:border-amber-900 dark:bg-amber-950/30">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            {requests.length} demande{requests.length > 1 ? "s" : ""} d’inscription d’auto-école
          </h2>
          <ul className="mt-3 divide-y divide-amber-200/70 dark:divide-amber-900/60">
            {requests.map((r) => {
              const label = r.requested_school_name || "Auto-école";
              const wa = (r.phone ?? "").replace(/\D/g, "");
              return (
                <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-slate-900 dark:text-white">{label}</span>
                    <span className="block text-sm text-slate-700 dark:text-slate-300">
                      Directeur : {(r.display_name ?? "").trim() || "—"} · {r.email}
                    </span>
                    <span className="block text-xs text-slate-600 dark:text-slate-400">
                      {r.phone ? (
                        <>
                          WhatsApp :{" "}
                          <a className="font-semibold text-emerald-800 underline dark:text-emerald-300" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">
                            {r.phone}
                          </a>
                        </>
                      ) : (
                        "WhatsApp non renseigné"
                      )}
                      {r.created_at ? ` · demande du ${new Date(r.created_at).toLocaleDateString("fr-FR")}` : ""}
                    </span>
                  </span>
                  <span className="flex gap-2">
                    <button type="button" disabled={reviewing === r.id} onClick={() => void review(r.id, true, label)} className={btnPrimary}>
                      {reviewing === r.id ? "…" : "Approuver"}
                    </button>
                    <button type="button" disabled={reviewing === r.id} onClick={() => void review(r.id, false, label)} className={btn}>
                      Refuser
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <form onSubmit={create} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Nouvelle auto-école</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Le gérant doit d’abord avoir créé son compte sur l’application : il accédera alors à l’onglet « Mon auto-école ».
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <input className={input} placeholder="Nom de l’auto-école" value={name} onChange={(e) => setName(e.target.value)} aria-label="Nom de l’auto-école" required />
          <input className={input} type="email" placeholder="Email du gérant" value={managerEmail} onChange={(e) => setManagerEmail(e.target.value)} aria-label="Email du gérant" required />
          <button type="submit" disabled={creating} className={btnPrimary}>
            {creating ? "Création…" : "Créer"}
          </button>
        </div>
        {createError && <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{createError}</p>}
      </form>

      {loadError && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">{loadError}</p>}
      {actionError && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">{actionError}</p>}

      {loading ? (
        <p className="text-sm text-slate-500" role="status">Chargement…</p>
      ) : schools.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
          Aucune auto-école pour l’instant. Créez-en une ci-dessus.
        </p>
      ) : (
        <ul className="space-y-4">
          {schools.map((school) => {
            const schoolCodes = codes.filter((c) => c.school_id === school.id);
            const used = schoolCodes.filter((c) => c.used_by).length;
            const available = schoolCodes.filter((c) => !c.used_by && new Date(c.expires_at).getTime() > Date.now()).length;
            const students = profiles.filter((p) => p.school_id === school.id).length;
            const justMade = fresh?.schoolId === school.id ? fresh.codes : null;
            return (
              <li key={school.id} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{school.name}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Gérant : {school.owner_id ? emailById[school.owner_id] ?? "—" : "—"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {students} élève{students > 1 ? "s" : ""} · {used} code{used > 1 ? "s" : ""} utilisé{used > 1 ? "s" : ""} · {available} disponible{available > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="sr-only" htmlFor={`count-${school.id}`}>Nombre de codes</label>
                    <select
                      id={`count-${school.id}`}
                      value={count}
                      onChange={(e) => setCount(Number(e.target.value))}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    >
                      {[5, 10, 20, 50, 100, 200].map((n) => (
                        <option key={n} value={n}>{n} codes</option>
                      ))}
                    </select>
                    <button type="button" disabled={busySchool === school.id} onClick={() => generate(school)} className={btnPrimary}>
                      {busySchool === school.id ? "Génération…" : "Générer un lot"}
                    </button>
                    <button type="button" className={btn} onClick={() => setViewCodes(viewCodes === school.id ? null : school.id)}>
                      {viewCodes === school.id ? "Masquer les codes" : "Voir les codes"}
                    </button>
                  </div>
                </div>

                {justMade && (
                  <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
                    <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-300">
                      {justMade.length} codes générés, valables 90 jours. Le gérant les retrouve dans son espace.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" className={btn} onClick={() => run("fresh", justMade.map(formatCode).join("\n"))}>
                        {copied === "fresh" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copied === "fresh" ? "Copié" : "Copier tous les codes"}
                      </button>
                      <button type="button" className={btn} onClick={() => downloadCsv(school.name, justMade.map(formatCode))}>
                        <Download className="h-3.5 w-3.5" />
                        Télécharger (CSV)
                      </button>
                      <button type="button" className={btn} onClick={() => setFresh(null)}>Fermer</button>
                    </div>
                  </div>
                )}

                {viewCodes === school.id && (
                  <div className="mt-4">
                    <SchoolCodesList codes={schoolCodes} schoolName={school.name} usersById={nameById} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
