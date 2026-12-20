import { Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { contactLink } from "../lib/access";

interface LockedViewProps {
  title: string;
  description?: string;
  onActivate: () => void;
  onBack?: () => void;
  backLabel?: string;
}

/** Écran affiché à la place d'un contenu réservé aux comptes activés. */
export function LockedView({ title, description, onActivate, onBack, backLabel = "Retour" }: LockedViewProps) {
  const { user } = useAuth();
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
        <Lock className="h-5 w-5" aria-hidden="true" />
      </span>
      <h1 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {description ??
          "Ce contenu est réservé aux comptes activés. Le mode découverte donne accès à 2 chapitres et à la série 1."}
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={onActivate}
          className="cursor-pointer rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          J’ai un code
        </button>
        <a
          href={contactLink(user?.email)}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          Demander un code
        </a>
      </div>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mt-4 cursor-pointer text-sm text-slate-600 hover:underline dark:text-slate-300"
        >
          {backLabel}
        </button>
      )}
    </div>
  );
}
