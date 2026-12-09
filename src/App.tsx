import { useState } from "react";
import { ActivationPanel } from "./components/ActivationView";
import { AdminView } from "./components/AdminView";
import { BeninInfoView } from "./components/BeninInfoView";
import { CoursesView } from "./components/CoursesView";
import { DashboardView } from "./components/DashboardView";
import { ExamsView, type ExamPreset } from "./components/ExamsView";
import { BottomNav, Header, type AppView } from "./components/Header";
import { LockedView } from "./components/LockedView";
import { OfflineIndicator } from "./components/PWAInstallButton";
import { SchoolView } from "./components/SchoolView";
import { SignsView } from "./components/SignsView";
import { SimulatorView } from "./components/SimulatorView";
import { useAuth } from "./context/AuthContext";
import { stopSpeaking, useRevisionProgress, type SyncStatus } from "./hooks/useRevisionProgress";

const SYNC_LABEL: Record<SyncStatus, string> = {
  idle: "",
  syncing: "Synchronisation…",
  synced: "Progression synchronisée",
  offline: "Hors-ligne : synchronisation à la reconnexion",
  error: "Synchronisation impossible pour le moment",
};

function firstName(displayName: string, email: string | null) {
  const n = displayName.trim().split(/\s+/)[0];
  return n || (email ?? "").split("@")[0] || "";
}

export default function App() {
  const { user, isAdmin, isActive, managedSchools, mySchool, logout } = useAuth();
  const {
    state,
    toggleTheme,
    toggleChapterComplete,
    markSignMastered,
    recordQuestionOutcome,
    recordExamResult,
    toggleVehicleChecklistItem,
    markScenarioSolved,
    resetProgress,
    syncStatus,
    flush,
  } = useRevisionProgress(user?.uid ?? null, isActive);

  const [currentView, setCurrentView] = useState<AppView>("home");
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [examPreset, setExamPreset] = useState<ExamPreset>({ type: "hub" });
  const [schoolIndex, setSchoolIndex] = useState(0);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const navigateTo = (view: AppView) => {
    stopSpeaking();
    setCurrentView(view);
    if (view !== "courses") setSelectedChapterId(null);
    if (view === "exams") setExamPreset({ type: "hub" });
    scrollTop();
  };

  const handleLogout = async () => {
    await flush();
    await logout();
  };

  const openExam = (preset: ExamPreset) => {
    stopSpeaking();
    // Les examens blancs, le quiz de panneaux et les erreurs demandent l'accès complet.
    if (!isActive) {
      setCurrentView("activate");
    } else {
      setExamPreset(preset);
      setCurrentView("exams");
    }
    scrollTop();
  };

  const openChapter = (chapterId: string) => {
    stopSpeaking();
    setSelectedChapterId(chapterId);
    setCurrentView("courses");
    scrollTop();
  };

  const goActivate = () => navigateTo("activate");
  const school = managedSchools[Math.min(schoolIndex, Math.max(managedSchools.length - 1, 0))];

  const shell = {
    currentView,
    onNavigate: navigateTo,
    isAdmin,
    isManager: managedSchools.length > 0,
    isActive,
    email: user?.email ?? "",
    schoolName: mySchool?.name ?? school?.name ?? null,
    syncLabel: isActive ? SYNC_LABEL[syncStatus] : "",
    theme: state.theme,
    onToggleTheme: toggleTheme,
    onLogout: handleLogout,
    onReset: resetProgress,
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header {...shell} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-8 pt-6 sm:px-6 sm:pt-8 lg:pb-12">
        {currentView === "home" && (
          <DashboardView
            progress={state}
            isActive={isActive}
            name={firstName(user?.displayName ?? "", user?.email ?? null)}
            schoolName={mySchool?.name ?? null}
            onNavigate={navigateTo}
            onOpenExamMode={(mode) => openExam({ type: mode === "blanc" ? "blanc" : "errors" })}
            onOpenChapter={openChapter}
          />
        )}

        {currentView === "courses" && (
          <CoursesView
            completedChapters={state.completedChapters}
            initialChapterId={selectedChapterId}
            onToggleComplete={toggleChapterComplete}
            onGoToExams={() => navigateTo("exams")}
            isActive={isActive}
            onActivate={goActivate}
          />
        )}

        {currentView === "signs" &&
          (isActive ? (
            <SignsView
              masteredSigns={state.masteredSigns}
              onMarkSignMastered={markSignMastered}
              onStartSignsQuiz={() => openExam({ type: "signs" })}
            />
          ) : (
            <LockedView
              title="Les panneaux sont réservés à l’accès complet"
              description="Fiches illustrées, flashcards et quiz de panneaux : un code d’accès débloque toute la signalisation."
              onActivate={goActivate}
              onBack={() => navigateTo("home")}
              backLabel="Retour à l’accueil"
            />
          ))}

        {currentView === "simulator" &&
          (isActive ? (
            <SimulatorView solvedScenarios={state.solvedScenarios} onMarkScenarioSolved={markScenarioSolved} />
          ) : (
            <LockedView
              title="Le simulateur est réservé à l’accès complet"
              description="Priorités aux intersections, distances d’arrêt et effet de la pluie : un code d’accès débloque le simulateur."
              onActivate={goActivate}
              onBack={() => navigateTo("home")}
              backLabel="Retour à l’accueil"
            />
          ))}

        {currentView === "exams" && (
          <ExamsView
            bestScores={state.bestScores}
            wrongQuestionIds={state.wrongQuestionIds}
            initialPreset={examPreset}
            onRecordQuestionOutcome={recordQuestionOutcome}
            onRecordExamResult={recordExamResult}
            isActive={isActive}
            onActivate={goActivate}
          />
        )}

        {currentView === "benin" && (
          <BeninInfoView checkedVehicleItems={state.checkedVehicleItems} onToggleChecklistItem={toggleVehicleChecklistItem} />
        )}

        {currentView === "activate" && <ActivationPanel onDone={() => navigateTo("home")} />}

        {currentView === "school" && school && (
          <div className="space-y-4">
            {managedSchools.length > 1 && (
              <select
                value={schoolIndex}
                onChange={(e) => setSchoolIndex(Number(e.target.value))}
                aria-label="Choisir l’auto-école"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              >
                {managedSchools.map((s, i) => (
                  <option key={s.id} value={i}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
            <SchoolView key={school.id} school={school} />
          </div>
        )}

        {currentView === "admin" && isAdmin && <AdminView />}
      </main>

      <footer className="border-t border-slate-200 bg-white pb-20 dark:border-slate-800 dark:bg-slate-950 lg:pb-0">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs leading-relaxed text-slate-500 sm:px-6 dark:text-slate-400">
          Supports de révision pédagogiques non officiels. Le Code de la route du Bénin a été actualisé en novembre 2026
          (loi n° 2026-18) : vérifiez les textes d’application auprès de l’ANaTT et de votre auto-école.
        </p>
      </footer>

      <BottomNav {...shell} />
      <OfflineIndicator />
    </div>
  );
}
