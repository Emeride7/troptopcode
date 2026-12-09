import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";
import { invokeFunction, supabase } from "../lib/supabase";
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
}

interface ProfileRow {
  id: string;
  email: string;
  display_name: string | null;
  status: AccountStatus;
  created_at: string | null;
  code_generated_at: string | null;
}

interface GeneratedCode {
  uid: string;
  email: string;
  code: string;
  expiresAt: number;
  emailSent: boolean;
}

type Filter = "pending" | "active" | "all";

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

  const load = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("profiles")
      .select("id, email, display_name, status, created_at, code_generated_at")
      .order("created_at", { ascending: false })
      .limit(300);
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
      all: rows.length,
    }),
    [rows]
  );

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter !== "all" && r.status !== filter) return false;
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
      setGenerated({ uid: row.uid, email: row.email, ...res });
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
      await invokeFunction<{ ok: boolean }>("set-user-status", { uid: row.uid, status });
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
    `Ouvrez l'application (${window.location.origin}), connectez-vous avec ${g.email} puis saisissez ce code dans la fenêtre d'activation.`;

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
              href={`https://wa.me/?text=${encodeURIComponent(shareText(generated))}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Envoyer par WhatsApp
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

      <label className="mt-3 flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
        <input type="checkbox" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />
        Envoyer aussi le code par email à l'utilisateur lors de la génération
      </label>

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
              <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className={`rounded-full px-2 py-0.5 font-medium ${STATUS_STYLE[row.status]}`}>{STATUS_LABEL[row.status]}</span>
                <span>Inscrit le {formatDate(row.createdAt)}</span>
                {row.codeGeneratedAt && <span>· Code généré le {formatDate(row.codeGeneratedAt)}</span>}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {row.status === "pending" && (
                <>
                  <button type="button" disabled={busyUid === row.uid} onClick={() => generate(row)} className={`${btn} border-emerald-600 text-emerald-800 dark:text-emerald-300`}>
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
  const [tab, setTab] = useState<"accounts" | "schools">("accounts");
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
