import { useEffect, useState } from "react";

/** Lecture à voix haute (synthèse vocale du navigateur) : voix au choix, textes longs découpés, état visible, tests de diagnostic. */

export type SpeechState = "idle" | "speaking" | "error";
export interface SpeechStatus {
  state: SpeechState;
  message: string;
}
export interface VoiceInfo {
  key: string;
  name: string;
  lang: string;
  local: boolean;
  french: boolean;
}

const VOICE_KEY = "troptop_voice";
let status: SpeechStatus = { state: "idle", message: "" };
const listeners = new Set<(s: SpeechStatus) => void>();
let runId = 0; // identifie la lecture en cours : toute nouvelle lecture invalide l'ancienne

function setStatus(next: SpeechStatus) {
  status = next;
  listeners.forEach((l) => l(status));
}

const supported = () =>
  typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

const keyOf = (v: SpeechSynthesisVoice) => `${v.name}|${v.lang}`;
const isFrench = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace("_", "-").startsWith("fr");

// Les voix se chargent parfois après coup : on les met en mémoire dès le départ pour pouvoir parler IMMÉDIATEMENT au toucher
// (iPhone et Safari refusent de parler si l'ordre n'est pas donné directement après un geste).
let cache: SpeechSynthesisVoice[] = [];
function refreshVoices() {
  if (!supported()) return;
  try {
    const list = window.speechSynthesis.getVoices();
    if (list.length) cache = list;
  } catch {
    // ignoré
  }
}
if (supported()) {
  refreshVoices();
  try {
    window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
  } catch {
    // ignoré
  }
}

export function listVoices(): VoiceInfo[] {
  refreshVoices();
  return cache
    .map((v) => ({ key: keyOf(v), name: v.name, lang: v.lang, local: v.localService, french: isFrench(v) }))
    .sort((a, b) => Number(b.french) - Number(a.french) || a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));
}

export const getSavedVoice = (): string => {
  try {
    return localStorage.getItem(VOICE_KEY) ?? "";
  } catch {
    return "";
  }
};
export const saveVoice = (key: string) => {
  try {
    if (key) localStorage.setItem(VOICE_KEY, key);
    else localStorage.removeItem(VOICE_KEY);
  } catch {
    // ignoré
  }
};

function chooseVoice(override?: string): SpeechSynthesisVoice | null {
  refreshVoices();
  const wanted = override ?? getSavedVoice();
  if (wanted) {
    const chosen = cache.find((v) => keyOf(v) === wanted);
    if (chosen) return chosen;
  }
  const fr = cache.filter(isFrench);
  if (!fr.length) return null;
  // Les voix installées sur l'appareil marchent hors connexion : on les préfère aux voix « réseau ».
  const score = (v: SpeechSynthesisVoice) =>
    (v.lang.toLowerCase().replace("_", "-") === "fr-fr" ? 4 : 0) + (v.localService ? 3 : 0) + (/google|microsoft|siri|thomas|amélie|denise|julie|paul/i.test(v.name) ? 1 : 0);
  return [...fr].sort((a, b) => score(b) - score(a))[0];
}

/** Découpe en phrases courtes : Chrome coupe les lectures de plus d'environ 15 secondes. */
function chunk(text: string): string[] {
  const sentences = text.replace(/\s+/g, " ").trim().match(/[^.!?;:\n]+[.!?;:]?/g) ?? [text];
  const out: string[] = [];
  let cur = "";
  for (const s of sentences) {
    if ((cur + " " + s).length > 160 && cur) {
      out.push(cur.trim());
      cur = s;
    } else cur = cur ? `${cur} ${s}` : s;
  }
  if (cur.trim()) out.push(cur.trim());
  return out.flatMap((c) => (c.length > 240 ? c.match(/.{1,200}(\s|$)/g)?.map((x) => x.trim()) ?? [c] : [c]));
}

export function stopSpeaking() {
  runId++;
  if (supported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignoré
    }
  }
  if (status.state === "speaking") setStatus({ state: "idle", message: "" });
}

const NO_VOICE =
  "Aucune voix française n'est installée sur cet appareil. Installez-la dans les réglages de synthèse vocale (Android : Paramètres > Langue > Synthèse vocale), ou choisissez une autre voix dans Réglages audio.";
const NO_SOUND =
  "Le son ne démarre pas. Vérifiez le volume « Médias » (pas seulement la sonnerie), le mode silencieux, ou essayez une autre voix dans Réglages audio.";

/** Lit le texte. `voiceKey` force une voix précise (utilisé par le test des réglages). */
export function speakFrench(text: string, voiceKey?: string): void {
  if (!supported()) {
    setStatus({
      state: "error",
      message: "Cet appareil ou ce navigateur ne gère pas la lecture audio. Ouvrez le site dans Chrome ou Safari.",
    });
    return;
  }
  const parts = chunk(text);
  if (!parts.length) return;

  const my = ++runId;
  const synth = window.speechSynthesis;
  const busy = synth.speaking || synth.pending;
  try {
    if (busy) synth.cancel();
    synth.resume();
  } catch {
    // ignoré
  }
  setStatus({ state: "speaking", message: "" });

  const voice = chooseVoice(voiceKey);
  let started = false;

  const speakPart = (i: number) => {
    if (my !== runId) return;
    if (i >= parts.length) {
      setStatus({ state: "idle", message: "" });
      return;
    }
    const u = new SpeechSynthesisUtterance(parts[i]);
    u.lang = voice?.lang ?? "fr-FR";
    if (voice) u.voice = voice;
    u.rate = 0.98;
    u.onstart = () => {
      started = true;
    };
    u.onend = () => speakPart(i + 1);
    u.onerror = (e) => {
      if (my !== runId) return;
      const reason = (e as SpeechSynthesisErrorEvent).error;
      if (reason === "canceled" || reason === "interrupted") return;
      setStatus({ state: "error", message: `${voice ? NO_SOUND : NO_VOICE} (code : ${reason ?? "inconnu"})` });
    };
    try {
      synth.speak(u);
    } catch {
      setStatus({ state: "error", message: "La lecture audio est indisponible sur cet appareil." });
    }
  };

  // Aucune attente avant le premier ordre de lecture (nécessaire sur iPhone) ; une courte pause seulement après un cancel().
  if (busy) window.setTimeout(() => speakPart(0), 120);
  else speakPart(0);

  window.setTimeout(() => {
    if (my === runId && !started && !synth.speaking) {
      setStatus({ state: "error", message: voice ? NO_SOUND : NO_VOICE });
    }
  }, 3000);
}

/** Phrase d'essai avec la voix indiquée (ou la voix par défaut si vide). */
export function testVoice(voiceKey: string) {
  speakFrench("Bonjour ! Ceci est un test de la voix pour réviser le code de la route.", voiceKey || undefined);
}

/** Bip de 0,5 s : permet de savoir si le haut-parleur fonctionne, indépendamment de la synthèse vocale. */
export function playBeep(): boolean {
  try {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return false;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 660;
    gain.gain.value = 0.2;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
    osc.onended = () => void ctx.close();
    return true;
  } catch {
    return false;
  }
}

// ---- Fenêtre « Réglages audio » : état partagé ----
let settingsOpen = false;
const settingsListeners = new Set<(o: boolean) => void>();
export function openAudioSettings(open = true) {
  settingsOpen = open;
  settingsListeners.forEach((l) => l(open));
}
export function useAudioSettingsOpen(): boolean {
  const [o, setO] = useState(settingsOpen);
  useEffect(() => {
    settingsListeners.add(setO);
    return () => {
      settingsListeners.delete(setO);
    };
  }, []);
  return o;
}

export function useSpeechStatus(): SpeechStatus {
  const [s, setS] = useState(status);
  useEffect(() => {
    listeners.add(setS);
    setS(status);
    return () => {
      listeners.delete(setS);
    };
  }, []);
  return s;
}
