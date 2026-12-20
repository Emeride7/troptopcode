import { useEffect, useState } from "react";

/** Lecture à voix haute (synthèse vocale du navigateur), fiabilisée : voix française choisie, textes longs découpés, état visible. */

export type SpeechState = "idle" | "speaking" | "error";
export interface SpeechStatus {
  state: SpeechState;
  message: string;
}

let status: SpeechStatus = { state: "idle", message: "" };
const listeners = new Set<(s: SpeechStatus) => void>();
let runId = 0; // identifie la lecture en cours : toute nouvelle lecture invalide l'ancienne

function setStatus(next: SpeechStatus) {
  status = next;
  listeners.forEach((l) => l(status));
}

const supported = () => typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    const now = synth.getVoices();
    if (now.length) return resolve(now);
    // Les voix se chargent parfois après coup (Chrome, Android).
    const done = () => {
      synth.removeEventListener("voiceschanged", done);
      resolve(synth.getVoices());
    };
    synth.addEventListener("voiceschanged", done);
    window.setTimeout(done, 1500);
  });
}

function pickFrench(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const fr = voices.filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith("fr"));
  if (!fr.length) return null;
  const score = (v: SpeechSynthesisVoice) =>
    (v.lang.toLowerCase().replace("_", "-") === "fr-fr" ? 4 : 0) +
    (/google|microsoft|siri|thomas|amélie|denise|julie|paul/i.test(v.name) ? 2 : 0) +
    (v.localService ? 1 : 0);
  return fr.sort((a, b) => score(b) - score(a))[0];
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

export async function speakFrench(text: string): Promise<void> {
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
  try {
    synth.cancel();
    synth.resume();
  } catch {
    // ignoré
  }
  setStatus({ state: "speaking", message: "" });

  const voice = pickFrench(await loadVoices());
  if (my !== runId) return;

  // Petite pause après cancel() : sinon Chrome ignore parfois la lecture suivante.
  await new Promise((r) => window.setTimeout(r, 80));
  if (my !== runId) return;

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
      setStatus({
        state: "error",
        message: voice
          ? "La lecture audio a échoué. Vérifiez le volume « Médias » de votre téléphone, puis réessayez."
          : "Aucune voix française n'est installée sur cet appareil. Installez-la dans les réglages de synthèse vocale (Android : Paramètres > Langue > Synthèse vocale).",
      });
    };
    try {
      synth.speak(u);
    } catch {
      setStatus({ state: "error", message: "La lecture audio est indisponible sur cet appareil." });
    }
  };
  speakPart(0);

  // Aucune lecture démarrée au bout de 2,5 s : on prévient au lieu de rester muet.
  window.setTimeout(() => {
    if (my === runId && !started && !synth.speaking) {
      setStatus({
        state: "error",
        message: voice
          ? "Le son ne démarre pas. Vérifiez le volume « Médias » (pas seulement la sonnerie) et que le téléphone n'est pas en silencieux."
          : "Aucune voix française n'est installée sur cet appareil. Installez-la dans les réglages de synthèse vocale, puis réessayez.",
      });
    }
  }, 2500);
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
