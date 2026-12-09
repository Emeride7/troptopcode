import { useState } from "react";
import { Menu, X } from "lucide-react";

export type AppView = "home" | "courses" | "signs" | "simulator" | "exams" | "benin" | "admin";

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onStartMockExam: () => void;
  isAdmin?: boolean;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: "home", label: "Accueil" },
  { id: "courses", label: "Cours" },
  { id: "signs", label: "Panneaux" },
  { id: "simulator", label: "Simulateur" },
  { id: "benin", label: "Infos Bénin" },
];

export function Header({ currentView, onNavigate, onStartMockExam, isAdmin = false }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navItems = isAdmin ? [...NAV_ITEMS, { id: "admin" as AppView, label: "Admin" }] : NAV_ITEMS;

  const handleSelect = (view: AppView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:gap-6 sm:px-6 sm:py-3.5 lg:gap-8">
        {/* Zone 1: Single-element brand wordmark + logo */}
        <button
          type="button"
          onClick={() => handleSelect("home")}
          className="font-display inline-flex min-w-0 cursor-pointer items-center gap-2 whitespace-nowrap text-left text-base font-bold tracking-tight text-slate-900 transition-colors hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded sm:gap-2.5 sm:text-lg dark:text-white dark:hover:text-emerald-400"
        >
          <img
            src="./favicon.png"
            alt=""
            className="h-7 w-7 shrink-0 rounded-lg bg-white p-0.5 ring-1 ring-slate-200 sm:h-8 sm:w-8 dark:ring-slate-700"
          />
          <span className="truncate">TROPTOP Code Bénin</span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Navigation principale">
          {navItems.map((item) => {
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                  active
                    ? "border-emerald-700 text-emerald-800 dark:border-emerald-400 dark:text-emerald-300"
                    : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onStartMockExam();
            }}
            className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 sm:px-4 sm:py-2 sm:text-sm dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            Examen blanc
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 md:hidden dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-950">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    active
                      ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleSelect("exams")}
              className={`w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                currentView === "exams"
                  ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              }`}
            >
              Séries & Erreurs
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
