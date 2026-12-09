import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, onSnapshot, serverTimestamp, setDoc, type Timestamp } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { ADMIN_EMAIL, auth, db, functions } from "../lib/firebase";
import { friendlyFunctionError } from "../lib/errors";

export type AccountStatus = "pending" | "active" | "revoked";

export interface UserProfile {
  email: string;
  displayName?: string;
  status: AccountStatus;
  createdAt?: Timestamp | null;
  activatedAt?: Timestamp | null;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  isActive: boolean;
  loading: boolean;
  profileError: string | null;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  redeemCode: (code: string) => Promise<void>;
  sendVerification: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileReady, setProfileReady] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  const pendingName = useRef<string | null>(null);
  const creatingFor = useRef<string | null>(null);

  // 1) État de connexion
  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
  }, []);

  // 2) Profil Firestore (users/{uid}) : créé en "pending" à la première connexion
  useEffect(() => {
    setProfileError(null);
    if (!db || !user) {
      setProfile(null);
      setProfileReady(true);
      creatingFor.current = null;
      return;
    }
    setProfileReady(false);
    const ref = doc(db, "users", user.uid);
    return onSnapshot(
      ref,
      { includeMetadataChanges: true },
      (snap) => {
        if (snap.exists()) {
          setProfile(snap.data() as UserProfile);
          setProfileReady(true);
          return;
        }
        setProfile(null);
        // On ne crée le profil que si le serveur confirme qu'il n'existe pas.
        if (snap.metadata.fromCache) return;
        if (creatingFor.current === user.uid) return;
        creatingFor.current = user.uid;
        setDoc(ref, {
          email: user.email ?? "",
          displayName: (pendingName.current ?? user.displayName ?? "").trim().slice(0, 80),
          status: "pending",
          createdAt: serverTimestamp(),
        }).catch(() => {
          creatingFor.current = null;
          setProfileError("Impossible de créer votre profil. Réessayez.");
          setProfileReady(true);
        });
      },
      () => {
        setProfileError("Impossible de lire votre profil. Vérifiez votre connexion.");
        setProfileReady(true);
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  const signUp = useCallback(async (email: string, password: string, displayName: string) => {
    if (!auth) throw new Error("Firebase non configuré");
    pendingName.current = displayName;
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    try {
      await updateProfile(cred.user, { displayName: displayName.trim().slice(0, 80) });
    } catch {
      // Non bloquant
    }
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!auth) throw new Error("Firebase non configuré");
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!auth) throw new Error("Firebase non configuré");
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      if ((err as { code?: string })?.code === "auth/popup-blocked") {
        await signInWithRedirect(auth, provider);
        return;
      }
      throw err;
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    if (!auth) throw new Error("Firebase non configuré");
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const logout = useCallback(async () => {
    if (!auth) return;
    await signOut(auth);
  }, []);

  const redeemCode = useCallback(async (code: string) => {
    if (!functions) throw new Error("Firebase non configuré");
    try {
      const fn = httpsCallable<{ code: string }, { ok: boolean }>(functions, "redeemAccessCode");
      await fn({ code });
    } catch (err) {
      throw new Error(friendlyFunctionError(err));
    }
  }, []);

  const sendVerification = useCallback(async () => {
    if (auth?.currentUser) await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!auth?.currentUser) return;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    setVersion((v) => v + 1);
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const email = (user?.email ?? "").toLowerCase();
    // Le serveur (règles Firestore + Cloud Functions) revérifie ceci : ce n'est qu'un confort d'affichage.
    const isAdmin = !!user && user.emailVerified && email === ADMIN_EMAIL;
    const isActive = isAdmin || profile?.status === "active";
    return {
      user,
      profile,
      isAdmin,
      isActive,
      loading: !authReady || (!!user && !profileReady),
      profileError,
      signUp,
      signIn,
      signInWithGoogle,
      resetPassword,
      logout,
      redeemCode,
      sendVerification,
      refreshUser,
    };
    // `version` force le recalcul après user.reload()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, profile, authReady, profileReady, profileError, version]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans <AuthProvider>");
  return ctx;
}
