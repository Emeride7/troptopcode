/** Adresse absolue d'un fichier statique (images, PDF…), quelle que soit la page affichée (/cours/ch-01, /examens/serie-2 …). */
export function assetUrl(p: string): string {
  if (!p || /^(https?:|data:|blob:|\/\/)/i.test(p)) return p;
  if (p.startsWith(import.meta.env.BASE_URL)) return p; // déjà absolue : on ne double pas le préfixe
  return `${import.meta.env.BASE_URL}${p.replace(/^\.?\//, "")}`;
}
