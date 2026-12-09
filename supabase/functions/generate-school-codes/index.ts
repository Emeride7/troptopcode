// Administrateur : génère un lot de codes pour une auto-école.
import { admin, HttpError, isValidUid, makeCode, normalizeCode, readBody, requireAdmin, serve } from "../_shared/common.ts";

const MAX_BATCH = 200;

serve(async (req) => {
  await requireAdmin(req);
  const body = await readBody(req);
  const schoolId = body.schoolId;
  const count = Math.floor(Number(body.count));
  const validityDays = Math.min(Math.max(Math.floor(Number(body.validityDays) || 90), 7), 365);
  if (!isValidUid(schoolId)) throw new HttpError(400, "Auto-école invalide.");
  if (!Number.isFinite(count) || count < 1 || count > MAX_BATCH) {
    throw new HttpError(400, `Choisissez entre 1 et ${MAX_BATCH} codes.`);
  }

  const { data: school, error } = await admin.from("schools").select("id").eq("id", schoolId).maybeSingle();
  if (error) throw error;
  if (!school) throw new HttpError(404, "Auto-école introuvable.");

  const expiresAt = new Date(Date.now() + validityDays * 24 * 60 * 60 * 1000).toISOString();

  for (let attempt = 0; attempt < 3; attempt++) {
    const display = new Map<string, string>(); // normalisé -> affiché
    while (display.size < count) {
      const formatted = makeCode();
      display.set(normalizeCode(formatted), formatted);
    }
    const rows = [...display.keys()].map((code) => ({ code, school_id: schoolId, expires_at: expiresAt }));
    const { error: insertError } = await admin.from("school_codes").insert(rows);
    if (!insertError) return { codes: [...display.values()], expiresAt };
    if (insertError.code !== "23505") throw insertError; // 23505 = collision très improbable : on retente
  }
  throw new HttpError(500, "Une erreur est survenue. Réessayez.");
});
