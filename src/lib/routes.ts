import type { ExamPreset } from "../components/ExamsView";
import type { AppView } from "../components/Header";

export const VIEW_PATH: Record<AppView, string> = {
  home: "/",
  courses: "/cours",
  exams: "/examens",
  signs: "/panneaux",
  simulator: "/simulateur",
  benin: "/infos-benin",
  activate: "/activation",
  school: "/mon-auto-ecole",
  admin: "/admin",
};

export const AUTH_PATHS = ["/connexion", "/inscription", "/inscription/auto-ecole", "/mot-de-passe-oublie"] as const;
export const isAuthPath = (path: string) => (AUTH_PATHS as readonly string[]).includes(path);

export interface ParsedRoute {
  view: AppView;
  chapterId: string | null;
  preset: ExamPreset;
  adminTab: "accounts" | "schools";
}

export function presetPath(preset: ExamPreset): string {
  switch (preset.type) {
    case "blanc":
      return "/examens/examen-blanc";
    case "signs":
      return "/examens/quiz-panneaux";
    case "errors":
      return "/examens/mes-erreurs";
    case "serie":
      return `/examens/serie-${preset.index}`;
    default:
      return "/examens";
  }
}

/** Retourne null si l'adresse n'existe pas dans l'application. */
export function parseRoute(path: string): ParsedRoute | null {
  const base: Omit<ParsedRoute, "view"> = { chapterId: null, preset: { type: "hub" }, adminTab: "accounts" };
  const entry = (Object.entries(VIEW_PATH) as [AppView, string][]).find(([, p]) => p === path);
  if (entry) return { ...base, view: entry[0] };

  let m = path.match(/^\/cours\/([a-z0-9-]+)$/i);
  if (m) return { ...base, view: "courses", chapterId: m[1] };

  if (path === "/examens/examen-blanc") return { ...base, view: "exams", preset: { type: "blanc" } };
  if (path === "/examens/quiz-panneaux") return { ...base, view: "exams", preset: { type: "signs" } };
  if (path === "/examens/mes-erreurs") return { ...base, view: "exams", preset: { type: "errors" } };
  m = path.match(/^\/examens\/serie-([1-5])$/);
  if (m) return { ...base, view: "exams", preset: { type: "serie", index: Number(m[1]) as 1 | 2 | 3 | 4 | 5 } };

  if (path === "/admin/auto-ecoles") return { ...base, view: "admin", adminTab: "schools" };
  return null;
}

const TITLES: Record<AppView, string> = {
  home: "Accueil",
  courses: "Cours",
  exams: "Examens",
  signs: "Panneaux",
  simulator: "Simulateur",
  benin: "Infos Bénin",
  activate: "Activer mon accès",
  school: "Mon auto-école",
  admin: "Administration",
};
export const viewTitle = (view: AppView) => TITLES[view];
