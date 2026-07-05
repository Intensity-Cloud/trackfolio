import { differenceInCalendarDays, isPast } from "date-fns";
import type { Application, ReminderEntry } from "../types";

export interface DueItem {
  application: Application;
  kind: "reminder" | "deadline";
  label: string;
  dueAt: string;
  overdue: boolean;
  daysUntil: number;
  reminder?: ReminderEntry;
}

/** Builds a unified "due soon" list from both explicit reminders and card deadlines. */
export function collectDueItems(applications: Application[], leadDays = 5): DueItem[] {
  const items: DueItem[] = [];
  const activeApps = applications.filter((a) => a.stage !== "archived" && a.stage !== "rejected");

  for (const app of activeApps) {
    for (const reminder of app.reminders) {
      if (reminder.done) continue;
      const daysUntil = differenceInCalendarDays(new Date(reminder.dueAt), new Date());
      if (daysUntil <= leadDays) {
        items.push({
          application: app,
          kind: "reminder",
          label: reminder.label,
          dueAt: reminder.dueAt,
          overdue: isPast(new Date(reminder.dueAt)),
          daysUntil,
          reminder,
        });
      }
    }
    if (app.deadline) {
      const daysUntil = differenceInCalendarDays(new Date(app.deadline), new Date());
      if (daysUntil <= leadDays) {
        items.push({
          application: app,
          kind: "deadline",
          label: `${app.stage === "wishlist" ? "Application deadline" : "Deadline"} — ${app.company}`,
          dueAt: app.deadline,
          overdue: isPast(new Date(app.deadline)),
          daysUntil,
        });
      }
    }
  }

  return items.sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
}

export function isNotificationSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!isNotificationSupported()) return "denied";
  if (Notification.permission === "granted" || Notification.permission === "denied") {
    return Notification.permission;
  }
  return Notification.requestPermission();
}

export function fireLocalNotification(title: string, body: string) {
  if (!isNotificationSupported() || Notification.permission !== "granted") return;
  try {
    new Notification(title, { body, icon: "/favicon.svg" });
  } catch {
    // Notification construction can fail in some contexts (e.g. service worker
    // required on some platforms) — fail silently, in-app panel still shows it.
  }
}
