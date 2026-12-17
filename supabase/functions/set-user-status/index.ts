// Administrateur : activer / suspendre / remettre en attente un compte.
import { APP_NAME, APP_URL, canSendMail, esc, layout, sendMail, admin, HttpError, isValidUid, readBody, requireAdmin, serve } from "../_shared/common.ts";

serve(async (req) => {
  await requireAdmin(req);
  const body = await readBody(req);
  const uid = body.uid;
  const status = body.status;
  if (!isValidUid(uid)) throw new HttpError(400, "Utilisateur invalide.");
  if (typeof status !== "string" || !["pending", "active", "revoked"].includes(status)) {
    throw new HttpError(400, "Statut invalide.");
  }

  const { data: profile, error } = await admin.from("profiles").select("id, email, display_name, status").eq("id", uid).maybeSingle();
  if (error) throw error;
  if (!profile) throw new HttpError(404, "Utilisateur introuvable.");

  const patch: Record<string, unknown> = { status, redeem_fails: 0 };
  if (status === "active") patch.activated_at = patch.last_seen_at = new Date().toISOString();
  const { error: updateError } = await admin.from("profiles").update(patch).eq("id", uid);
  if (updateError) throw updateError;

  // Un changement de statut invalide tout code en attente.
  const { error: deleteError } = await admin.from("access_codes").delete().eq("user_id", uid);
  if (deleteError) throw deleteError;

  let emailSent = false;
  if (status === "active" && profile.status !== "active" && profile.email && canSendMail()) {
    const name = String(profile.display_name ?? "").trim();
    const hello = name ? `Bonjour ${name},` : "Bonjour,";
    try {
      await sendMail(
        profile.email,
        `${APP_NAME} — Votre compte est actif`,
        `${hello}\n\nBonne nouvelle : votre compte est actif, vous pouvez vous connecter dès maintenant.\n\n` +
          `Ouvrez l'application :\n${APP_URL}\n\nConnectez-vous avec ${profile.email}.\n\nBonne révision !\nL'équipe TROPTOP Tech`,
        layout(`<p>${esc(hello)}</p>
<p><strong>Bonne nouvelle : votre compte est actif</strong>, vous pouvez vous connecter dès maintenant.</p>
<p><a href="${esc(APP_URL)}" style="display:inline-block;background:#047857;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:700">Ouvrir TROPTOP Code</a></p>
<p>Si le bouton ne s'ouvre pas, copiez ce lien complet dans votre navigateur :<br><a href="${esc(APP_URL)}">${esc(APP_URL)}</a></p>
<p>Connectez-vous avec <strong>${esc(profile.email)}</strong>. Bonne révision !</p>`),
      );
      emailSent = true;
    } catch (err) {
      console.error("Mail d'activation non envoyé", err);
    }
  }
  return { ok: true, emailSent };
});
