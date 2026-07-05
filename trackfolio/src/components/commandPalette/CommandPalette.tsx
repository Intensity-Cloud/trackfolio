import { useEffect, useMemo } from "react";
import { Command } from "cmdk";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Search, LayoutDashboard, Kanban, CalendarDays, Download, Upload, Moon } from "lucide-react";
import { useUIStore } from "../../store/uiStore";
import { useApplications } from "../../hooks/useApplications";
import { exportAllData } from "../../db/repo";
import { downloadExport } from "../../lib/importExport";

export function CommandPalette({ onImportClick }: { onImportClick: () => void }) {
  const open = useUIStore((s) => s.commandPaletteOpen);
  const setOpen = useUIStore((s) => s.setCommandPaletteOpen);
  const setView = useUIStore((s) => s.setView);
  const openApplication = useUIStore((s) => s.openApplication);
  const openCreateModal = useUIStore((s) => s.openCreateModal);
  const showToast = useUIStore((s) => s.showToast);
  const apps = useApplications();

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!open);
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, setOpen]);

  const companies = useMemo(() => {
    if (!apps) return [];
    const seen = new Map<string, string>();
    for (const a of apps) seen.set(a.company, a.id);
    return Array.from(seen.entries());
  }, [apps]);

  async function handleExport() {
    const payload = await exportAllData();
    downloadExport(payload);
    showToast("Exported JSON backup", "success");
    setOpen(false);
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center pt-[12vh] px-4">
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="relative w-full max-w-xl"
          >
            <Command
              className="bg-surface border border-hairline rounded-2xl card-shadow-hover overflow-hidden"
              filter={(value, search) => (value.toLowerCase().includes(search.toLowerCase()) ? 1 : 0)}
            >
              <div className="flex items-center gap-2.5 px-4 border-b border-hairline">
                <Search size={15} className="text-ink-faint" />
                <Command.Input
                  autoFocus
                  placeholder="Search applications or run a command…"
                  className="flex-1 bg-transparent outline-none py-3.5 text-sm text-ink placeholder:text-ink-faint"
                />
                <kbd className="text-[10px] text-ink-faint border border-hairline rounded px-1.5 py-0.5 font-mono">ESC</kbd>
              </div>
              <Command.List className="max-h-[50vh] overflow-y-auto scrollbar-thin p-2">
                <Command.Empty className="text-sm text-ink-faint text-center py-8">No results found.</Command.Empty>

                <Command.Group heading="Quick actions" className="text-[11px] uppercase tracking-wide text-ink-faint px-2 py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-ink-faint [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
                  <Item
                    icon={<Plus size={14} />}
                    label="Add new application"
                    onSelect={() => {
                      openCreateModal();
                      setOpen(false);
                    }}
                  />
                  <Item
                    icon={<Kanban size={14} />}
                    label="Go to board"
                    onSelect={() => {
                      setView("board");
                      setOpen(false);
                    }}
                  />
                  <Item
                    icon={<LayoutDashboard size={14} />}
                    label="Go to dashboard"
                    onSelect={() => {
                      setView("dashboard");
                      setOpen(false);
                    }}
                  />
                  <Item
                    icon={<CalendarDays size={14} />}
                    label="Go to deadlines calendar"
                    onSelect={() => {
                      setView("calendar");
                      setOpen(false);
                    }}
                  />
                  <Item icon={<Download size={14} />} label="Export data as JSON" onSelect={handleExport} />
                  <Item
                    icon={<Upload size={14} />}
                    label="Import data from JSON"
                    onSelect={() => {
                      onImportClick();
                      setOpen(false);
                    }}
                  />
                  <Item
                    icon={<Moon size={14} />}
                    label="Toggle dark mode (coming soon)"
                    onSelect={() => {
                      showToast("TrackFolio ships dark-mode-only for now", "default");
                    }}
                  />
                </Command.Group>

                {companies.length > 0 && (
                  <Command.Group heading="Jump to company" className="[&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-ink-faint [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5">
                    {companies.map(([company, id]) => (
                      <Item
                        key={id}
                        icon={<Search size={14} />}
                        label={company}
                        onSelect={() => {
                          openApplication(id);
                          setOpen(false);
                        }}
                      />
                    ))}
                  </Command.Group>
                )}
              </Command.List>
              <div className="border-t border-hairline px-4 py-2 flex items-center gap-1 text-[11px] text-ink-faint">
                <span>Type to search everything, or press</span>
                <kbd className="border border-hairline rounded px-1 font-mono">↵</kbd>
                <span>to run</span>
              </div>
            </Command>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function Item({ icon, label, onSelect }: { icon: React.ReactNode; label: string; onSelect: () => void }) {
  return (
    <Command.Item
      onSelect={onSelect}
      value={label}
      className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-ink cursor-pointer data-[selected=true]:bg-surface-hover"
    >
      <span className="text-ink-faint">{icon}</span>
      {label}
    </Command.Item>
  );
}
