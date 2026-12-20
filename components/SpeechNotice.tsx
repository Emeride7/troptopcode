import { Volume2, X } from "lucide-react";
import { stopSpeaking } from "../hooks/useRevisionProgress";
import { useSpeechStatus } from "../lib/speech";

/** Message affiché quand la lecture audio échoue (voix absente, volume coupé…), pour ne jamais rester muet sans explication. */
export function SpeechNotice() {
  const s = useSpeechStatus();
  if (s.state === "idle") return null;

  if (s.state === "speaking") {
    return (
      <div className="fixed inset-x-4 bottom-20 z-40 mx-auto flex max-w-md items-center gap-3 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-medium text-white shadow-lg lg:bottom-6" role="status">
        <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="flex-1">Lecture en cours…</span>
        <button type="button" onClick={stopSpeaking} className="cursor-pointer rounded-md bg-white/15 px-2.5 py-1 text-xs font-semibold hover:bg-white/25">
          Arrêter
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-x-4 bottom-20 z-40 mx-auto flex max-w-md items-start gap-3 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900 shadow-lg lg:bottom-6 dark:border-red-900 dark:bg-red-950 dark:text-red-100" role="alert">
      <Volume2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="flex-1">{s.message}</span>
      <button type="button" onClick={stopSpeaking} aria-label="Fermer" className="cursor-pointer rounded-md p-1 hover:bg-red-100 dark:hover:bg-red-900">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
