// Administrateur : activer / suspendre / remettre en attente un compte.
import { admin, HttpError, isValidUid, readBody, requireAdmin, serve } from "../_shared/common.ts";

serve(async (req) => {
  await requireAdmin(req);
  const body = await readBody(req);
  const uid = body.uid;
  const status = body.status;
  if (!isValidUid(uid)) throw new HttpError(400, "Utilisateur invalide.");
  if (typeof status !== "string" || !["pending", "active", "revoked"].includes(status)) {
    throw new HttpError(400, "Statut invalide.");
  }

  const { data: profile, error } = await admin.from("profiles").select("id").eq("id", uid).maybeSingle();
  if (error) throw error;
  if (!profile) throw new HttpError(404, "Utilisateur introuvable.");

  const patch: Record<string, unknown> = { status, redeem_fails: 0 };
  if (status === "active") patch.activated_at = new Date().toISOString();
  const { error: updateError } = await admin.from("profiles").update(patch).eq("id", uid);
  if (updateError) throw updateError;

  // Un changement de statut invalide tout code en attente.
  const { error: deleteError } = await admin.from("access_codes").delete().eq("user_id", uid);
  if (deleteError) throw deleteError;

  return { ok: true };
});
