import { useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { friendlyAuthError } from "../lib/errors";
import { AuthShell, inputClass, primaryButtonClass, secondaryButtonClass } from "./AuthShell";

type Mode = "login" | "signup" | "reset";

export function AuthView() {
  const { signIn, signUp, signInWithGoogle, resetPassword } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const switchMode = (m: Mode) => {
    setMode(m);
    setError("");
    setInfo("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    if (mode === "signup" && name.trim().length < 2) {
      setError("Indiquez votre nom.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "login") await signIn(email, password);
      else if (mode === "signup") await signUp(email, password, name);
      else {
        await resetPassword(email);
        setInfo("Si un compte existe avec cet email, un lien de réinitialisation vient d'être envoyé.");
      }
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const title = mode === "login" ? "Connexion" : mode === "signup" ? "Créer un compte" : "Mot de passe oublié";
  const subtitle =
    mode === "signup"
      ? "Après la création du compte, vous recevrez un email. L'administrateur vous communiquera ensuite votre code de connexion après paiement."
      : mode === "reset"
        ? "Entrez votre email pour recevoir un lien de réinitialisation."
        : "Connectez-vous pour accéder à votre révision.";

  return (
    <AuthShell title={title} subtitle={subtitle}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {mode === "signup" && (
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Nom complet
            </label>
            <input
              id="name"
              className={inputClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              placeholder="Ex. Koffi Mensah"
            />
          </div>
        )}
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Email
          </label>
          <input
            id="email"
            type="email"
            className={inputClass}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="vous@exemple.com"
          />
        </div>
        {mode !== "reset" && (
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Mot de passe
            </label>
            <input
              id="password"
              type="password"
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              placeholder="6 caractères minimum"
            />
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </p>
        )}
        {info && (
          <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
            {info}
          </p>
        )}

        <button type="submit" disabled={busy} className={primaryButtonClass}>
          {busy ? "Veuillez patienter…" : mode === "login" ? "Se connecter" : mode === "signup" ? "Créer mon compte" : "Envoyer le lien"}
        </button>
      </form>

      {mode !== "reset" && (
        <>
          <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
            ou
            <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
          </div>
          <button type="button" onClick={handleGoogle} disabled={busy} className={secondaryButtonClass}>
            Continuer avec Google
          </button>
        </>
      )}

      <div className="mt-6 flex flex-col gap-2 text-center text-sm text-slate-600 dark:text-slate-300">
        {mode === "login" && (
          <>
            <button type="button" onClick={() => switchMode("signup")} className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
              Pas de compte ? Créer un compte
            </button>
            <button type="button" onClick={() => switchMode("reset")} className="hover:underline">
              Mot de passe oublié ?
            </button>
          </>
        )}
        {mode !== "login" && (
          <button type="button" onClick={() => switchMode("login")} className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
            Retour à la connexion
          </button>
        )}
      </div>
    </AuthShell>
  );
}
