import { useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";

export interface SchoolCodeRow {
  code: string; // forme normalisée TROPXXXXXXXX
  expires_at: string;
  used_by: string | null;
  used_at: string | null;
  reserved_for?: string | null;
  created_at?: string;
}

/** TROPABCD2345 -> TROP-ABCD-2345 */
export function formatCode(code: string): string {
  const c = code.replace(/[^A-Z0-9]/gi, "").toUpperCase();
  return c.length === 12 ? `${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}` : code;
}

const appUrl = () => `${window.location.origin}${window.location.pathname}`;

export function codeMessage(code: string, schoolName?: string): string {
  return (
    `Bonjour, voici votre code d'accès à TROPTOP Code Bénin${schoolName ? ` (${schoolName})` : ""} : ${formatCode(code)}\n\n` +
    `1) Ouvrez ${appUrl()}\n2) Créez votre compte\n3) Saisissez ce code dans « Activer mon accès ».`
  );
}

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function fmtDate(iso: string | null) {
  const d = iso ? new Date(iso) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }) : "—";
}

const btn =
  "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800";

export function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const run = async (key: string, text: string) => {
    if (await copy(text)) {
      setCopied(key);
      window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 1800);
    }
  };
  return { copied, run };
}

interface SchoolCodesListProps {
  codes: SchoolCodeRow[];
  schoolName?: string;
  /** id d'utilisateur -> libellé affiché (nom ou email) */
  usersById?: Record<string, string>;
}

export function SchoolCodesList({ codes, schoolName, usersById = {} }: SchoolCodesListProps) {
  const { copied, run } = useCopy();
  const now = Date.now();
  const status = (c: SchoolCodeRow) =>
    c.used_by ? "used" : new Date(c.expires_at).getTime() < now ? "expired" : c.reserved_for ? "reserved" : "available";
  const available = codes.filter((c) => status(c) === "available");

  if (codes.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
        Aucun code pour l’instant. L’administrateur vous remettra un lot après paiement.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-auto text-sm text-slate-600 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-white">{available.length}</span> à attribuer
          sur {codes.length}
        </p>
        <button
          type="button"
          disabled={available.length === 0}
          className={`${btn} disabled:cursor-not-allowed disabled:opacity-50`}
          onClick={() => run("all", available.map((c) => formatCode(c.code)).join("\n"))}
        >
          {copied === "all" ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied === "all" ? "Copié" : "Copier les codes disponibles"}
        </button>
      </div>

      <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {codes.map((c) => {
          const st = status(c);
          return (
            <li key={c.code} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
              <span className={`font-mono text-sm font-semibold tracking-wider ${st === "available" || st === "reserved" ? "text-slate-900 dark:text-white" : "text-slate-400 line-through"}`}>
                {formatCode(c.code)}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {st === "used" && `Utilisé par ${usersById[c.used_by ?? ""] ?? "un élève"} · ${fmtDate(c.used_at)}`}
                {st === "expired" && `Expiré le ${fmtDate(c.expires_at)}`}
                {st === "reserved" && `Attribué à ${usersById[c.reserved_for ?? ""] ?? "un élève"} · valable jusqu’au ${fmtDate(c.expires_at)}`}
                {st === "available" && `Valable jusqu’au ${fmtDate(c.expires_at)}`}
              </span>
              {(st === "available" || st === "reserved") && (
                <span className="ml-auto flex gap-2">
                  <button type="button" className={btn} onClick={() => run(c.code, formatCode(c.code))}>
                    {copied === c.code ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied === c.code ? "Copié" : "Copier"}
                  </button>
                  <a
                    className={btn}
                    target="_blank"
                    rel="noreferrer"
                    href={`https://wa.me/?text=${encodeURIComponent(codeMessage(c.code, schoolName))}`}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
