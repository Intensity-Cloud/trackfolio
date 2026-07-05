import { useMemo, useState } from "react";
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval,
  isSameMonth, format, addMonths, subMonths, isToday,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useApplications } from "../../hooks/useApplications";
import { useUIStore } from "../../store/uiStore";
import type { Application } from "../../types";

interface DayEvent {
  application: Application;
  label: string;
  kind: "deadline" | "reminder";
}

export function CalendarView() {
  const apps = useApplications();
  const openApplication = useUIStore((s) => s.openApplication);
  const [cursor, setCursor] = useState(new Date());

  const eventsByDay = useMemo(() => {
    const map = new Map<string, DayEvent[]>();
    if (!apps) return map;
    for (const app of apps) {
      if (app.deadline) {
        const key = format(new Date(app.deadline), "yyyy-MM-dd");
        const list = map.get(key) ?? [];
        list.push({ application: app, label: `${app.company} deadline`, kind: "deadline" });
        map.set(key, list);
      }
      for (const r of app.reminders) {
        if (r.done) continue;
        const key = format(new Date(r.dueAt), "yyyy-MM-dd");
        const list = map.get(key) ?? [];
        list.push({ application: app, label: r.label, kind: "reminder" });
        map.set(key, list);
      }
    }
    return map;
  }, [apps]);

  const days = useMemo(() => {
    const monthStart = startOfMonth(cursor);
    const monthEnd = endOfMonth(cursor);
    const start = startOfWeek(monthStart);
    const end = endOfWeek(monthEnd);
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  if (!apps) {
    return <div className="p-6 text-ink-faint text-sm">Loading…</div>;
  }

  return (
    <div className="px-6 py-6 h-full overflow-y-auto scrollbar-thin">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-display font-semibold text-lg text-ink">{format(cursor, "MMMM yyyy")}</h2>
        <div className="flex items-center gap-1">
          <button onClick={() => setCursor(subMonths(cursor, 1))} className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-surface-hover text-ink-dim">
            <ChevronLeft size={16} />
          </button>
          <button onClick={() => setCursor(new Date())} className="text-xs px-2.5 h-8 rounded-lg hover:bg-surface-hover text-ink-dim">
            Today
          </button>
          <button onClick={() => setCursor(addMonths(cursor, 1))} className="h-8 w-8 flex items-center justify-center rounded-lg hover:bg-surface-hover text-ink-dim">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px bg-hairline rounded-xl overflow-hidden border border-hairline">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="bg-surface-raised text-center text-[11px] text-ink-faint py-2 font-medium">
            {d}
          </div>
        ))}
        {days.map((day) => {
          const key = format(day, "yyyy-MM-dd");
          const events = eventsByDay.get(key) ?? [];
          const inMonth = isSameMonth(day, cursor);
          return (
            <div
              key={key}
              className={`bg-surface min-h-[96px] p-1.5 ${inMonth ? "" : "opacity-40"} ${isToday(day) ? "ring-1 ring-inset ring-[color:var(--color-arc)]" : ""}`}
            >
              <div className={`text-[11px] mb-1 ${isToday(day) ? "text-arc font-semibold" : "text-ink-faint"}`}>{format(day, "d")}</div>
              <div className="space-y-1">
                {events.slice(0, 3).map((e, i) => (
                  <button
                    key={i}
                    onClick={() => openApplication(e.application.id)}
                    className={`w-full text-left text-[10px] px-1.5 py-0.5 rounded truncate block ${
                      e.kind === "deadline" ? "bg-[color:var(--color-signal-red)]/15 text-[color:var(--color-signal-red)]" : "bg-arc/15 text-arc"
                    }`}
                  >
                    {e.label}
                  </button>
                ))}
                {events.length > 3 && <div className="text-[10px] text-ink-faint px-1.5">+{events.length - 3} more</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
