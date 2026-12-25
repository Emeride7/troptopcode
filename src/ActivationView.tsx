import { useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { ADMIN_EMAIL, supabase } from "../lib/supabase";
import { contactLink } from "../lib/access";
import { CheckCircle2 } from "lucide-react";
import { useEffect } from "react";
import { AuthShell, inputClass, primaryButtonClass, secondaryButtonClass } from "./AuthShell";

function useActivationForm() {
  const { user, profile, logout, redeemCode, profileError } = useAuth();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const revoked = profile?.status === "revoked";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (code.replace(/[^a-z0-9]/gi, "").length < 8) {
      setError("Saisissez le code complet que vous avez reçu.");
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

  return { user, profile, logout, profileError, code, setCode, busy, error, revoked, handleSubmit };
}

export function ActivationView() {
  const f = useActivationForm();
  return (
    <AuthShell title="Accès suspendu" subtitle="L'accès de ce compte a été suspendu.">
      <a href={`mailto:${ADMIN_EMAIL}`} className={`${secondaryButtonClass} block text-center`}>
        Contacter l'administrateur
      </a>
      <button type="button" onClick={f.logout} className="mt-4 w-full text-center text-sm text-slate-600 hover:underline dark:text-slate-300">
        Se déconnecter
      </button>
    </AuthShell>
  );
}

/** Page « Activer mon accès », dans l'application (le mode découverte reste utilisable). */
export function ActivationPanel({ onDone }: { onDone: () => void }) {
  const f = useActivationForm();
  const { isActive, mySchool, listSchools, setMySchool, profile } = useAuth();
  const [schools, setSchools] = useState<{ id: string; name: string }[]>([]);
  const [schoolBusy, setSchoolBusy] = useState(false);
  const [schoolError, setSchoolError] = useState("");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [phoneMsg, setPhoneMsg] = useState("");
  const savePhone = async () => {
    const res = await supabase?.rpc("set_my_phone", { p_phone: phone });
    setPhoneMsg(res && !res.error ? "Numéro enregistré." : "Enregistrement impossible.");
  };

  useEffect(() => {
    let cancelled = false;
    void listSchools().then((list) => !cancelled && setSchools(list));
    return () => {
      cancelled = true;
    };
  }, [listSchools]);

  const changeSchool = async (value: string) => {
    setSchoolBusy(true);
    setSchoolError("");
    try {
      await setMySchool(value || null);
    } catch {
      setSchoolError("Impossible d’enregistrer ce choix. Réessayez.");
    } finally {
      setSchoolBusy(false);
    }
  };

  if (isActive) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center dark:border-emerald-900 dark:bg-emerald-950/30">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
        <h1 className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-white">Votre accès est activé</h1>
        {mySchool && (
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Auto-école : {mySchool.name}</p>
        )}
        <button
          type="button"
          onClick={onDone}
          className="mt-6 cursor-pointer rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          Commencer à réviser
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
      <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">Activer mon accès complet</h1>
      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
        Saisissez le code reçu de votre auto-école, ou de l’administrateur après paiement. Il débloque tous les chapitres,
        les 5 séries, les examens blancs, les panneaux et le simulateur.
      </p>

      {schools.length > 0 && (
        <div className="mt-6">
          <label htmlFor="my-school" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Votre auto-école <span className="font-normal text-slate-500">(facultatif)</span>
          </label>
          <select
            id="my-school"
            className={inputClass}
            value={mySchool?.id ?? ""}
            disabled={schoolBusy}
            onChange={(e) => void changeSchool(e.target.value)}
          >
            <option value="">Je ne viens d’aucune auto-école</option>
            {schools.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          {schoolError && <p role="alert" className="mt-1.5 text-xs text-red-700 dark:text-red-400">{schoolError}</p>}
          {mySchool && (
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
              Demandez votre code à votre moniteur de {mySchool.name}. Un code d’une autre auto-école ne sera pas accepté.
            </p>
          )}
        </div>
      )}

      <div className="mt-6">
        <label htmlFor="wa" className="mb-1 block text-sm font-medium">Numéro WhatsApp (facultatif, pour recevoir le code)</label>
        <div className="flex gap-2">
          <input id="wa" type="tel" className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+229 01 XX XX XX XX" />
          <button type="button" disabled={!phone.trim()} onClick={() => void savePhone()} className="rounded-lg border border-slate-300 px-3 text-sm font-medium disabled:opacity-50 dark:border-slate-700">Enregistrer</button>
        </div>
        {phoneMsg && <p role="status" className="mt-1.5 text-xs">{phoneMsg}</p>}
      </div>

      <form onSubmit={f.handleSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="code" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Code d’accès
          </label>
          <input
            id="code"
            className={`${inputClass} text-center font-mono text-base uppercase tracking-widest`}
            value={f.code}
            onChange={(e) => f.setCode(e.target.value.toUpperCase())}
            maxLength={20}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="TROP-XXXX-XXXX"
          />
        </div>
        {(f.error || f.profileError) && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
            {f.error || f.profileError}
          </p>
        )}
        <button type="submit" disabled={f.busy} className={primaryButtonClass}>
          {f.busy ? "Vérification…" : "Activer mon accès"}
        </button>
      </form>

      <p className="mt-4 rounded-lg bg-slate-100 px-3 py-2 text-xs leading-relaxed text-slate-600 dark:bg-slate-800 dark:text-slate-300">
        Si ce code vient d’une auto-école, elle pourra voir votre progression : chapitres terminés et scores aux examens
        blancs. Elle ne voit ni votre mot de passe ni vos autres données.
      </p>

      <p className="mt-5 text-sm text-slate-600 dark:text-slate-300">
        {mySchool ? "Votre moniteur ne répond pas ?" : "Pas encore de code ?"}{" "}
        <a
          href={contactLink(f.user?.email)}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          {mySchool ? "Contacter l’administrateur" : "Demander un code"}
        </a>
      </p>
    </div>
  );
}
