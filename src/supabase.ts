import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { FunctionError } from "./errors";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Adresse du compte administrateur (doit correspondre à celle de supabase/schema.sql et des Edge Functions). */
export const ADMIN_EMAIL = String(import.meta.env.VITE_ADMIN_EMAIL || "troptoptech@gmail.com").toLowerCase();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;

/** Appelle une Edge Function et renvoie une erreur lisible (message en français renvoyé par le serveur). */
export async function invokeFunction<T>(name: string, body: Record<string, unknown>): Promise<T> {
  if (!supabase) throw new FunctionError("Supabase n'est pas configuré.");
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) {
    let message = "Une erreur est survenue. Réessayez.";
    const context = (error as { context?: unknown }).context;
    if (context instanceof Response) {
      try {
        const payload = await context.json();
        if (typeof payload?.error === "string") message = payload.error;
      } catch {
        // Réponse non JSON : message générique
      }
    } else if (error.name === "FunctionsFetchError") {
      message = "Service momentanément indisponible. Vérifiez votre connexion et réessayez.";
    }
    throw new FunctionError(message);
  }
  return data as T;
}
