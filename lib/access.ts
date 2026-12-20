import { ADMIN_EMAIL } from "./supabase";

/** Mode découverte : contenu accessible sans code d'activation. */
export const FREE_CHAPTER_IDS: readonly string[] = ["ch-00", "ch-01"];
export const FREE_SERIES: readonly number[] = [1];

/** Extrait gratuit du simulateur : nombre de scénarios d'intersection accessibles. */
export const FREE_SCENARIOS = 2;
/** Extrait gratuit des panneaux : nombre de panneaux par famille. */
export const FREE_SIGNS_PER_CATEGORY = 3;

export const isChapterFree = (chapterId: string) => FREE_CHAPTER_IDS.includes(chapterId);
export const isSeriesFree = (index: number) => FREE_SERIES.includes(index);

/** Numéro WhatsApp de contact (chiffres uniquement, indicatif inclus) — facultatif. */
const WHATSAPP = String(import.meta.env.VITE_CONTACT_WHATSAPP ?? "").replace(/\D/g, "");

/** Lien pour demander un code : WhatsApp si configuré, sinon email. */
export function contactLink(email?: string | null): string {
  const text = `Bonjour, je souhaite obtenir un code d'accès à TROPTOP Code Bénin.${email ? ` Mon compte : ${email}` : ""}`;
  if (WHATSAPP) return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  return `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent("Demande de code d'accès")}&body=${encodeURIComponent(text)}`;
}
