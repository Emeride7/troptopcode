/** Erreur renvoyée par une Edge Function : le message est déjà prêt à être affiché. */
export class FunctionError extends Error {}

export function friendlyAuthError(err: unknown): string {
  const e = err as { code?: string; name?: string; message?: string };
  const code = e?.code ?? "";
  if (e?.name === "AuthRetryableFetchError") return "Connexion internet indisponible.";
  switch (code) {
    case "invalid_credentials":
      return "Email ou mot de passe incorrect.";
    case "user_already_exists":
    case "email_exists":
      return "Un compte existe déjà avec cet email. Connectez-vous.";
    case "weak_password":
      return "Mot de passe trop faible (6 caractères minimum).";
    case "validation_failed":
    case "email_address_invalid":
      return "Adresse email invalide.";
    case "over_email_send_rate_limit":
      return "Trop d'emails de confirmation envoyés. Si vous avez déjà reçu le mail (regardez aussi les spams), cliquez sur son lien puis connectez-vous. Sinon, réessayez dans environ une heure.";
    case "over_request_rate_limit":
      return "Trop de tentatives. Patientez quelques minutes puis réessayez.";
    case "email_not_confirmed":
      return "Votre adresse email n'est pas encore confirmée. Ouvrez le mail de confirmation que vous avez reçu (regardez aussi les spams).";
    case "signup_disabled":
      return "Les inscriptions sont actuellement fermées.";
    case "same_password":
      return "Choisissez un mot de passe différent de l'ancien.";
    default:
      return "Une erreur est survenue. Réessayez.";
  }
}

export function friendlyFunctionError(err: unknown): string {
  if (err instanceof FunctionError) return err.message;
  return "Une erreur est survenue. Réessayez.";
}
