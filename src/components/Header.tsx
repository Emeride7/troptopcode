import { useEffect, useState, type ReactNode } from "react";
import {
  BookOpen,
  ClipboardCheck,
  Compass,
  Gauge,
  GraduationCap,
  House,
  LogOut,
  Moon,
  RotateCcw,
  Settings2,
  Sun,
  TrafficCone,
  Ellipsis,
  KeyRound,
  Volume2,
  X,
  Bell,
  type LucideIcon,
} from "lucide-react";
import { PWAInstallButton } from "./PWAInstallButton";
import { assetUrl } from "../lib/assets";
import { useAuth } from "../context/AuthContext";
import { openAudioSettings } from "../lib/speech";

export type AppView =
  | "home"
  | "courses"
  | "signs"
  | "simulator"
  | "exams"
  | "benin"
  | "admin"
  | "school"
  | "activate";

interface NavItem {
  id: AppView;
  label: string;
  icon: LucideIcon;
}

const MAIN_ITEMS: NavItem[] = [
  { id: "home", label: "Accueil", icon: House },
  { id: "courses", label: "Cours", icon: BookOpen },
  { id: "exams", label: "Examens", icon: ClipboardCheck },
  { id: "signs", label: "Panneaux", icon: TrafficCone },
];
const MORE_ITEMS: NavItem[] = [
  { id: "simulator", label: "Simulateur", icon: Gauge },
  { id: "benin", label: "Infos Bénin", icon: Compass },
];

export interface ShellProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  isAdmin: boolean;
  pendingCount: number;
  isManager: boolean;
  isActive: boolean;
  email: string;
  schoolName: string | null;
  syncLabel: string;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onLogout: () => void;
  onReset: () => void;
}

function useItems(isAdmin: boolean, isManager: boolean) {
  const extra: NavItem[] = [];
  if (isManager) extra.push({ id: "school", label: "Mon auto-école", icon: GraduationCap });
  if (isAdmin) extra.push({ id: "admin", label: "Admin", icon: Settings2 });
  return { desktop: [...MAIN_ITEMS, ...MORE_ITEMS, ...extra], more: [...MORE_ITEMS, ...extra] };
}

function Brand({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="font-display inline-flex min-w-0 cursor-pointer items-center gap-2.5 rounded text-left text-base font-bold tracking-tight text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 sm:text-lg dark:text-white"
    >
      <img src={assetUrl("favicon.png")} alt="" className="h-8 w-8 shrink-0 rounded-lg bg-white p-0.5 ring-1 ring-slate-200 dark:ring-slate-700" />
      <span className="truncate">TROPTOP Code</span>
    </button>
  );
}

function Badge({ n }: { n: number }) {
  if (!n) return null;
  return <span className="ml-1 inline-block rounded-full bg-red-600 px-1.5 text-[11px] font-bold leading-4 text-white">{n}</span>;
}

function initialOf(email: string) {
  return (email.trim()[0] ?? "?").toUpperCase();
}

export function Header(props: ShellProps) {
  const { currentView, onNavigate, isAdmin, isManager, isActive, email } = props;
  const [open, setOpen] = useState(false);
  const { desktop } = useItems(isAdmin, isManager);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div className="flag-stripe" aria-hidden="true" />
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-16">
        <Brand onClick={() => onNavigate("home")} />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
          {desktop.map((item) => {
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? "page" : undefined}
                className={`cursor-pointer whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                  active
                    ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                }`}
              >
                {item.label}
                {item.id === "admin" && <Badge n={props.pendingCount} />}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <button type="button" onClick={() => onNavigate("admin")} aria-label={`${props.pendingCount} compte(s) à valider`}
              className="inline-flex cursor-pointer items-center rounded-lg p-1.5 text-slate-600 dark:text-slate-300">
              <Bell className="h-5 w-5" aria-hidden="true" />
              <Badge n={props.pendingCount} />
            </button>
          )}
          {!isActive && (
            <button
              type="button"
              onClick={() => onNavigate("activate")}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:hover:bg-amber-900/60"
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Mode découverte ·</span> Activer
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Mon compte"
            aria-haspopup="dialog"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {initialOf(email)}
          </button>
        </div>
      </div>
      {open && <AccountSheet {...props} showNavLinks={false} onClose={() => setOpen(false)} />}
    </header>
  );
}

export function BottomNav(props: ShellProps) {
  const { currentView, onNavigate, isAdmin, isManager } = props;
  const [open, setOpen] = useState(false);
  const moreActive = ["simulator", "benin", "school", "admin", "activate"].includes(currentView);

  return (
    <>
      <nav
        aria-label="Navigation mobile"
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-950/95"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {MAIN_ITEMS.map((item) => {
            const active = currentView === item.id;
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-16 w-full cursor-pointer flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                    active ? "text-emerald-700 dark:text-emerald-400" : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  <span className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${active ? "bg-emerald-100 dark:bg-emerald-950/70" : ""}`}>
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  {item.label}
                </button>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-haspopup="dialog"
              className={`flex h-16 w-full cursor-pointer flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                moreActive ? "text-emerald-700 dark:text-emerald-400" : "text-slate-500 dark:text-slate-400"
              }`}
            >
              <span className={`flex h-7 w-12 items-center justify-center rounded-full ${moreActive ? "bg-emerald-100 dark:bg-emerald-950/70" : ""}`}>
                <Ellipsis className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>Plus<Badge n={props.pendingCount} /></span>
            </button>
          </li>
        </ul>
      </nav>
      {open && <AccountSheet {...props} isAdmin={isAdmin} isManager={isManager} showNavLinks onClose={() => setOpen(false)} />}
    </>
  );
}

function SheetButton({ icon: Icon, children, onClick, danger }: { icon: LucideIcon; children: ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 ${
        danger ? "text-red-700 dark:text-red-400" : "text-slate-800 dark:text-slate-100"
      }`}
    >
      <Icon className="h-4.5 w-4.5 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
      {children}
    </button>
  );
}

function AccountSheet(props: ShellProps & { showNavLinks: boolean; onClose: () => void }) {
  const { onNavigate, isAdmin, isManager, isActive, email, schoolName, syncLabel, theme, onToggleTheme, onLogout, onReset, onClose, showNavLinks } = props;
  const [confirmReset, setConfirmReset] = useState(false);
  const { profile, setMyReminders } = useAuth();
  const remindersOn = profile?.remindersEnabled ?? true;
  const { more } = useItems(isAdmin, isManager);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const go = (view: AppView) => {
    onClose();
    onNavigate(view);
  };

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menu du compte">
      <button type="button" aria-label="Fermer" className="absolute inset-0 cursor-default bg-slate-950/50" onClick={onClose} />
      <div className="sheet-up safe-bottom absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-4 shadow-xl lg:inset-x-auto lg:bottom-auto lg:right-6 lg:top-16 lg:w-80 lg:rounded-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-2 flex items-start justify-between gap-3 px-3 pt-1">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{email}</p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {isActive ? "Accès complet" : "Mode découverte"}
              {schoolName ? ` · ${schoolName}` : ""}
            </p>
            {syncLabel && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{syncLabel}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Fermer" className="cursor-pointer rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-4 w-4" />
          </button>
        </div>

        {!isActive && (
          <div className="px-3 pb-2">
            <button
              type="button"
              onClick={() => go("activate")}
              className="w-full cursor-pointer rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              Activer mon accès complet
            </button>
          </div>
        )}

        {showNavLinks && (
          <div className="border-t border-slate-100 py-1 dark:border-slate-800">
            {more.map((item) => (
              <SheetButton key={item.id} icon={item.icon} onClick={() => go(item.id)}>
                {item.label}
                {item.id === "admin" && <Badge n={props.pendingCount} />}
              </SheetButton>
            ))}
          </div>
        )}

        <div className="border-t border-slate-100 py-1 dark:border-slate-800">
          <SheetButton icon={theme === "dark" ? Sun : Moon} onClick={onToggleTheme}>
            {theme === "dark" ? "Passer en mode clair" : "Passer en mode nuit"}
          </SheetButton>
          <div className="px-3 py-1.5">
            <PWAInstallButton />
          </div>
          <SheetButton icon={Volume2} onClick={() => { onClose(); openAudioSettings(); }}>
            Réglages audio (voix, volume)
          </SheetButton>
          {!isAdmin && !isManager && (
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-3 text-sm font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800">
              <span>Rappels de révision par email</span>
              <input
                type="checkbox"
                role="switch"
                checked={remindersOn}
                onChange={(e) => void setMyReminders(e.target.checked).catch(() => undefined)}
                className="h-4 w-4 accent-emerald-700"
              />
            </label>
          )}
          {!confirmReset ? (
            <SheetButton icon={RotateCcw} onClick={() => setConfirmReset(true)}>
              Réinitialiser ma progression
            </SheetButton>
          ) : (
            <div className="flex items-center gap-2 px-3 py-2 text-sm">
              <span className="text-slate-600 dark:text-slate-300">Tout effacer ?</span>
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                  onClose();
                }}
                className="cursor-pointer rounded-md bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Confirmer
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="cursor-pointer rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                Annuler
              </button>
            </div>
          )}
          <SheetButton icon={LogOut} onClick={onLogout} danger>
            Se déconnecter
          </SheetButton>
        </div>
      </div>
    </div>
  );
}
