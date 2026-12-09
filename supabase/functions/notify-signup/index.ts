// OPTIONNEL — équivalent de onUserSignup : email de bienvenue + notification à l'administrateur.
// À brancher via Supabase > Database > Webhooks (table "profiles", évènement INSERT),
// avec l'en-tête HTTP  x-webhook-secret: <valeur de WEBHOOK_SECRET>.
import {
  ADMIN_EMAIL, APP_NAME, APP_URL, canSendMail, esc, HttpError, layout, sendMail, serve,
} from "../_shared/common.ts";

serve(async (req) => {
  const secret = Deno.env.get("WEBHOOK_SECRET");
  if (!secret || req.headers.get("x-webhook-secret") !== secret) throw new HttpError(401, "Non autorisé.");
  if (!canSendMail()) return { ok: true, skipped: "GMAIL_APP_PASSWORD non défini" };

  const payload = await req.json().catch(() => ({}));
  const record = (payload?.record ?? {}) as { email?: string; display_name?: string };
  const email = String(record.email ?? "").trim();
  if (!email || email.toLowerCase() === ADMIN_EMAIL) return { ok: true };
  const name = String(record.display_name ?? "").trim();
  const appUrl = APP_URL;
  const hello = name ? `Bonjour ${esc(name)},` : "Bonjour,";

  try {
    await sendMail(
      email,
      `${APP_NAME} — Votre demande de création de compte`,
      `${name ? `Bonjour ${name}` : "Bonjour"},\n\n` +
        `Vous avez essayé de créer un compte sur ${APP_NAME} avec l'adresse ${email}.\n\n` +
        `Votre compte est bien enregistré, mais l'accès à l'application nécessite un code de connexion. ` +
        `L'administrateur vous communiquera ce code après paiement.\n\n` +
        `Dès que vous l'aurez reçu, ouvrez l'application${appUrl ? ` (${appUrl})` : ""}, connectez-vous ` +
        `et saisissez-le dans la fenêtre d'activation.\n\n` +
        `Si vous n'êtes pas à l'origine de cette demande, ignorez simplement ce message.\n\nL'équipe TROPTOP Tech`,
      layout(`
  <p>${hello}</p>
  <p>Vous avez essayé de créer un compte sur <strong>${APP_NAME}</strong> avec l'adresse <strong>${esc(email)}</strong>.</p>
  <p>Votre compte est bien enregistré, mais l'accès à l'application nécessite un <strong>code de connexion</strong>.
     L'administrateur vous communiquera ce code <strong>après paiement</strong>.</p>
  <p>Dès que vous l'aurez reçu, ouvrez l'application${appUrl ? ` (<a href="${esc(appUrl)}">${esc(appUrl)}</a>)` : ""},
     connectez-vous et saisissez-le dans la fenêtre d'activation.</p>
  <p style="color:#64748b">Si vous n'êtes pas à l'origine de cette demande, ignorez simplement ce message.</p>`),
    );
  } catch (err) {
    console.error("Échec de l'envoi de l'email de bienvenue", err);
  }

  try {
    await sendMail(
      ADMIN_EMAIL,
      `Nouvelle demande de compte : ${email}`,
      `Nouvelle demande de compte sur ${APP_NAME}.\n\nNom : ${name || "—"}\nEmail : ${email}\n\n` +
        `Après réception du paiement, générez son code depuis l'onglet Admin${appUrl ? ` : ${appUrl}` : "."}`,
      layout(`
  <p><strong>Nouvelle demande de compte</strong></p>
  <p>Nom : ${esc(name) || "—"}<br>Email : ${esc(email)}</p>
  <p>Après réception du paiement, générez son code depuis l'onglet <strong>Admin</strong>${
        appUrl ? ` : <a href="${esc(appUrl)}">${esc(appUrl)}</a>` : "."
      }</p>`),
    );
  } catch (err) {
    console.error("Échec de la notification à l'administrateur", err);
  }
  return { ok: true };
});
