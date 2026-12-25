import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";
import { invokeFunction, supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";
import { enablePush } from "../lib/push";
import { navigate, useRoute } from "../lib/router";
import { AdminSchools } from "./AdminSchools";
import { friendlyFunctionError } from "../lib/errors";
import type { AccountStatus } from "../context/AuthContext";

interface UserRow {
  uid: string;
  email: string;
  displayName?: string;
  status: AccountStatus;
  createdAt?: string | null;
  codeGeneratedAt?: string | null;
  phone: string;
  lastSeenAt: string | null;
  schoolName: string;
}

interface ProfileRow {
  id: string;
  email: string;
  display_name: string | null;
  status: AccountStatus;
  created_at: string | null;
  code_generated_at: string | null;
  phone: string | null;
  last_seen_at: string | null;
  school_id: string | null;
}

interface GeneratedCode {
  phone?: string;
  uid: string;
  email: string;
  code: string;
  expiresAt: number;
  emailSent: boolean;
}

const isOnline = (r: UserRow) => !!r.lastSeenAt && Date.now() - Date.parse(r.lastSeenAt) < 180000;

function ago(value?: string | null) {
  const t = value ? Date.parse(value) : NaN;
  if (Number.isNaN(t)) return "—";
  const min = Math.max(0, Math.round((Date.now() - t) / 60000));
  if (min < 1) return "à l’instant";
  if (min < 60) return `il y a ${min} min`;
  const h = Math.round(min / 60);
  if (h < 48) return `il y a ${h} h`;
  return `il y a ${Math.round(h / 24)} jours`;
}

/** Numéro au format wa.me ; 10 chiffres commençant par 01 = Bénin. */
const waNumber = (p = "") => {
  const d = p.replace(/\D/g, "").replace(/^00/, "");
  return /^01\d{8}$/.test(d) ? `229${d}` : d;
};

type Filter = "pending" | "active" | "online" | "all";

const STATUS_LABEL: Record<AccountStatus, string> = {
  pending: "En attente",
  active: "Actif",
  revoked: "Suspendu",
};

const STATUS_STYLE: Record<AccountStatus, string> = {
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  active: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  revoked: "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300",
};

function formatDate(value?: string | null) {
  const d = value ? new Date(value) : null;
  return d && !Number.isNaN(d.getTime())
    ? d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })
    : "—";
}

function AccountsPanel() {
  const { user } = useAuth();
  const [notice, setNotice] = useState("");
  const [rows, setRows] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [filter, setFilter] = useState<Filter>("pending");
  const [search, setSearch] = useState("");
  const [sendEmail, setSendEmail] = useState(false);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");
  const [generated, setGenerated] = useState<GeneratedCode | null>(null);
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState<UserRow | null>(null);

  const load = useCallback(async () => {
    if (!supabase) return;
    const [{ data, error }, schoolsRes] = await Promise.all([
      supabase
        .from("profiles")
        .select("id, email, display_name, status, created_at, code_generated_at, phone, last_seen_at, school_id")
        .order("created_at", { ascending: false })
        .limit(300),
      supabase.from("schools").select("id, name"),
    ]);
    const schoolNames = new Map<string, string>(((schoolsRes.data ?? []) as { id: string; name: string }[]).map((x) => [x.id, x.name]));
    if (error) {
      setLoadError("Impossible de charger les comptes. Vérifiez que vous êtes connecté avec le compte administrateur.");
    } else {
      setLoadError("");
      setRows(
        (data as ProfileRow[]).map((r) => ({
          uid: r.id,
          email: r.email,
          displayName: r.display_name ?? "",
          status: r.status,
          createdAt: r.created_at,
          codeGeneratedAt: r.code_generated_at,
          phone: r.phone ?? "",
          lastSeenAt: r.last_seen_at,
          schoolName: r.school_id ? schoolNames.get(r.school_id) ?? "" : "",
        }))
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 30000);
    const onFocus = () => void load();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  const counts = useMemo(
    () => ({
      pending: rows.filter((r) => r.status === "pending").length,
      active: rows.filter((r) => r.status === "active").length,
      online: rows.filter(isOnline).length,
      all: rows.length,
    }),
    [rows]
  );

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter === "online") {
        if (!isOnline(r)) return false;
      } else if (filter !== "all" && r.status !== filter) return false;
      if (!term) return true;
      return r.email.toLowerCase().includes(term) || (r.displayName ?? "").toLowerCase().includes(term);
    });
  }, [rows, filter, search]);

  const generate = async (row: UserRow) => {
    setBusyUid(row.uid);
    setActionError("");
    setCopied(false);
    try {
      const res = await invokeFunction<{ code: string; expiresAt: number; emailSent: boolean }>(
        "generate-access-code",
        { uid: row.uid, sendEmail }
      );
      setGenerated({ uid: row.uid, email: row.email, phone: row.phone, ...res });
      setPreview(null);
      void load();
    } catch (err) {
      setActionError(friendlyFunctionError(err));
    } finally {
      setBusyUid(null);
    }
  };

  const setStatus = async (row: UserRow, status: AccountStatus) => {
    const confirmMsg =
      status === "revoked"
        ? `Suspendre l'accès de ${row.email} ?`
        : status === "active"
          ? `Activer ${row.email} sans code ?`
          : `Remettre ${row.email} en attente ?`;
    if (!window.confirm(confirmMsg)) return;
    setBusyUid(row.uid);
    setActionError("");
    try {
      const res = await invokeFunction<{ emailSent?: boolean }>("set-user-status", { uid: row.uid, status });
      setNotice(status !== "active" ? "" : res.emailSent ? `Mail « compte actif » envoyé à ${row.email}.` : `Compte activé, mais aucun mail envoyé à ${row.email}.`);
      void load();
      if (generated?.uid === row.uid) setGenerated(null);
    } catch (err) {
      setActionError(friendlyFunctionError(err));
    } finally {
      setBusyUid(null);
    }
  };

  const shareText = (g: GeneratedCode) =>
    `Bonjour, voici votre code de connexion TROPTOP Code Bénin : ${g.code}\n\n` +
    `1) Ouvrez l'application :\n${window.location.origin}${window.location.pathname}\n\n` +
    `2) Connectez-vous avec ${g.email}\n3) Saisissez ce code dans « Activer mon accès ».`;

  const copyCode = async (g: GeneratedCode) => {
    try {
      await navigator.clipboard.writeText(g.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setActionError("Copie impossible : sélectionnez le code manuellement.");
    }
  };

  const tabClass = (f: Filter) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      filter === f
        ? "bg-emerald-700 text-white dark:bg-emerald-600"
        : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
    }`;

  const btn =
    "rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800";

  return (
    <section className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Administration</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Générez un code de connexion pour chaque utilisateur après réception de son paiement, puis envoyez-le-lui.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {[["En attente de validation", counts.pending], ["En ligne maintenant", rows.filter(isOnline).length]].map(([label, n]) => (
          <div key={label} className="rounded-xl bg-slate-100 p-3 text-sm dark:bg-slate-800">
            {label}
            <div className="text-2xl font-bold">{n}</div>
          </div>
        ))}
      </div>
      <button type="button" className={`${btn} mt-3`} onClick={async () => user && setNotice(await enablePush(user.uid))}>
        Activer les notifications sur cet appareil
      </button>
      {notice && <p role="status" className="mt-2 text-sm">{notice}</p>}

      {counts.pending > 0 && (
        <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {counts.pending} membre{counts.pending > 1 ? "s" : ""} à valider
            </h2>
            <button type="button" className={btn} onClick={() => setFilter("pending")}>
              Voir tous
            </button>
          </div>
          <ul className="mt-3 divide-y divide-amber-200/70 dark:divide-amber-900/60">
            {rows
              .filter((r) => r.status === "pending")
              .slice(0, 5)
              .map((r) => (
                <li key={r.uid} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-slate-900 dark:text-white">{r.displayName || r.email}</span>
                    <span className="block truncate text-xs text-slate-600 dark:text-slate-300">
                      {r.displayName ? `${r.email} · ` : ""}inscrit {ago(r.createdAt)}
                      {r.schoolName ? ` · auto-école ${r.schoolName}` : ""}
                      {r.phone ? ` · WhatsApp ${r.phone}` : ""}
                    </span>
                  </span>
                  <button type="button" disabled={busyUid === r.uid} className={`${btn} border-emerald-600 text-emerald-800 dark:text-emerald-300`} onClick={() => setPreview(r)}>
                    Aperçu et code
                  </button>
                </li>
              ))}
          </ul>
        </div>
      )}

      {preview && (
        <div className="mt-5 rounded-xl border border-emerald-300 bg-white p-4 dark:border-emerald-800 dark:bg-slate-900" role="dialog" aria-label="Aperçu avant génération du code">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Aperçu avant de générer le code</h2>
          <dl className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-[auto_1fr]">
            <dt className="text-slate-500">Nom</dt>
            <dd className="font-medium text-slate-900 dark:text-white">{preview.displayName || "Sans nom"}</dd>
            <dt className="text-slate-500">Email</dt>
            <dd className="text-slate-900 dark:text-white">{preview.email}</dd>
            <dt className="text-slate-500">WhatsApp</dt>
            <dd className="text-slate-900 dark:text-white">{preview.phone || "non renseigné : vous choisirez le contact à l’envoi"}</dd>
            <dt className="text-slate-500">Auto-école</dt>
            <dd className="text-slate-900 dark:text-white">{preview.schoolName || "aucune"}</dd>
            <dt className="text-slate-500">Inscrit</dt>
            <dd className="text-slate-900 dark:text-white">{formatDate(preview.createdAt)} ({ago(preview.createdAt)})</dd>
          </dl>
          {preview.schoolName && (
            <p className="mt-3 rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              Cet élève a choisi <strong>{preview.schoolName}</strong> : son code est normalement remis par son moniteur. Vous pouvez
              quand même lui en donner un.
            </p>
          )}
          <label className="mt-3 flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
            <input type="checkbox" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />
            Envoyer aussi le code par email
          </label>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busyUid === preview.uid}
              onClick={() => void generate(preview)}
              className="cursor-pointer rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60 dark:bg-emerald-600"
            >
              {busyUid === preview.uid ? "Génération…" : preview.codeGeneratedAt ? "Régénérer le code" : "Générer le code"}
            </button>
            <button type="button" className={btn} onClick={() => setPreview(null)}>
              Annuler
            </button>
          </div>
        </div>
      )}

      {generated && (
        <div className="mt-5 rounded-xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
          <p className="text-sm text-emerald-900 dark:text-emerald-200">
            Code pour <span className="font-semibold">{generated.email}</span> (valable jusqu'au{" "}
            {new Date(generated.expiresAt).toLocaleDateString("fr-FR")}). Il n'est affiché qu'une seule fois : copiez-le maintenant.
          </p>
          <p className="my-3 select-all text-center font-mono text-2xl font-bold tracking-widest text-emerald-900 dark:text-emerald-100">
            {generated.code}
          </p>
          {generated.emailSent && (
            <p className="mb-2 text-center text-xs text-emerald-800 dark:text-emerald-300">Code également envoyé par email à l'utilisateur.</p>
          )}
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" className={`${btn} inline-flex items-center gap-1.5 bg-white dark:bg-slate-900`} onClick={() => copyCode(generated)}>
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copié" : "Copier le code"}
            </button>
            <a
              className={`${btn} inline-flex items-center gap-1.5 bg-white dark:bg-slate-900`}
              href={`https://wa.me/${waNumber(generated.phone)}?text=${encodeURIComponent(shareText(generated))}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {generated.phone ? "Envoyer par WhatsApp à cet élève" : "Envoyer par WhatsApp"}
            </a>
            <a
              className={`${btn} bg-white dark:bg-slate-900`}
              href={`mailto:${generated.email}?subject=${encodeURIComponent("Votre code de connexion TROPTOP Code Bénin")}&body=${encodeURIComponent(shareText(generated))}`}
            >
              Écrire un email
            </a>
            <button type="button" className={btn} onClick={() => setGenerated(null)}>
              Fermer
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button type="button" className={tabClass("pending")} onClick={() => setFilter("pending")}>
          En attente ({counts.pending})
        </button>
        <button type="button" className={tabClass("active")} onClick={() => setFilter("active")}>
          Actifs ({counts.active})
        </button>
        <button type="button" className={tabClass("online")} onClick={() => setFilter("online")}>
          En ligne ({counts.online})
        </button>
        <button type="button" className={tabClass("all")} onClick={() => setFilter("all")}>
          Tous ({counts.all})
        </button>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un email ou un nom"
          className="ml-auto w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm sm:w-64 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
        />
      </div>


      {actionError && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
          {actionError}
        </p>
      )}

      <div className="mt-4 space-y-2">
        {loading && <p className="text-sm text-slate-500">Chargement…</p>}
        {loadError && <p className="text-sm text-red-600">{loadError}</p>}
        {!loading && !loadError && visible.length === 0 && (
          <p className="rounded-lg border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500 dark:border-slate-700">
            Aucun compte dans cette vue.
          </p>
        )}
        {visible.map((row) => (
          <div
            key={row.uid}
            className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-slate-900 dark:text-white">{row.displayName || "Sans nom"}</p>
              <p className="truncate text-sm text-slate-600 dark:text-slate-300">{row.email}</p>
              <p className="text-xs text-slate-500">
                {isOnline(row) ? <span className="font-semibold text-emerald-600">● En ligne</span>
                  : `Dernière connexion : ${row.lastSeenAt ? `${new Date(row.lastSeenAt).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })} (${ago(row.lastSeenAt)})` : "—"}`}
                {row.schoolName && ` · Auto-école : ${row.schoolName}`}
                {row.phone && ` · WhatsApp : ${row.phone}`}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className={`rounded-full px-2 py-0.5 font-medium ${STATUS_STYLE[row.status]}`}>{STATUS_LABEL[row.status]}</span>
                <span>Inscrit le {formatDate(row.createdAt)}</span>
                {row.codeGeneratedAt && <span>· Code généré le {formatDate(row.codeGeneratedAt)}</span>}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {row.status === "pending" && (
                <>
                  <button type="button" disabled={busyUid === row.uid} onClick={() => setPreview(row)} className={`${btn} border-emerald-600 text-emerald-800 dark:text-emerald-300`}>
                    {row.codeGeneratedAt ? "Régénérer le code" : "Générer le code"}
                  </button>
                  <button type="button" disabled={busyUid === row.uid} onClick={() => setStatus(row, "active")} className={btn}>
                    Activer sans code
                  </button>
                </>
              )}
              {row.status === "active" && (
                <button type="button" disabled={busyUid === row.uid} onClick={() => setStatus(row, "revoked")} className={btn}>
                  Suspendre
                </button>
              )}
              {row.status === "revoked" && (
                <button type="button" disabled={busyUid === row.uid} onClick={() => setStatus(row, "active")} className={btn}>
                  Réactiver
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AdminView() {
  const path = useRoute();
  const tab: "accounts" | "schools" = path === "/admin/auto-ecoles" ? "schools" : "accounts";
  const setTab = (t: "accounts" | "schools") => navigate(t === "schools" ? "/admin/auto-ecoles" : "/admin");
  return (
    <div className="space-y-6">
      <div className="flex gap-1 border-b border-slate-200 dark:border-slate-800" role="tablist">
        {(
          [
            ["accounts", "Comptes"],
            ["schools", "Auto-écoles"],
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
      {tab === "accounts" ? <AccountsPanel /> : <AdminSchools />}
    </div>
  );
}
