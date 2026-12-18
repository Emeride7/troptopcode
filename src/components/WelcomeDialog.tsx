import { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";

interface WelcomeDialogProps {
  schoolName: string | null;
  hasPhone: boolean;
  onActivate: () => void;
  onClose: () => void;
}

/** Affichée une seule fois à la première connexion d'un compte en attente de validation. */
export function WelcomeDialog({ schoolName, hasPhone, onActivate, onClose }: WelcomeDialogProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/60 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <div className="sheet-up w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-slate-900">
        <div className="flag-stripe" aria-hidden="true" />
        <div className="p-6">
          <CheckCircle2 className="h-10 w-10 text-emerald-600" aria-hidden="true" />
          <h2 id="welcome-title" className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-white">
            Compte créé : en attente de validation
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {schoolName ? (
              <>Votre moniteur de <strong>{schoolName}</strong> va vous remettre votre code d’accès.</>
            ) : (
              <>L’administrateur va valider votre compte et vous envoyer votre code d’accès.</>
            )}{" "}
            {hasPhone ? "Vous le recevrez sur le WhatsApp que vous avez indiqué." : "Vous le recevrez par email, ou par WhatsApp si vous ajoutez votre numéro dans « Activer mon accès »."}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            En attendant, profitez du <strong>mode découverte gratuit</strong> : 2 chapitres, la série 1, un extrait des
            panneaux et du simulateur.
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              Commencer à réviser
            </button>
            <button
              type="button"
              onClick={onActivate}
              className="cursor-pointer rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              J’ai déjà un code
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
