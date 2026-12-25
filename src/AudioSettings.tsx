import { useEffect, useState } from "react";
import { Volume2, X } from "lucide-react";
import {
  getSavedVoice,
  listVoices,
  openAudioSettings,
  playBeep,
  saveVoice,
  stopSpeaking,
  testVoice,
  useAudioSettingsOpen,
  type VoiceInfo,
} from "../lib/speech";

const btn =
  "cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800";

export function AudioSettings() {
  const open = useAudioSettingsOpen();
  const [voices, setVoices] = useState<VoiceInfo[]>([]);
  const [selected, setSelected] = useState("");
  const [beepMsg, setBeepMsg] = useState("");

  useEffect(() => {
    if (!open) return;
    setSelected(getSavedVoice());
    setVoices(listVoices());
    setBeepMsg("");
    const t = window.setInterval(() => setVoices(listVoices()), 800); // les voix peuvent arriver après l'ouverture
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && openAudioSettings(false);
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearInterval(t);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!open) return null;
  const french = voices.filter((v) => v.french);
  const others = voices.filter((v) => !v.french);
  const label = (v: VoiceInfo) => `${v.name} (${v.lang})${v.local ? "" : " · en ligne"}`;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="audio-title">
      <div className="sheet-up max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <h2 id="audio-title" className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
            <Volume2 className="h-5 w-5 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            Réglages audio
          </h2>
          <button type="button" aria-label="Fermer" onClick={() => { stopSpeaking(); openAudioSettings(false); }} className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-4 w-4" />
          </button>
        </div>

        <section className="mt-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">1. Le haut-parleur fonctionne-t-il ?</h3>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Touchez le bouton : vous devez entendre un bip. Sinon, augmentez le volume « Médias » et désactivez le mode silencieux.
          </p>
          <button type="button" className={`${btn} mt-2`} onClick={() => setBeepMsg(playBeep() ? "Bip envoyé. L'avez-vous entendu ?" : "Ce navigateur ne peut pas jouer de son.")}>
            Jouer un bip
          </button>
          {beepMsg && <p role="status" className="mt-2 text-xs text-slate-700 dark:text-slate-300">{beepMsg}</p>}
        </section>

        <section className="mt-6">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">2. Choisir la voix</h3>
          {voices.length === 0 ? (
            <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              Aucune voix détectée sur cet appareil. Sur Android : Paramètres &gt; Langue &gt; Synthèse vocale &gt; installez les données vocales
              « Français ». Sur iPhone : Réglages &gt; Accessibilité &gt; Contenu énoncé &gt; Voix. Essayez aussi le navigateur Chrome.
            </p>
          ) : (
            <>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {voices.length} voix trouvée{voices.length > 1 ? "s" : ""}, dont {french.length} française{french.length > 1 ? "s" : ""}.
              </p>
              <select
                value={selected}
                onChange={(e) => {
                  setSelected(e.target.value);
                  saveVoice(e.target.value);
                }}
                aria-label="Voix"
                className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="">Automatique (voix française)</option>
                {french.length > 0 && (
                  <optgroup label="Français">
                    {french.map((v) => (
                      <option key={v.key} value={v.key}>{label(v)}</option>
                    ))}
                  </optgroup>
                )}
                {others.length > 0 && (
                  <optgroup label="Autres langues">
                    {others.map((v) => (
                      <option key={v.key} value={v.key}>{label(v)}</option>
                    ))}
                  </optgroup>
                )}
              </select>
              <button type="button" className={`${btn} mt-2`} onClick={() => testVoice(selected)}>
                Tester cette voix
              </button>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Si une voix reste muette, choisissez-en une autre : les voix « en ligne » demandent une connexion internet.
              </p>
            </>
          )}
        </section>

        <button
          type="button"
          onClick={() => { stopSpeaking(); openAudioSettings(false); }}
          className="mt-6 w-full cursor-pointer rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          Terminé
        </button>
      </div>
    </div>
  );
}
