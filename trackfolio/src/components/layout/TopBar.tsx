import { Search, Command, Kanban, LayoutDashboard, CalendarDays, Download, Upload, Bell } from "lucide-react";
import { useUIStore, type ViewMode } from "../../store/uiStore";
import { exportAllData } from "../../db/repo";
import { downloadExport } from "../../lib/importExport";

const NAV: { id: ViewMode; label: string; icon: React.ReactNode }[] = [
  { id: "board", label: "Board", icon: <Kanban size={14} /> },
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={14} /> },
  { id: "calendar", label: "Deadlines", icon: <CalendarDays size={14} /> },
];

export function TopBar({ onImportClick, dueCount, onBellClick }: { onImportClick: () => void; dueCount: number; onBellClick: () => void }) {
  const view = useUIStore((s) => s.view);
  const setView = useUIStore((s) => s.setView);
  const setCommandPaletteOpen = useUIStore((s) => s.setCommandPaletteOpen);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const setSearchQuery = useUIStore((s) => s.setSearchQuery);
  const showToast = useUIStore((s) => s.showToast);

  async function handleExport() {
    const payload = await exportAllData();
    downloadExport(payload);
    showToast("Exported JSON backup", "success");
  }

  return (
    <header className="flex-shrink-0 border-b border-hairline bg-canvas/95 backdrop-blur px-5 h-14 flex items-center gap-4 sticky top-0 z-30">
      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="h-6 w-6 rounded-md bg-brass flex items-center justify-center">
          <span className="text-[#14100a] font-display font-bold text-xs">T</span>
        </div>
        <span className="font-display font-semibold text-ink text-[15px] hidden sm:inline">TrackFolio</span>
      </div>

      <nav className="hidden md:flex items-center gap-1 bg-surface-raised border border-hairline rounded-lg p-0.5 ml-2">
        {NAV.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              view === item.id ? "bg-surface-hover text-ink" : "text-ink-dim hover:text-ink"
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      <button
        onClick={() => setCommandPaletteOpen(true)}
        className="flex-1 max-w-md flex items-center gap-2 bg-surface-raised border border-hairline rounded-lg px-3 h-8 text-ink-faint text-xs hover:border-[color:var(--color-border-strong)] transition-colors"
      >
        <Search size={13} />
        <span className="flex-1 text-left hidden sm:inline">Search or run a command…</span>
        <span className="flex items-center gap-0.5 border border-hairline rounded px-1 py-0.5 font-mono text-[10px]">
          <Command size={10} />K
        </span>
      </button>

      <div className="flex items-center gap-1.5 ml-auto flex-shrink-0">
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter board…"
          className="hidden lg:block w-40 bg-surface-raised border border-hairline rounded-lg px-2.5 h-8 text-xs text-ink placeholder:text-ink-faint outline-none focus:border-[color:var(--color-arc)]"
        />
        <button
          onClick={onBellClick}
          className="relative h-8 w-8 flex items-center justify-center rounded-lg text-ink-dim hover:text-ink hover:bg-surface-hover transition-colors"
          aria-label="Due soon"
        >
          <Bell size={15} />
          {dueCount > 0 && (
            <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-brass" />
          )}
        </button>
        <button
          onClick={handleExport}
          className="h-8 w-8 flex items-center justify-center rounded-lg text-ink-dim hover:text-ink hover:bg-surface-hover transition-colors"
          aria-label="Export JSON"
          title="Export JSON"
        >
          <Download size={15} />
        </button>
        <button
          onClick={onImportClick}
          className="h-8 w-8 flex items-center justify-center rounded-lg text-ink-dim hover:text-ink hover:bg-surface-hover transition-colors"
          aria-label="Import JSON"
          title="Import JSON"
        >
          <Upload size={15} />
        </button>
      </div>
    </header>
  );
}
