import { useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { ADMIN_EMAIL } from "../lib/supabase";
import { AuthShell, inputClass, primaryButtonClass, secondaryButtonClass } from "./AuthShell";

export function ActivationView() {
  const { user, profile, logout, redeemCode, profileError } = useAuth();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const revoked = profile?.status === "revoked";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (code.replace(/[^a-z0-9]/gi, "").length < 8) {
      setError("Saisissez le code complet fourni par l'administrateur.");
      return;
    }
    setBusy(true);
    try {
      await redeemCode(code);
      // Le profil passe à "active" : l'application s'ouvre automatiquement.
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setBusy(false);
    }
  };

  if (revoked) {
    return (
      <AuthShell title="Accès suspendu" subtitle="L'accès de ce compte a été suspendu par l'administrateur.">
        <a href={`mailto:${ADMIN_EMAIL}`} className={`${secondaryButtonClass} block text-center`}>
          Contacter l'administrateur
        </a>
        <button type="button" onClick={logout} className="mt-4 w-full text-center text-sm text-slate-600 hover:underline dark:text-slate-300">
          Se déconnecter
        </button>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Activez votre compte"
      subtitle="Votre compte est créé. Pour accéder à l'application, saisissez le code de connexion que l'administrateur vous communique après paiement."
    >
      <p className="mb-4 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700 dark:bg-slate-800 dark:text-slate-200">
        Compte : <span className="font-medium">{user?.email}</span>
      </p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="code" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Code de connexion
          </label>
          <input
            id="code"
            className={`${inputClass} text-center font-mono text-base uppercase tracking-widest`}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={20}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="TROP-XXXX-XXXX"
          />
        </div>
        {(error || profileError) && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
            {error || profileError}
          </p>
        )}
        <button type="submit" disabled={busy} className={primaryButtonClass}>
          {busy ? "Vérification…" : "Valider le code"}
        </button>
      </form>

      <p className="mt-5 text-sm text-slate-600 dark:text-slate-300">
        Pas encore de code ? Un email de {ADMIN_EMAIL} vous explique la marche à suivre. Après paiement, l'administrateur
        vous envoie votre code.{" "}
        <a href={`mailto:${ADMIN_EMAIL}`} className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
          Nous écrire
        </a>
      </p>

      <button type="button" onClick={logout} className="mt-4 w-full text-center text-sm text-slate-600 hover:underline dark:text-slate-300">
        Se déconnecter
      </button>
    </AuthShell>
  );
}
