export function friendlyAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email ou mot de passe incorrect.";
    case "auth/email-already-in-use":
      return "Un compte existe déjà avec cet email. Connectez-vous.";
    case "auth/weak-password":
      return "Mot de passe trop court (6 caractères minimum).";
    case "auth/invalid-email":
      return "Adresse email invalide.";
    case "auth/too-many-requests":
      return "Trop de tentatives. Réessayez dans quelques minutes.";
    case "auth/network-request-failed":
      return "Connexion internet indisponible.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "";
    default:
      return "Une erreur est survenue. Réessayez.";
  }
}

export function friendlyFunctionError(err: unknown): string {
  const e = err as { code?: string; message?: string };
  const code = e?.code ?? "";
  if (code === "functions/unavailable" || code === "functions/deadline-exceeded") {
    return "Service momentanément indisponible. Vérifiez votre connexion et réessayez.";
  }
  if (code.startsWith("functions/") && code !== "functions/internal" && e.message) {
    return e.message;
  }
  return "Une erreur est survenue. Réessayez.";
}
