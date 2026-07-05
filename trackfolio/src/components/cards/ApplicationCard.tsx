import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion } from "framer-motion";
import { format, isPast, differenceInCalendarDays } from "date-fns";
import { Calendar, Link2, MapPin, Users, Bell } from "lucide-react";
import type { Application } from "../../types";
import { Badge } from "../ui/Badge";
import { useUIStore } from "../../store/uiStore";

const PRIORITY_DOT: Record<Application["priority"], string> = {
  dream: "bg-brass",
  high: "bg-[color:var(--color-signal-red)]",
  medium: "bg-arc",
  low: "bg-ink-faint",
};

function initials(company: string) {
  return company
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export function ApplicationCard({ app }: { app: Application }) {
  const openApplication = useUIStore((s) => s.openApplication);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: app.id,
    data: { type: "card", stage: app.stage },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const activeReminders = app.reminders.filter((r) => !r.done);
  const nextReminder = activeReminders.sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())[0];
  const deadlineSoon = app.deadline && differenceInCalendarDays(new Date(app.deadline), new Date()) <= 5;
  const deadlineOverdue = app.deadline && isPast(new Date(app.deadline));

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      layout
      layoutId={app.id}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: isDragging ? 0.4 : 1, y: 0, scale: isDragging ? 1.03 : 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 500, damping: 35 }}
      whileHover={{ y: -2 }}
      onClick={() => openApplication(app.id)}
      className="group bg-surface-raised border border-hairline rounded-xl p-3.5 cursor-grab active:cursor-grabbing card-shadow hover:card-shadow-hover hover:border-[color:var(--color-border-strong)] transition-[border-color,box-shadow] touch-none"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="flex-shrink-0 h-8 w-8 rounded-lg bg-surface-hover border border-hairline flex items-center justify-center text-[11px] font-semibold text-ink-dim font-display">
            {initials(app.company)}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium text-ink truncate">{app.company}</div>
            <div className="text-xs text-ink-dim truncate">{app.role}</div>
          </div>
        </div>
        <span className={`mt-1 h-1.5 w-1.5 rounded-full flex-shrink-0 ${PRIORITY_DOT[app.priority]}`} title={`Priority: ${app.priority}`} />
      </div>

      {(app.location || app.link) && (
        <div className="flex items-center gap-3 mt-2.5 text-[11px] text-ink-faint">
          {app.location && (
            <span className="flex items-center gap-1 truncate">
              <MapPin size={11} /> {app.location}
            </span>
          )}
          {app.link && (
            <span className="flex items-center gap-1">
              <Link2 size={11} />
            </span>
          )}
        </div>
      )}

      {app.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2.5">
          {app.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} tone={tag === "dream company" ? "brass" : "neutral"}>
              {tag}
            </Badge>
          ))}
          {app.tags.length > 3 && <Badge tone="neutral">+{app.tags.length - 3}</Badge>}
        </div>
      )}

      {(app.deadline || nextReminder) && (
        <div className="flex items-center gap-3 mt-2.5 pt-2.5 border-t border-hairline text-[11px]">
          {app.deadline && (
            <span
              className={`flex items-center gap-1 ${
                deadlineOverdue ? "text-[color:var(--color-signal-red)]" : deadlineSoon ? "text-brass" : "text-ink-faint"
              }`}
            >
              <Calendar size={11} />
              {format(new Date(app.deadline), "MMM d")}
            </span>
          )}
          {nextReminder && (
            <span className="flex items-center gap-1 text-arc">
              <Bell size={11} />
              {format(new Date(nextReminder.dueAt), "MMM d")}
            </span>
          )}
          {app.contacts.length > 0 && (
            <span className="flex items-center gap-1 text-ink-faint ml-auto">
              <Users size={11} />
              {app.contacts.length}
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
}
