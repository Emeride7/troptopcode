import { useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { friendlyAuthError } from "../lib/errors";
import { AuthShell, inputClass, primaryButtonClass } from "./AuthShell";

/** Affiché après un clic sur le lien « Mot de passe oublié » reçu par email. */
export function PasswordRecoveryView() {
  const { updatePassword } = useAuth();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Mot de passe trop court (6 caractères minimum).");
      return;
    }
    setBusy(true);
    try {
      await updatePassword(password);
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Nouveau mot de passe" subtitle="Choisissez un nouveau mot de passe pour votre compte.">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="new-password" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Nouveau mot de passe
          </label>
          <input
            id="new-password"
            type="password"
            className={inputClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
        </div>
        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy} className={primaryButtonClass}>
          {busy ? "Enregistrement…" : "Enregistrer"}
        </button>
      </form>
    </AuthShell>
  );
}
