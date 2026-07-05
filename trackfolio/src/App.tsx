import { useEffect, useState } from "react";
import { KanbanBoard } from "./components/board/KanbanBoard";
import { TagFilterBar } from "./components/board/TagFilterBar";
import { OfferCelebration } from "./components/board/OfferCelebration";
import { Dashboard } from "./components/dashboard/Dashboard";
import { CalendarView } from "./components/dashboard/CalendarView";
import { TopBar } from "./components/layout/TopBar";
import { ImportModal } from "./components/layout/ImportModal";
import { ApplicationDrawer } from "./components/cards/ApplicationDrawer";
import { CreateApplicationModal } from "./components/cards/CreateApplicationModal";
import { CommandPalette } from "./components/commandPalette/CommandPalette";
import { DueSoonPanel } from "./components/reminders/DueSoonPanel";
import { Toast } from "./components/ui/Toast";
import { ensureSeeded } from "./db/repo";
import { useApplications, useSettings } from "./hooks/useApplications";
import { useUIStore } from "./store/uiStore";
import { collectDueItems, fireLocalNotification } from "./lib/reminders";

export default function App() {
  const [ready, setReady] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [dueOpen, setDueOpen] = useState(false);
  const view = useUIStore((s) => s.view);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const activeTagFilters = useUIStore((s) => s.activeTagFilters);
  const apps = useApplications();
  const settings = useSettings();

  useEffect(() => {
    ensureSeeded().then(() => setReady(true));
  }, []);

  const dueItems = apps ? collectDueItems(apps, settings?.reminderLeadDays ?? 3) : [];

  useEffect(() => {
    if (!settings?.browserNotificationsEnabled || !apps) return;
    const firedKey = "trackfolio-notified-ids";
    const fired: string[] = JSON.parse(sessionStorage.getItem(firedKey) ?? "[]");
    const dueNow = collectDueItems(apps, 0).filter((i) => i.kind === "reminder");
    const toFire = dueNow.filter((i) => !fired.includes(i.reminder!.id));
    for (const item of toFire) {
      fireLocalNotification(`${item.application.company} — ${item.label}`, "Due today in TrackFolio");
      fired.push(item.reminder!.id);
    }
    if (toFire.length > 0) sessionStorage.setItem(firedKey, JSON.stringify(fired));
  }, [apps, settings?.browserNotificationsEnabled]);

  if (!ready) {
    return (
      <div className="h-screen flex items-center justify-center bg-canvas">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-brass animate-pulse" />
          <div className="text-ink-faint text-xs font-mono">Loading your board…</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-canvas text-ink">
      <TopBar onImportClick={() => setImportOpen(true)} dueCount={dueItems.length} onBellClick={() => setDueOpen(true)} />

      <main className="flex-1 min-h-0 flex flex-col">
        {view === "board" && (
          <>
            <TagFilterBar />
            <div className="flex-1 min-h-0">
              <KanbanBoard searchQuery={searchQuery} tagFilters={activeTagFilters} />
            </div>
          </>
        )}
        {view === "dashboard" && <Dashboard />}
        {view === "calendar" && <CalendarView />}
      </main>

      <OfferCelebration />
      <ApplicationDrawer />
      <CreateApplicationModal />
      <CommandPalette onImportClick={() => setImportOpen(true)} />
      <ImportModal open={importOpen} onClose={() => setImportOpen(false)} />
      <DueSoonPanel open={dueOpen} onClose={() => setDueOpen(false)} items={dueItems} />
      <Toast />
    </div>
  );
}
