// Gérant d'auto-école : attribue un code de son lot à un élève de SON auto-école qui attend son code.
import { admin, HttpError, isValidUid, readBody, requireUser, serve } from "../_shared/common.ts";

const display = (code: string) => `${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8)}`;

serve(async (req) => {
  const manager = await requireUser(req);
  const body = await readBody(req);
  const studentId = body.studentId;
  if (!isValidUid(studentId)) throw new HttpError(400, "Élève invalide.");

  const { data: owned, error: ownedError } = await admin.from("schools").select("id").eq("owner_id", manager.id);
  if (ownedError) throw ownedError;
  const schoolIds = (owned ?? []).map((s) => s.id as string);
  if (schoolIds.length === 0) throw new HttpError(403, "Action réservée aux gérants d'auto-école.");

  const { data: student, error: studentError } = await admin
    .from("profiles")
    .select("id, status, school_id")
    .eq("id", studentId)
    .maybeSingle();
  if (studentError) throw studentError;
  if (!student || !student.school_id || !schoolIds.includes(student.school_id as string)) {
    throw new HttpError(404, "Cet élève n'est pas rattaché à votre auto-école.");
  }
  if (student.status !== "pending") throw new HttpError(409, "Ce compte est déjà activé.");

  const schoolId = student.school_id as string;
  const nowIso = new Date().toISOString();

  // Un code déjà réservé à cet élève est simplement renvoyé.
  const { data: existing, error: existingError } = await admin
    .from("school_codes")
    .select("code")
    .eq("school_id", schoolId)
    .eq("reserved_for", studentId)
    .is("used_by", null)
    .gt("expires_at", nowIso)
    .limit(1)
    .maybeSingle();
  if (existingError) throw existingError;
  if (existing) return { code: display(existing.code as string) };

  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: free, error: freeError } = await admin
      .from("school_codes")
      .select("code")
      .eq("school_id", schoolId)
      .is("used_by", null)
      .is("reserved_for", null)
      .gt("expires_at", nowIso)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();
    if (freeError) throw freeError;
    if (!free) {
      throw new HttpError(409, "Plus de code disponible. Demandez un nouveau lot à l'administrateur.");
    }
    // Réservation atomique : ne réussit que si le code est toujours libre.
    const { data: reserved, error: reserveError } = await admin
      .from("school_codes")
      .update({ reserved_for: studentId })
      .eq("code", free.code)
      .is("reserved_for", null)
      .select("code");
    if (reserveError) throw reserveError;
    if (reserved && reserved.length === 1) return { code: display(free.code as string) };
  }
  throw new HttpError(500, "Une erreur est survenue. Réessayez.");
});
