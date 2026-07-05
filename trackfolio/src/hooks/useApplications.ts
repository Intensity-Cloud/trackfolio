import { useLiveQuery } from "dexie-react-hooks";
import { db } from "../db/schema";
import type { Application } from "../types";

export function useApplications(): Application[] | undefined {
  return useLiveQuery(() => db.applications.toArray(), []);
}

export function useApplicationsByStage(): Record<string, Application[]> | undefined {
  const apps = useApplications();
  if (!apps) return undefined;
  const grouped: Record<string, Application[]> = {};
  for (const app of apps) {
    if (!grouped[app.stage]) grouped[app.stage] = [];
    grouped[app.stage].push(app);
  }
  for (const stage of Object.keys(grouped)) {
    grouped[stage].sort((a, b) => a.order - b.order);
  }
  return grouped;
}

export function useSettings() {
  return useLiveQuery(() => db.settings.get("settings"), []);
}
