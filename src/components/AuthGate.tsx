import { useState, type ReactNode } from "react";
import { useAuth } from "../context/AuthContext";
import { ADMIN_EMAIL, isSupabaseConfigured } from "../lib/supabase";
import { ActivationView } from "./ActivationView";
import { AuthShell, primaryButtonClass, secondaryButtonClass } from "./AuthShell";
import { AuthView } from "./AuthView";
import { PasswordRecoveryView } from "./PasswordRecoveryView";

function AdminVerifyNotice() {
  const { user, sendVerification, refreshUser, logout } = useAuth();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<void>, ok: string) => {
    setBusy(true);
    setMsg("");
    try {
      await fn();
      setMsg(ok);
    } catch {
      setMsg("Une erreur est survenue. Réessayez dans un instant.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Vérifiez votre email administrateur"
      subtitle={`Pour des raisons de sécurité, ${user?.email} doit être vérifié avant d'accéder à l'administration. Le plus simple : vous déconnecter et utiliser « Continuer avec Google ».`}
    >
      <div className="space-y-3">
        <button type="button" disabled={busy} className={secondaryButtonClass} onClick={() => run(sendVerification, "Email de vérification envoyé.")}>
          Envoyer l'email de vérification
        </button>
        <button type="button" disabled={busy} className={primaryButtonClass} onClick={() => run(refreshUser, "Vérification actualisée.")}>
          J'ai vérifié mon email
        </button>
        {msg && <p className="text-center text-sm text-slate-600 dark:text-slate-300">{msg}</p>}
        <button type="button" onClick={logout} className="w-full text-center text-sm text-slate-600 hover:underline dark:text-slate-300">
          Se déconnecter
        </button>
      </div>
    </AuthShell>
  );
}

export function AuthGate({ children }: { children: ReactNode }) {
  const { user, loading, profile, recovery } = useAuth();

  if (!isSupabaseConfigured) {
    return (
      <AuthShell
        title="Configuration Supabase manquante"
        subtitle="Copiez .env.example vers .env.local et renseignez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY de votre projet Supabase, puis relancez l'application."
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">Voir SUPABASE_SETUP.md pour la procédure complète.</p>
      </AuthShell>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <p className="text-sm text-slate-500 dark:text-slate-400" role="status">
          Chargement…
        </p>
      </div>
    );
  }

  if (!user) return <AuthView />;
  if (recovery) return <PasswordRecoveryView />;

  const isAdminEmail = (user.email ?? "").toLowerCase() === ADMIN_EMAIL;
  if (isAdminEmail && !user.emailVerified) return <AdminVerifyNotice />;

  if (profile?.status === "revoked") return <ActivationView />;

  return <>{children}</>;
}
