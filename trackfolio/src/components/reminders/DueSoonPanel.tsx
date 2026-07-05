import { AnimatePresence, motion } from "framer-motion";
import { format } from "date-fns";
import { X, BellRing, AlertCircle } from "lucide-react";
import type { DueItem } from "../../lib/reminders";
import { useUIStore } from "../../store/uiStore";
import { updateApplication } from "../../db/repo";
import { Button } from "../ui/Button";
import { isNotificationSupported, requestNotificationPermission } from "../../lib/reminders";
import { updateSettings } from "../../db/repo";
import { useSettings } from "../../hooks/useApplications";

export function DueSoonPanel({ open, onClose, items }: { open: boolean; onClose: () => void; items: DueItem[] }) {
  const openApplication = useUIStore((s) => s.openApplication);
  const showToast = useUIStore((s) => s.showToast);
  const settings = useSettings();

  async function markReminderDone(item: DueItem) {
    if (!item.reminder) return;
    const app = item.application;
    await updateApplication(app.id, {
      reminders: app.reminders.map((r) => (r.id === item.reminder!.id ? { ...r, done: true } : r)),
    });
    showToast("Reminder marked done", "success");
  }

  async function enableNotifications() {
    const perm = await requestNotificationPermission();
    if (perm === "granted") {
      await updateSettings({ browserNotificationsEnabled: true });
      showToast("Browser notifications enabled", "success");
    } else {
      showToast("Notifications weren't allowed by the browser", "danger");
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed right-0 top-0 bottom-0 w-full sm:w-96 bg-surface border-l border-hairline z-50 flex flex-col"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
          >
            <div className="flex items-center justify-between px-5 h-14 border-b border-hairline flex-shrink-0">
              <div className="flex items-center gap-2">
                <BellRing size={16} className="text-brass" />
                <h2 className="font-display font-semibold text-ink">Due soon</h2>
              </div>
              <button onClick={onClose} className="text-ink-faint hover:text-ink p-1 rounded hover:bg-surface-hover">
                <X size={16} />
              </button>
            </div>

            {isNotificationSupported() && !settings?.browserNotificationsEnabled && (
              <div className="px-5 py-3 border-b border-hairline bg-surface-raised text-xs text-ink-dim flex items-center justify-between gap-2">
                <span>Get a browser alert for reminders too.</span>
                <Button size="sm" onClick={enableNotifications}>Enable</Button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto scrollbar-thin px-5 py-4 space-y-2.5">
              {items.length === 0 && (
                <div className="text-center py-16 text-ink-faint text-sm">
                  <BellRing size={28} className="mx-auto mb-3 opacity-40" />
                  Nothing due soon. Nice and clear.
                </div>
              )}
              {items.map((item, i) => (
                <div
                  key={`${item.application.id}-${item.kind}-${i}`}
                  className="bg-surface-raised border border-hairline rounded-xl p-3 hover:border-[color:var(--color-border-strong)] transition-colors cursor-pointer"
                  onClick={() => {
                    openApplication(item.application.id);
                    onClose();
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm text-ink font-medium truncate">{item.application.company}</div>
                      <div className="text-xs text-ink-dim truncate">{item.label}</div>
                    </div>
                    {item.overdue && <AlertCircle size={14} className="text-[color:var(--color-signal-red)] flex-shrink-0 mt-0.5" />}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className={`text-[11px] font-mono ${item.overdue ? "text-[color:var(--color-signal-red)]" : "text-ink-faint"}`}>
                      {item.overdue ? "Overdue · " : ""}
                      {format(new Date(item.dueAt), "MMM d, yyyy")}
                    </span>
                    {item.kind === "reminder" && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          markReminderDone(item);
                        }}
                        className="text-[11px] text-arc hover:underline"
                      >
                        Mark done
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
