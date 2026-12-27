// Administrateur : approuve ou refuse la demande d'inscription d'une auto-école.
import {
  admin, APP_NAME, APP_URL, canSendMail, esc, HttpError, isValidUid, layout, readBody, requireAdmin, sendMail, serve,
} from "../_shared/common.ts";

serve(async (req) => {
  await requireAdmin(req);
  const body = await readBody(req);
  const uid = body.uid;
  const approve = body.approve === true;
  if (!isValidUid(uid)) throw new HttpError(400, "Demande invalide.");

  const { data: profile, error } = await admin
    .from("profiles")
    .select("id, email, display_name, account_type, requested_school_name, status")
    .eq("id", uid)
    .maybeSingle();
  if (error) throw error;
  if (!profile || profile.account_type !== "school") throw new HttpError(404, "Demande introuvable.");

  if (!approve) {
    // Refus : le compte reste un compte élève ordinaire.
    const { error: e } = await admin.from("profiles").update({ account_type: "student", requested_school_name: "" }).eq("id", uid);
    if (e) throw e;
    return { ok: true };
  }

  const name = String(profile.requested_school_name ?? "").trim();
  if (name.length < 2) throw new HttpError(400, "Nom d'auto-école manquant.");

  const { data: existing } = await admin.from("schools").select("id").eq("owner_id", uid).eq("name", name).maybeSingle();
  if (!existing) {
    const { error: insertError } = await admin.from("schools").insert({ name, owner_id: uid });
    if (insertError) throw insertError;
  }
  // Le gérant accède à l'application sans code (compte partenaire).
  const { error: updateError } = await admin
    .from("profiles")
    .update({ status: "active", activated_at: new Date().toISOString(), redeem_fails: 0, requested_school_name: "" })
    .eq("id", uid);
  if (updateError) throw updateError;

  let emailSent = false;
  if (profile.email && canSendMail()) {
    const director = String(profile.display_name ?? "").trim();
    const hello = director ? `Bonjour ${director},` : "Bonjour,";
    try {
      await sendMail(
        profile.email,
        `${APP_NAME} — Votre auto-école est validée`,
        `${hello}\n\nVotre auto-école « ${name} » est validée. Connectez-vous : vous avez maintenant l'espace « Mon auto-école » pour suivre vos élèves et distribuer vos codes.\n\n` +
          `Ouvrez l'application :\n${APP_URL}\n\nL'équipe TROPTOP Tech`,
        layout(`<p>${esc(hello)}</p>
<p><strong>Votre auto-école « ${esc(name)} » est validée.</strong> Connectez-vous : vous avez maintenant l'espace <strong>Mon auto-école</strong> pour suivre vos élèves et distribuer vos codes.</p>
<p><a href="${esc(APP_URL)}" style="display:inline-block;background:#047857;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:700">Ouvrir TROPTOP Code</a></p>
<p>Lien complet : <a href="${esc(APP_URL)}">${esc(APP_URL)}</a></p>`),
      );
      emailSent = true;
    } catch (err) {
      console.error("Mail de validation non envoyé", err);
    }
  }
  return { ok: true, emailSent };
});
