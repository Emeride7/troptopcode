import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { ADMIN_EMAIL, invokeFunction, supabase } from "../lib/supabase";
import { friendlyFunctionError } from "../lib/errors";

export type AccountStatus = "pending" | "active" | "revoked";

export interface UserProfile {
  email: string;
  displayName?: string;
  status: AccountStatus;
  createdAt?: string | null;
  activatedAt?: string | null;
  schoolId?: string | null;
  /** « school » = demande d'inscription d'une auto-école (en attente de validation par l'administrateur). */
  accountType?: "student" | "school";
  requestedSchoolName?: string;
  phone?: string;
  remindersEnabled?: boolean;
}

export interface SchoolInfo {
  id: string;
  name: string;
}

/** Vue simplifiée de l'utilisateur connecté (indépendante du fournisseur d'authentification). */
export interface AppUser {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  displayName: string;
}

interface AuthContextValue {
  user: AppUser | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  isActive: boolean;
  loading: boolean;
  profileError: string | null;
  recovery: boolean;
  /** Auto-écoles dont l'utilisateur est le gérant. */
  managedSchools: SchoolInfo[];
  /** Vrai quand la liste des auto-écoles de l'utilisateur est chargée. */
  schoolsReady: boolean;
  /** Auto-école à laquelle l'élève est rattaché (via un code de lot). */
  mySchool: SchoolInfo | null;
  /** Crée le compte. `needsConfirmation` = vrai si un email de confirmation doit d'abord être validé. */
  signUp: (
    email: string,
    password: string,
    displayName: string,
    schoolId?: string | null,
    phone?: string,
    /** Renseigné quand une auto-école s'inscrit : nom de l'auto-école (le directeur = displayName). */
    school?: { name: string }
  ) => Promise<{ needsConfirmation: boolean }>;
  /** Renvoie l'email de confirmation d'inscription. */
  resendConfirmation: (email: string) => Promise<void>;
  /** Liste publique des auto-écoles partenaires (nom + id). */
  listSchools: () => Promise<SchoolInfo[]>;
  /** Choisit (ou retire) son auto-école, tant que le compte n'est pas activé. */
  setMySchool: (schoolId: string | null) => Promise<void>;
  /** Active ou coupe les rappels de révision par email. */
  setMyReminders: (enabled: boolean) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  logout: () => Promise<void>;
  redeemCode: (code: string) => Promise<void>;
  sendVerification: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function toAppUser(u: User): AppUser {
  const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
  const name = meta.display_name ?? meta.full_name ?? meta.name ?? "";
  return {
    uid: u.id,
    email: u.email ?? null,
    emailVerified: Boolean(u.email_confirmed_at),
    displayName: String(name),
  };
}

function sameUser(a: AppUser | null, b: AppUser | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return a.uid === b.uid && a.email === b.email && a.emailVerified === b.emailVerified && a.displayName === b.displayName;
}

interface ProfileRow {
  email: string;
  display_name: string | null;
  status: AccountStatus;
  created_at: string | null;
  activated_at: string | null;
  school_id: string | null;
  account_type: "student" | "school" | null;
  requested_school_name: string | null;
  phone: string | null;
  reminders_enabled: boolean | null;
}

function mapProfile(row: ProfileRow): UserProfile {
  return {
    email: row.email,
    displayName: row.display_name ?? "",
    status: row.status,
    createdAt: row.created_at,
    activatedAt: row.activated_at,
    schoolId: row.school_id,
    accountType: row.account_type ?? "student",
    requestedSchoolName: row.requested_school_name ?? "",
    phone: row.phone ?? "",
    remindersEnabled: row.reminders_enabled ?? true,
  };
}

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** Redirection après connexion Google / lien email : la page courante (compatible sous-dossier GitHub Pages). */
const redirectUrl = () => `${window.location.origin}${import.meta.env.BASE_URL}`;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileReady, setProfileReady] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [recovery, setRecovery] = useState(false);
  const [schools, setSchools] = useState<{ id: string; name: string; owner_id: string | null }[]>([]);
  const [schoolsReady, setSchoolsReady] = useState(false);
  const [version, setVersion] = useState(0);

  const applyUser = useCallback((next: AppUser | null) => {
    setUser((prev) => (sameUser(prev, next) ? prev : next));
  }, []);

  // 1) État de connexion
  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      applyUser(data.session ? toAppUser(data.session.user) : null);
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      // Ne rien attendre ici (pas d'appel Supabase) : on met seulement l'état à jour.
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
      applyUser(session ? toAppUser(session.user) : null);
      setAuthReady(true);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [applyUser]);

  const fetchProfile = useCallback(async (uid: string): Promise<UserProfile | null> => {
    if (!supabase) return null;
    const query = supabase
      .from("profiles")
      .select("email, display_name, status, created_at, activated_at, school_id, phone, reminders_enabled, account_type, requested_school_name")
      .eq("id", uid)
      .maybeSingle();
    const timeout = new Promise<never>((_, reject) =>
      window.setTimeout(() => reject(new Error("timeout")), 10000)
    );
    const { data, error } = await Promise.race([Promise.resolve(query), timeout]);
    if (error) throw error;
    return data ? mapProfile(data as ProfileRow) : null;
  }, []);

  // 2) Profil (table profiles) : créé automatiquement en "pending" à l'inscription (trigger SQL)
  useEffect(() => {
    setProfileError(null);
    if (!supabase || !user) {
      setProfile(null);
      setProfileReady(true);
      return;
    }
    let cancelled = false;
    setProfileReady(false);
    void (async () => {
      try {
        for (let attempt = 0; attempt < 4; attempt++) {
          const found = await fetchProfile(user.uid);
          if (cancelled) return;
          if (found) {
            setProfile(found);
            setProfileReady(true);
            return;
          }
          await sleep(800); // le trigger peut avoir quelques instants de retard
        }
        if (!cancelled) {
          setProfile(null);
          setProfileReady(true);
        }
      } catch {
        if (cancelled) return;
        setProfile(null);
        setProfileError("Impossible de lire votre profil. Vérifiez votre connexion.");
        setProfileReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.uid, fetchProfile]); // eslint-disable-line react-hooks/exhaustive-deps

  // Rafraîchit discrètement le profil au retour sur l'onglet tant que le compte n'est pas actif
  // (l'administrateur a pu l'activer entre-temps).
  useEffect(() => {
    if (!user || profile?.status === "active") return;
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      void fetchProfile(user.uid)
        .then((p) => p && setProfile(p))
        .catch(() => undefined);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [user, profile?.status, fetchProfile]);

  // 3) Auto-écoles visibles (la sécurité côté base limite déjà aux siennes : gérée / rattachée)
  useEffect(() => {
    if (!supabase || !user || !profileReady) {
      setSchools([]);
      setSchoolsReady(false);
      return;
    }
    let cancelled = false;
    void supabase
      .from("schools")
      .select("id, name, owner_id")
      .then(({ data, error }) => {
        if (cancelled) return;
        setSchools(error || !data ? [] : (data as { id: string; name: string; owner_id: string | null }[]));
        setSchoolsReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.uid, profileReady, profile?.schoolId]); // eslint-disable-line react-hooks/exhaustive-deps

  const signUp = useCallback(
    async (email: string, password: string, displayName: string, schoolId?: string | null, phone?: string, school?: { name: string }) => {
      if (!supabase) throw new Error("Supabase non configuré");
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            display_name: displayName.trim().slice(0, 80),
            school_id: school ? "" : schoolId || "",
            phone: (phone ?? "").replace(/[^0-9+]/g, "").slice(0, 20),
            account_type: school ? "school" : "student",
            school_name: school ? school.name.trim().slice(0, 120) : "",
          },
        },
      });
      if (error) throw error;
      // Avec la confirmation par email activée, une adresse déjà inscrite ne renvoie pas d'erreur : seulement un utilisateur sans identité.
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        throw Object.assign(new Error("exists"), { code: "user_already_exists" });
      }
      return { needsConfirmation: !data.session };
    },
    []
  );

  const resendConfirmation = useCallback(async (email: string) => {
    if (!supabase) throw new Error("Supabase non configuré");
    const { error } = await supabase.auth.resend({ type: "signup", email: email.trim(), options: { emailRedirectTo: redirectUrl() } });
    if (error) throw error;
  }, []);

  const listSchools = useCallback(async (): Promise<SchoolInfo[]> => {
    if (!supabase) return [];
    const { data, error } = await supabase.rpc("list_schools");
    if (error || !data) return [];
    return (data as SchoolInfo[]).map(({ id, name }) => ({ id, name }));
  }, []);

  const setMyReminders = useCallback(
    async (enabled: boolean) => {
      if (!supabase) throw new Error("Supabase non configuré");
      const { error } = await supabase.rpc("set_my_reminders", { p_enabled: enabled });
      if (error) throw error;
      setProfile((p) => (p ? { ...p, remindersEnabled: enabled } : p));
    },
    []
  );

  const setMySchool = useCallback(
    async (schoolId: string | null) => {
      if (!supabase) throw new Error("Supabase non configuré");
      const { error } = await supabase.rpc("set_my_school", { p_school: schoolId });
      if (error) throw error;
      if (user) {
        const fresh = await fetchProfile(user.uid);
        if (fresh) setProfile(fresh);
      }
    },
    [user, fetchProfile]
  );

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error("Supabase non configuré");
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) throw new Error("Supabase non configuré");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectUrl() },
    });
    if (error) throw error;
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!supabase) throw new Error("Supabase non configuré");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: redirectUrl() });
    if (error) throw error;
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    if (!supabase) throw new Error("Supabase non configuré");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    setRecovery(false);
  }, []);

  const logout = useCallback(async () => {
    setRecovery(false);
    if (!supabase) return;
    await supabase.auth.signOut();
  }, []);

  const redeemCode = useCallback(
    async (code: string) => {
      try {
        await invokeFunction<{ ok: boolean }>("redeem-access-code", { code });
      } catch (err) {
        throw new Error(friendlyFunctionError(err));
      }
      if (user) {
        try {
          const fresh = await fetchProfile(user.uid);
          if (fresh) setProfile(fresh);
        } catch {
          // L'activation a réussi : le profil sera relu au prochain rechargement.
        }
      }
    },
    [user, fetchProfile]
  );

  const sendVerification = useCallback(async () => {
    if (!supabase || !user?.email) return;
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: user.email,
      options: { emailRedirectTo: redirectUrl() },
    });
    if (error) throw error;
  }, [user?.email]);

  const refreshUser = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.refreshSession();
    const { data } = await supabase.auth.getUser();
    if (data.user) applyUser(toAppUser(data.user));
    setVersion((v) => v + 1);
  }, [applyUser]);

  const value = useMemo<AuthContextValue>(() => {
    const email = (user?.email ?? "").toLowerCase();
    // Le serveur (RLS + Edge Functions) revérifie ceci : ce n'est qu'un confort d'affichage.
    const isAdmin = !!user && user.emailVerified && email === ADMIN_EMAIL;
    const isActive = isAdmin || profile?.status === "active";
    const managedSchools = schools.filter((x) => x.owner_id === user?.uid).map(({ id, name }) => ({ id, name }));
    const mine = profile?.schoolId ? schools.find((x) => x.id === profile.schoolId) : undefined;
    return {
      user,
      profile,
      isAdmin,
      isActive,
      loading: !authReady || (!!user && !profileReady),
      profileError,
      recovery,
      managedSchools,
      schoolsReady,
      mySchool: mine ? { id: mine.id, name: mine.name } : null,
      signUp,
      resendConfirmation,
      listSchools,
      setMySchool,
      setMyReminders,
      signIn,
      signInWithGoogle,
      resetPassword,
      updatePassword,
      logout,
      redeemCode,
      sendVerification,
      refreshUser,
    };
    // `version` force le recalcul après refreshUser()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, profile, schools, schoolsReady, authReady, profileReady, profileError, recovery, version, redeemCode, sendVerification, signUp, resendConfirmation, listSchools, setMySchool, setMyReminders]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans <AuthProvider>");
  return ctx;
}
