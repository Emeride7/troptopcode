import { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";

interface WelcomeDialogProps {
  schoolName: string | null;
  hasPhone: boolean;
  /** Nom de l'auto-école demandée, si ce compte est une demande d'inscription d'auto-école. */
  schoolRequest: string | null;
  onActivate: () => void;
  onClose: () => void;
}

/** Affichée une seule fois à la première connexion d'un compte en attente de validation. */
export function WelcomeDialog({ schoolName, hasPhone, schoolRequest, onActivate, onClose }: WelcomeDialogProps) {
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
            {schoolRequest ? "Demande envoyée : en attente de validation" : "Compte créé : en attente de validation"}
          </h2>
          {schoolRequest && (
            <>
              <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                L’administrateur va examiner la demande d’inscription de <strong>{schoolRequest}</strong> et vous contacter
                {hasPhone ? " sur le WhatsApp indiqué" : " par email"}. Une fois validée, l’espace <strong>Mon auto-école</strong> apparaît : suivi de vos
                élèves et codes d’accès à distribuer.
              </p>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full cursor-pointer rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                >
                  Compris
                </button>
              </div>
            </>
          )}
          {!schoolRequest && (<>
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
          </>)}
        </div>
      </div>
    </div>
  );
}
