// Utilisateur : saisit son code pour activer son compte.
import { admin, HttpError, hashCode, normalizeCode, readBody, requireUser, serve } from "../_shared/common.ts";

serve(async (req) => {
  const user = await requireUser(req);
  const body = await readBody(req);
  const normalized = normalizeCode(body.code);
  if (normalized.length !== 12) throw new HttpError(400, "Le code doit ressembler à TROP-XXXX-XXXX.");

  const { data, error } = await admin.rpc("redeem_access_code", {
    p_user: user.id,
    p_hash: await hashCode(user.id, normalized),
    p_code: normalized,
  });
  if (error) throw error;

  const result = data as { result: string; remaining?: number };
  switch (result.result) {
    case "ok":
      return { ok: true };
    case "no_profile":
      throw new HttpError(404, "Profil introuvable. Reconnectez-vous.");
    case "revoked":
      throw new HttpError(403, "Accès suspendu. Contactez l'administrateur.");
    case "invalid":
      throw new HttpError(
        403,
        "Ce code n'est pas valide. Vérifiez-le, ou demandez-en un à votre auto-école ou à l'administrateur.",
      );
    case "other_school":
      throw new HttpError(
        403,
        "Ce code appartient à une autre auto-école. Demandez votre code à votre moniteur, ou contactez l'administrateur.",
      );
    case "reserved":
      throw new HttpError(403, "Ce code est destiné à un autre élève. Demandez le vôtre à votre moniteur.");
    case "used":
      throw new HttpError(409, "Ce code a déjà été utilisé.");
    case "expired":
      throw new HttpError(409, "Ce code a expiré. Demandez-en un nouveau à l'administrateur.");
    case "too_many":
      throw new HttpError(429, "Trop de tentatives. Demandez un nouveau code à l'administrateur.");
    case "wrong": {
      const remaining = result.remaining ?? 0;
      throw new HttpError(
        403,
        remaining > 0
          ? `Code incorrect. Il vous reste ${remaining} tentative${remaining > 1 ? "s" : ""}.`
          : "Code incorrect. Trop de tentatives : demandez un nouveau code à l'administrateur.",
      );
    }
    default:
      throw new HttpError(500, "Une erreur est survenue. Réessayez.");
  }
});
