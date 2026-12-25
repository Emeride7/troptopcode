// Utilitaires partagés par les Edge Functions.
import { createClient, type User } from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6.9.16";

export const ADMIN_EMAIL = (Deno.env.get("ADMIN_EMAIL") ?? "troptoptech@gmail.com").toLowerCase();
export const APP_NAME = "TROPTOP Code Bénin";
const DEFAULT_APP_URL = "https://emeride7.github.io/troptopcode/";
/** Lien COMPLET de l'application : jamais vide, toujours terminé par « / », et repli sur l'adresse officielle si le secret APP_URL est incomplet. */
function resolveAppUrl(): string {
  const raw = (Deno.env.get("APP_URL") ?? "").trim();
  try {
    const u = new URL(raw);
    if (u.pathname.replace(/\/+$/, "") === "") return DEFAULT_APP_URL; // « https://site » sans le sous-dossier
    return raw.endsWith("/") ? raw : `${raw}/`;
  } catch {
    return DEFAULT_APP_URL;
  }
}
export const APP_URL = resolveAppUrl();
export const CODE_TTL_DAYS = 14;

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 caractères, sans O, I, 0, 1

/** Client avec la clé service_role : contourne la RLS. Ne jamais l'exposer au navigateur. */
export const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

/** Enveloppe commune : CORS, erreurs lisibles (format { error: "message" }). */
export function serve(handler: (req: Request) => Promise<unknown>) {
  Deno.serve(async (req) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
    try {
      return json(200, await handler(req));
    } catch (err) {
      if (err instanceof HttpError) return json(err.status, { error: err.message });
      console.error(err);
      return json(500, { error: "Une erreur est survenue. Réessayez." });
    }
  });
}

export async function readBody(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export async function requireUser(req: Request): Promise<User> {
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token) throw new HttpError(401, "Connexion requise.");
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data.user) throw new HttpError(401, "Session expirée. Reconnectez-vous.");
  return data.user;
}

/** Administrateur = adresse exacte ET vérifiée (Google, ou email confirmé). */
export async function requireAdmin(req: Request): Promise<User> {
  const user = await requireUser(req);
  if ((user.email ?? "").toLowerCase() !== ADMIN_EMAIL || !user.email_confirmed_at) {
    throw new HttpError(403, "Action réservée à l'administrateur.");
  }
  return user;
}

export function isValidUid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f-]{36}$/i.test(value);
}

// ---------- Codes d'accès ----------

export function makeCode(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  // 256 est un multiple de 32 : aucun biais statistique.
  const raw = Array.from(bytes, (b) => CODE_ALPHABET[b % 32]).join("");
  return `TROP-${raw.slice(0, 4)}-${raw.slice(4)}`;
}

/** Normalise la saisie : majuscules, sans tirets ni espaces, préfixe TROP optionnel. */
export function normalizeCode(input: unknown): string {
  let code = String(input ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (code.length === 8) code = `TROP${code}`;
  return code;
}

export async function hashCode(uid: string, normalized: string): Promise<string> {
  const data = new TextEncoder().encode(`${uid}:${normalized}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

// ---------- Emails (Gmail, mot de passe d'application) ----------

export function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function canSendMail(): boolean {
  return Boolean(Deno.env.get("GMAIL_APP_PASSWORD"));
}

export async function sendMail(to: string, subject: string, text: string, html: string) {
  const pass = (Deno.env.get("GMAIL_APP_PASSWORD") ?? "").replace(/\s+/g, "");
  if (!pass) throw new Error("GMAIL_APP_PASSWORD non défini");
  const transport = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: ADMIN_EMAIL, pass },
  });
  await transport.sendMail({ from: `"TROPTOP Tech" <${ADMIN_EMAIL}>`, to, subject, text, html });
}

export function layout(bodyHtml: string): string {
  return `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a;line-height:1.55">
  <div style="font-size:18px;font-weight:700;color:#047857;margin-bottom:16px">${APP_NAME}</div>
  ${bodyHtml}
  <p style="margin-top:28px;color:#64748b;font-size:12px">L'équipe TROPTOP Tech · ${ADMIN_EMAIL}</p>
</div>`;
}
