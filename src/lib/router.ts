import { useSyncExternalStore } from "react";

/** Mini-routeur par adresses propres (History API) : /cours, /inscription, /examens/serie-2 … */

const BASE = import.meta.env.BASE_URL.replace(/\/$/, ""); // « /troptopcode »
const EVENT = "troptop:navigate";

function normalize(p: string): string {
  let out = p.startsWith("/") ? p : `/${p}`;
  out = out.replace(/\/{2,}/g, "/");
  if (out.length > 1 && out.endsWith("/")) out = out.slice(0, -1);
  return out;
}

export function currentPath(): string {
  let p = window.location.pathname;
  if (BASE && p.startsWith(BASE)) p = p.slice(BASE.length);
  try {
    return normalize(decodeURIComponent(p) || "/");
  } catch {
    return normalize(p || "/");
  }
}

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  const target = normalize(to);
  if (target === currentPath()) return;
  const url = `${BASE}${target === "/" ? "/" : target}`;
  if (opts.replace) window.history.replaceState(null, "", url);
  else window.history.pushState(null, "", url);
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener("popstate", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(EVENT, cb);
  };
}

/** Chemin courant (sans la base). Se met à jour au bouton « retour » comme aux liens de l'application. */
export function useRoute(): string {
  return useSyncExternalStore(subscribe, currentPath, () => "/");
}
