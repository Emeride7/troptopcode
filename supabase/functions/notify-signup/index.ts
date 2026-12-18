// OPTIONNEL — équivalent de onUserSignup : email de bienvenue + notification à l'administrateur.
// À brancher via Supabase > Database > Webhooks (table "profiles", évènement INSERT),
// avec l'en-tête HTTP  x-webhook-secret: <valeur de WEBHOOK_SECRET>.
import {
  admin, ADMIN_EMAIL, APP_NAME, APP_URL, canSendMail, esc, HttpError, layout, sendMail, serve,
} from "../_shared/common.ts";


/** Notification (sans son) vers tous les appareils de l'administrateur abonnés. */
async function pushAdmin(title: string, body: string) {
  const pub = Deno.env.get("VAPID_PUBLIC_KEY"), priv = Deno.env.get("VAPID_PRIVATE_KEY");
  if (!pub || !priv) return;
  // Chargé à la demande : si ce paquet échoue, l'email de notification part quand même.
  const { default: webpush } = await import("npm:web-push@3.6.7");
  webpush.setVapidDetails(`mailto:${ADMIN_EMAIL}`, pub, priv);
  const { data } = await admin.from("push_subscriptions").select("endpoint, sub");
  const payload = JSON.stringify({ title, body, url: `${APP_URL.replace(/\/?$/, "/")}#admin` });
  for (const row of data ?? []) {
    try {
      await webpush.sendNotification(row.sub, payload);
    } catch (err) {
      const code = (err as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await admin.from("push_subscriptions").delete().eq("endpoint", row.endpoint);
      else console.error("Push non envoyé", err);
    }
  }
}

serve(async (req) => {
  const secret = Deno.env.get("WEBHOOK_SECRET");
  if (!secret || req.headers.get("x-webhook-secret") !== secret) throw new HttpError(401, "Non autorisé.");
  const payload = await req.json().catch(() => ({}));
  const record = (payload?.record ?? {}) as { email?: string; display_name?: string; phone?: string; school_id?: string };
  const email = String(record.email ?? "").trim();
  if (!email || email.toLowerCase() === ADMIN_EMAIL) return { ok: true };
  const name = String(record.display_name ?? "").trim();
  const appUrl = APP_URL;
  const phone = String(record.phone ?? "").trim();
  let schoolName = "";
  if (record.school_id) {
    const { data: school } = await admin.from("schools").select("name").eq("id", record.school_id).maybeSingle();
    schoolName = String(school?.name ?? "");
  }
  const { count } = await admin.from("profiles").select("id", { count: "exact", head: true }).eq("status", "pending");
  const waiting = count ?? 1;
  try {
    await pushAdmin(
      "Nouveau membre à valider",
      `${name || email}${schoolName ? ` · ${schoolName}` : ""} — ${waiting} en attente`,
    );
  } catch (err) {
    console.error("Notification push non envoyée", err);
  }
  if (!canSendMail()) return { ok: true, skipped: "GMAIL_APP_PASSWORD non défini" };
  const hello = name ? `Bonjour ${esc(name)},` : "Bonjour,";

  try {
    await sendMail(
      email,
      `${APP_NAME} — Votre demande de création de compte`,
      `${name ? `Bonjour ${name}` : "Bonjour"},\n\n` +
        `Vous avez essayé de créer un compte sur ${APP_NAME} avec l'adresse ${email}.\n\n` +
        `Votre compte est bien enregistré, mais l'accès à l'application nécessite un code de connexion. ` +
        `L'administrateur vous communiquera ce code après paiement.\n\n` +
        `Dès que vous l'aurez reçu, ouvrez l'application :\n${appUrl}\n\nPuis connectez-vous ` +
        `et saisissez-le dans la fenêtre d'activation.\n\n` +
        `Si vous n'êtes pas à l'origine de cette demande, ignorez simplement ce message.\n\nL'équipe TROPTOP Tech`,
      layout(`
  <p>${hello}</p>
  <p>Vous avez essayé de créer un compte sur <strong>${APP_NAME}</strong> avec l'adresse <strong>${esc(email)}</strong>.</p>
  <p>Votre compte est bien enregistré, mais l'accès à l'application nécessite un <strong>code de connexion</strong>.
     L'administrateur vous communiquera ce code <strong>après paiement</strong>.</p>
  <p>Dès que vous l'aurez reçu, ouvrez l'application, connectez-vous et saisissez-le dans la fenêtre d'activation :</p>
  <p><a href="${esc(appUrl)}">${esc(appUrl)}</a></p>
  <p style="color:#64748b">Si vous n'êtes pas à l'origine de cette demande, ignorez simplement ce message.</p>`),
    );
  } catch (err) {
    console.error("Échec de l'envoi de l'email de bienvenue", err);
  }

  try {
    await sendMail(
      ADMIN_EMAIL,
      `Nouvelle demande de compte : ${email}`,
      `Nouvelle demande de compte sur ${APP_NAME} (${waiting} en attente).\n\nNom : ${name || "—"}\nEmail : ${email}\nWhatsApp : ${phone || "—"}\nAuto-école : ${schoolName || "aucune"}\n\n` +
        `Pour la valider, ouvrez l'onglet Admin :\n${appUrl}`,
      layout(`
  <p><strong>Nouvelle demande de compte</strong></p>
  <p>Nom : ${esc(name) || "—"}<br>Email : ${esc(email)}<br>WhatsApp : ${esc(phone) || "—"}<br>Auto-école : ${esc(schoolName) || "aucune"}<br>${waiting} en attente de validation</p>
  <p>Pour la valider, ouvrez l'onglet <strong>Admin</strong> :</p>
  <p><a href="${esc(appUrl)}">${esc(appUrl)}</a></p>`),
    );
  } catch (err) {
    console.error("Échec de la notification à l'administrateur", err);
  }
  return { ok: true };
});
