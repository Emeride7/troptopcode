// Appelée chaque jour par pg_cron : relance les comptes actifs absents depuis 2 jours (une seule fois par absence).
import { admin, ADMIN_EMAIL, APP_NAME, APP_URL, esc, HttpError, layout, sendMail, serve } from "../_shared/common.ts";

const ABSENCE_DAYS = 2;
const MAX_PER_RUN = 40; // le reste est traité au passage suivant

const MESSAGES = [
  "Tu veux ton permis, ou tu préfères conduire comme un chauffard du dimanche ?",
  "Ton permis ne va pas se réviser tout seul !",
  "Le code de la route ne s'apprend pas en regardant passer les voitures…",
  "Les feux tricolores t'attendent. L'examen aussi.",
];

serve(async (req) => {
  const secret = Deno.env.get("WEBHOOK_SECRET");
  if (!secret || req.headers.get("x-webhook-secret") !== secret) throw new HttpError(401, "Non autorisé.");

  const limit = new Date(Date.now() - ABSENCE_DAYS * 86400000).toISOString();
  const { data, error } = await admin
    .from("profiles")
    .select("id, email, display_name, last_seen_at, reminded_at")
    .eq("status", "active")
    .eq("reminders_enabled", true)
    .lt("last_seen_at", limit)
    .limit(1000);
  if (error) throw error;

  // Les gérants d'auto-école et l'administrateur ne reçoivent pas de rappel d'élève.
  const { data: owners } = await admin.from("schools").select("owner_id");
  const skip = new Set((owners ?? []).map((o) => o.owner_id as string));

  const due = (data ?? [])
    .filter((p) => p.email && p.email.toLowerCase() !== ADMIN_EMAIL && !skip.has(p.id as string))
    .filter((p) => !p.reminded_at || p.reminded_at < p.last_seen_at) // une seule relance par période d'absence
    .slice(0, MAX_PER_RUN);

  let sent = 0;
  for (const p of due) {
    const name = String(p.display_name ?? "").trim().split(/\s+/)[0];
    const hello = name ? `Salut ${name},` : "Salut,";
    const msg = MESSAGES[Math.floor(Math.random() * MESSAGES.length)];
    try {
      await sendMail(
        p.email as string,
        `${APP_NAME} — On révise ?`,
        `${hello}\n\n${msg}\n\nÇa fait ${ABSENCE_DAYS} jours que tu n'es pas venu réviser. 10 minutes suffisent pour garder le rythme.\n\n` +
          `Reviens ici :\n${APP_URL}\n\nPour ne plus recevoir ces rappels : menu du compte > « Rappels de révision ».`,
        layout(`<p>${esc(hello)}</p>
<p style="font-size:18px;font-weight:700">${esc(msg)}</p>
<p>Ça fait ${ABSENCE_DAYS} jours que tu n'es pas venu réviser. 10 minutes suffisent pour garder le rythme.</p>
<p><a href="${esc(APP_URL)}" style="display:inline-block;background:#047857;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:700">Je révise maintenant</a></p>
<p>Lien complet : <a href="${esc(APP_URL)}">${esc(APP_URL)}</a></p>
<p style="color:#64748b;font-size:12px">Pour ne plus recevoir ces rappels : menu du compte &gt; « Rappels de révision ».</p>`),
      );
      await admin.from("profiles").update({ reminded_at: new Date().toISOString() }).eq("id", p.id);
      sent++;
    } catch (err) {
      console.error("Relance non envoyée", err);
    }
  }
  return { sent, eligible: due.length };
});
