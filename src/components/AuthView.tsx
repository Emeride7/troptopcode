import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { friendlyAuthError } from "../lib/errors";
import { navigate, useRoute } from "../lib/router";
import { isAuthPath } from "../lib/routes";
import { AuthShell, inputClass, primaryButtonClass, secondaryButtonClass } from "./AuthShell";

type Mode = "login" | "signup" | "reset";

export function AuthView() {
  const { signIn, signUp, signInWithGoogle, resetPassword, listSchools, resendConfirmation } = useAuth();
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [canResend, setCanResend] = useState(false);
  const [schools, setSchools] = useState<{ id: string; name: string }[]>([]);
  const [phone, setPhone] = useState("");
  const [schoolId, setSchoolId] = useState("");
  const path = useRoute();
  const mode: Mode = path.startsWith("/inscription") ? "signup" : path === "/mot-de-passe-oublie" ? "reset" : "login";
  const isSchool = path === "/inscription/auto-ecole";
  const [schoolName, setSchoolName] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  // Adresse inconnue pour un visiteur non connecté : on mémorise la page demandée et on affiche la connexion.
  useEffect(() => {
    if (isAuthPath(path)) return;
    try {
      if (path !== "/") sessionStorage.setItem("troptop_next", path);
    } catch {
      // stockage indisponible
    }
    navigate("/connexion", { replace: true });
  }, [path]);

  useEffect(() => {
    if (mode !== "signup" || isSchool || schools.length > 0) return;
    let cancelled = false;
    void listSchools().then((list) => !cancelled && setSchools(list));
    return () => {
      cancelled = true;
    };
  }, [mode, isSchool, schools.length, listSchools]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  const resend = async (address: string) => {
    setError("");
    setInfo("");
    setBusy(true);
    try {
      await resendConfirmation(address);
      setInfo("Email de confirmation renvoyé. Regardez aussi vos spams.");
      setCooldown(60);
    } catch (err) {
      setError(friendlyAuthError(err));
      setCooldown(60);
    } finally {
      setBusy(false);
    }
  };

  const switchMode = (m: Mode) => {
    navigate(m === "login" ? "/connexion" : m === "signup" ? "/inscription" : "/mot-de-passe-oublie");
    setError("");
    setInfo("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    if (mode === "signup" && isSchool && schoolName.trim().length < 2) {
      setError("Indiquez le nom de l'auto-école.");
      return;
    }
    if (mode === "signup" && name.trim().length < 2) {
      setError(isSchool ? "Indiquez le nom du directeur." : "Indiquez votre nom.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "login") await signIn(email, password);
      else if (mode === "signup") {
        const { needsConfirmation } = await signUp(email, password, name, schoolId || null, phone, isSchool ? { name: schoolName } : undefined);
        if (needsConfirmation) {
          setConfirmEmail(email.trim());
          setCooldown(60);
        }
      }
      else {
        await resetPassword(email);
        setInfo("Si un compte existe avec cet email, un lien de réinitialisation vient d'être envoyé.");
      }
    } catch (err) {
      setError(friendlyAuthError(err));
      setCanResend((err as { code?: string })?.code === "email_not_confirmed");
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

  const title = mode === "login" ? "Connexion" : mode === "signup" ? (isSchool ? "Inscrire mon auto-école" : "Créer un compte") : "Mot de passe oublié";
  const subtitle =
    mode === "signup" && isSchool
      ? "Votre demande est examinée par l'administrateur. Une fois validée, vous recevez un espace pour suivre vos élèves et distribuer vos codes d'accès."
      : mode === "signup"
      ? "Le mode découverte est gratuit. Pour l'accès complet, votre code vous est remis par votre moniteur (si vous choisissez votre auto-école) ou par l'administrateur après paiement."
      : mode === "reset"
        ? "Entrez votre email pour recevoir un lien de réinitialisation."
        : "Connectez-vous pour accéder à votre révision.";

  if (confirmEmail) {
    return (
      <AuthShell title="Vérifiez votre email" subtitle="Votre compte est créé.">
        <div className="space-y-4 text-sm text-slate-700 dark:text-slate-200">
          <p className="rounded-lg bg-emerald-50 px-4 py-3 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
            Nous avons envoyé un email de confirmation à <strong>{confirmEmail}</strong>. Ouvrez-le (regardez aussi vos
            spams) et cliquez sur le lien, puis revenez vous connecter.
          </p>
          <p>
            {isSchool ? (
              <>Ensuite, votre demande d’auto-école sera <strong>examinée par l’administrateur</strong>, qui vous contactera.</>
            ) : (
              <>
                Ensuite, votre compte sera <strong>en attente de validation</strong> : votre code vous sera remis par votre
                moniteur ou par l’administrateur. En attendant, le mode découverte est gratuit.
              </>
            )}
          </p>
          {info && <p role="status" className="text-emerald-700 dark:text-emerald-400">{info}</p>}
          {error && <p role="alert" className="text-red-600 dark:text-red-400">{error}</p>}
          <button
            type="button"
            disabled={busy || cooldown > 0}
            onClick={() => void resend(confirmEmail)}
            className={`${secondaryButtonClass} w-full`}
          >
            {cooldown > 0 ? `Renvoyer l’email (dans ${cooldown} s)` : "Renvoyer l’email de confirmation"}
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirmEmail(null);
              switchMode("login");
            }}
            className="w-full text-center text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Retour à la connexion
          </button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title={title} subtitle={subtitle}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {mode === "signup" && (
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800" role="tablist" aria-label="Type de compte">
            <button
              type="button"
              role="tab"
              aria-selected={!isSchool}
              onClick={() => navigate("/inscription")}
              className={`cursor-pointer rounded-md px-3 py-2 text-sm font-semibold ${!isSchool ? "bg-white text-emerald-800 shadow-sm dark:bg-slate-900 dark:text-emerald-300" : "text-slate-600 dark:text-slate-300"}`}
            >
              Je suis un élève
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isSchool}
              onClick={() => navigate("/inscription/auto-ecole")}
              className={`cursor-pointer rounded-md px-3 py-2 text-sm font-semibold ${isSchool ? "bg-white text-emerald-800 shadow-sm dark:bg-slate-900 dark:text-emerald-300" : "text-slate-600 dark:text-slate-300"}`}
            >
              Je suis une auto-école
            </button>
          </div>
        )}
        {mode === "signup" && isSchool && (
          <div>
            <label htmlFor="schoolName" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Nom de l’auto-école
            </label>
            <input
              id="schoolName"
              className={inputClass}
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              autoComplete="organization"
              placeholder="Ex. Auto-école Les Palmiers"
            />
          </div>
        )}
        {mode === "signup" && (
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {isSchool ? "Nom du directeur (ou de la directrice)" : "Nom complet"}
            </label>
            <input
              id="name"
              className={inputClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              placeholder={isSchool ? "Ex. Koffi Mensah" : "Ex. Koffi Mensah"}
            />
          </div>
        )}
        {mode === "signup" && (
          <div>
            <label htmlFor="phone" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              {isSchool ? "Numéro WhatsApp de l’auto-école (recommandé)" : "Numéro WhatsApp (facultatif, pour recevoir le code)"}
            </label>
            <input id="phone" type="tel" className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+229 01 XX XX XX XX" autoComplete="tel" />
          </div>
        )}
        {mode === "signup" && !isSchool && schools.length > 0 && (
          <div>
            <label htmlFor="school" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Votre auto-école <span className="font-normal text-slate-500">(facultatif)</span>
            </label>
            <select
              id="school"
              className={inputClass}
              value={schoolId}
              onChange={(e) => setSchoolId(e.target.value)}
            >
              <option value="">Je ne viens d’aucune auto-école</option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            {schoolId && (
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                Votre moniteur vous remettra votre code d’accès. Il pourra voir votre progression.
              </p>
            )}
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
        {canResend && mode === "login" && email.trim() && (
          <button
            type="button"
            disabled={busy || cooldown > 0}
            onClick={() => void resend(email)}
            className="text-sm font-medium text-emerald-700 hover:underline disabled:opacity-60 dark:text-emerald-400"
          >
            {cooldown > 0 ? `Renvoyer l’email de confirmation (dans ${cooldown} s)` : "Renvoyer l’email de confirmation"}
          </button>
        )}
        {info && (
          <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
            {info}
          </p>
        )}

        <button type="submit" disabled={busy} className={primaryButtonClass}>
          {busy ? "Veuillez patienter…" : mode === "login" ? "Se connecter" : mode === "signup" ? (isSchool ? "Envoyer ma demande" : "Créer mon compte") : "Envoyer le lien"}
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
