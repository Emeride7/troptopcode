// Administrateur : génère un code de connexion pour un utilisateur en attente.
import {
  admin, APP_NAME, APP_URL, CODE_TTL_DAYS, HttpError, canSendMail, esc, hashCode, isValidUid, layout, makeCode,
  normalizeCode, readBody, requireAdmin, sendMail, serve,
} from "../_shared/common.ts";

serve(async (req) => {
  const adminUser = await requireAdmin(req);
  const body = await readBody(req);
  const uid = body.uid;
  const sendEmail = body.sendEmail === true;
  if (!isValidUid(uid)) throw new HttpError(400, "Utilisateur invalide.");

  const { data: profile, error } = await admin
    .from("profiles")
    .select("email, display_name, status")
    .eq("id", uid)
    .maybeSingle();
  if (error) throw error;
  if (!profile) throw new HttpError(404, "Utilisateur introuvable.");
  if (profile.status === "active") throw new HttpError(409, "Ce compte est déjà actif.");
  if (profile.status === "revoked") throw new HttpError(409, "Ce compte est suspendu : réactivez-le d'abord.");

  const code = makeCode();
  const expiresAtMs = Date.now() + CODE_TTL_DAYS * 24 * 60 * 60 * 1000;

  // Seul un hachage est conservé : le code en clair n'existe que dans la réponse renvoyée à l'administrateur.
  const { error: upsertError } = await admin.from("access_codes").upsert({
    user_id: uid,
    hash: await hashCode(uid, normalizeCode(code)),
    created_at: new Date().toISOString(),
    expires_at: new Date(expiresAtMs).toISOString(),
    attempts: 0,
    used: false,
    used_at: null,
    created_by: adminUser.id,
  });
  if (upsertError) throw upsertError;

  const { error: updateError } = await admin
    .from("profiles")
    .update({ code_generated_at: new Date().toISOString() })
    .eq("id", uid);
  if (updateError) throw updateError;

  let emailSent = false;
  if (sendEmail && profile.email && canSendMail()) {
    const name = String(profile.display_name ?? "").trim();
    const appUrl = APP_URL;
    try {
      await sendMail(
        profile.email,
        `${APP_NAME} — Votre code de connexion`,
        `${name ? `Bonjour ${name}` : "Bonjour"},\n\nVoici votre code de connexion : ${code}\n\n` +
          `Ouvrez l'application${appUrl ? ` (${appUrl})` : ""}, connectez-vous avec ${profile.email} ` +
          `puis saisissez ce code dans la fenêtre d'activation.\n\nCe code est personnel et valable ${CODE_TTL_DAYS} jours.\n\nL'équipe TROPTOP Tech`,
        layout(`
  <p>${name ? `Bonjour ${esc(name)},` : "Bonjour,"}</p>
  <p>Voici votre code de connexion :</p>
  <p style="font-size:26px;font-weight:700;letter-spacing:3px;font-family:monospace;background:#ecfdf5;color:#065f46;padding:14px;text-align:center;border-radius:8px">${esc(code)}</p>
  <p>Ouvrez l'application${appUrl ? ` (<a href="${esc(appUrl)}">${esc(appUrl)}</a>)` : ""}, connectez-vous avec
     <strong>${esc(profile.email)}</strong> puis saisissez ce code dans la fenêtre d'activation.</p>
  <p style="color:#64748b">Ce code est personnel et valable ${CODE_TTL_DAYS} jours.</p>`),
      );
      emailSent = true;
    } catch (err) {
      console.error("Échec de l'envoi du code par email", err);
    }
  }

  return { code, expiresAt: expiresAtMs, emailSent };
});
