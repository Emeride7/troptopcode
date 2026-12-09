// Administrateur : crée une auto-école et désigne son gérant (qui doit déjà avoir un compte).
import { admin, HttpError, readBody, requireAdmin, serve } from "../_shared/common.ts";

serve(async (req) => {
  await requireAdmin(req);
  const body = await readBody(req);
  const name = String(body.name ?? "").trim();
  const managerEmail = String(body.managerEmail ?? "").trim().toLowerCase();
  if (name.length < 2 || name.length > 120) throw new HttpError(400, "Le nom de l'auto-école doit comporter 2 à 120 caractères.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(managerEmail)) throw new HttpError(400, "Adresse email du gérant invalide.");

  const { data: manager, error } = await admin
    .from("profiles")
    .select("id, status")
    .ilike("email", managerEmail)
    .maybeSingle();
  if (error) throw error;
  if (!manager) {
    throw new HttpError(
      404,
      "Aucun compte avec cet email. Le gérant doit d'abord créer son compte sur l'application, puis vous réessayez.",
    );
  }

  const { data: school, error: insertError } = await admin
    .from("schools")
    .insert({ name, owner_id: manager.id })
    .select("id, name")
    .single();
  if (insertError) throw insertError;

  // Le gérant accède à l'application sans code (compte partenaire).
  if (manager.status !== "active") {
    const { error: activateError } = await admin
      .from("profiles")
      .update({ status: "active", activated_at: new Date().toISOString(), redeem_fails: 0 })
      .eq("id", manager.id);
    if (activateError) throw activateError;
  }

  return { school };
});
