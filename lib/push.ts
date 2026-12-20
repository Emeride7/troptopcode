import { supabase } from "./supabase";

const KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined;

function keyToBytes(base64Url: string): Uint8Array<ArrayBuffer> {
  const padded = base64Url.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(base64Url.length / 4) * 4, "=");
  const raw = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

/** Abonne cet appareil aux notifications « nouveau membre à valider » (sans son). */
export async function enablePush(userId: string): Promise<string> {
  if (!supabase || !KEY) return "Notifications non configurées (clé VAPID manquante).";
  if (!("PushManager" in window) || !("serviceWorker" in navigator)) {
    return "Cet appareil ne gère pas les notifications (sur iPhone, installez d'abord l'application sur l'écran d'accueil).";
  }
  if ((await Notification.requestPermission()) !== "granted") return "Autorisation refusée dans le navigateur.";
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyToBytes(KEY) });
    const { error } = await supabase
      .from("push_subscriptions")
      .upsert({ endpoint: sub.endpoint, user_id: userId, sub: sub.toJSON() });
    return error ? "Enregistrement impossible : le script SQL 004 est-il exécuté ?" : "Notifications activées sur cet appareil.";
  } catch {
    return "Activation impossible sur cet appareil.";
  }
}
