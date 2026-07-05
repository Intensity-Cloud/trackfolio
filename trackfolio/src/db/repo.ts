import { nanoid } from "nanoid";
import { db } from "./schema";
import { buildDemoApplications } from "../data/demoData";
import { normalizeApplications } from "../lib/normalize";
import type { Application, ExportPayload, Stage, TrackFolioSettings } from "../types";

export const SCHEMA_VERSION = 2;

const DEFAULT_SETTINGS: TrackFolioSettings = {
  id: "settings",
  theme: "dark",
  browserNotificationsEnabled: false,
  reminderLeadDays: 3,
  onboardingSeen: false,
};

export async function ensureSeeded(): Promise<void> {
  const count = await db.applications.count();
  if (count === 0) {
    const demo = buildDemoApplications();
    await db.applications.bulkAdd(demo);
  }
  const settings = await db.settings.get("settings");
  if (!settings) {
    await db.settings.add(DEFAULT_SETTINGS);
  }
}

export async function getAllApplications(): Promise<Application[]> {
  return db.applications.toArray();
}

export async function getSettings(): Promise<TrackFolioSettings> {
  const s = await db.settings.get("settings");
  return s ?? DEFAULT_SETTINGS;
}

export async function updateSettings(patch: Partial<TrackFolioSettings>): Promise<void> {
  const current = await getSettings();
  await db.settings.put({ ...current, ...patch });
}

export async function createApplication(partial: Partial<Application> & Pick<Application, "company" | "role">): Promise<Application> {
  const now = new Date().toISOString();
  const stage: Stage = partial.stage ?? "wishlist";
  const siblingCount = await db.applications.where("stage").equals(stage).count();

  const app: Application = {
    id: nanoid(),
    company: partial.company,
    role: partial.role,
    link: partial.link,
    companyLogoDomain: partial.companyLogoDomain,
    location: partial.location,
    workMode: partial.workMode,
    employmentType: partial.employmentType,
    stage,
    priority: partial.priority ?? "medium",
    appliedDate: partial.appliedDate,
    deadline: partial.deadline,
    notes: partial.notes ?? "",
    contacts: partial.contacts ?? [],
    salary: partial.salary,
    resumeVersions: partial.resumeVersions ?? [],
    tags: partial.tags ?? [],
    statusHistory: [{ id: nanoid(), stage, enteredAt: now }],
    reminders: partial.reminders ?? [],
    createdAt: now,
    updatedAt: now,
    archived: stage === "archived",
    order: siblingCount,
  };

  await db.applications.add(app);
  return app;
}

export async function updateApplication(id: string, patch: Partial<Application>): Promise<void> {
  const existing = await db.applications.get(id);
  if (!existing) return;
  await db.applications.put({ ...existing, ...patch, updatedAt: new Date().toISOString() });
}

export async function moveApplicationStage(id: string, newStage: Stage, newOrder: number, note?: string): Promise<void> {
  const existing = await db.applications.get(id);
  if (!existing) return;
  if (existing.stage === newStage) {
    await db.applications.put({ ...existing, order: newOrder, updatedAt: new Date().toISOString() });
    return;
  }
  const historyEntry = { id: nanoid(), stage: newStage, enteredAt: new Date().toISOString(), note };
  await db.applications.put({
    ...existing,
    stage: newStage,
    order: newOrder,
    archived: newStage === "archived",
    statusHistory: [...existing.statusHistory, historyEntry],
    updatedAt: new Date().toISOString(),
  });
}

export async function reorderWithinStage(stage: Stage, orderedIds: string[]): Promise<void> {
  await db.transaction("rw", db.applications, async () => {
    for (let i = 0; i < orderedIds.length; i++) {
      const existing = await db.applications.get(orderedIds[i]);
      if (existing) {
        await db.applications.put({ ...existing, stage, order: i, updatedAt: new Date().toISOString() });
      }
    }
  });
}

export async function deleteApplication(id: string): Promise<void> {
  await db.applications.delete(id);
}

export async function exportAllData(): Promise<ExportPayload> {
  const applications = await getAllApplications();
  const settings = await getSettings();
  return {
    version: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    applications,
    settings,
  };
}

export interface ImportResult {
  imported: number;
  skipped: number;
  totalIncoming: number;
}

/**
 * Imports a JSON payload defensively. Unknown/partial/malformed records are
 * normalized rather than rejected; only records that produce no usable
 * company/role are skipped. Import is additive by default (merge by id):
 * records whose id already exists are overwritten (last-write-wins), new
 * ids are inserted.
 */
export async function importData(payload: unknown): Promise<ImportResult> {
  const raw = (payload && typeof payload === "object" ? (payload as any).applications : payload) ?? [];
  const incoming = normalizeApplications(raw);
  let imported = 0;
  let skipped = 0;

  await db.transaction("rw", db.applications, async () => {
    for (const app of incoming) {
      if (!app.company || !app.role) {
        skipped++;
        continue;
      }
      await db.applications.put(app);
      imported++;
    }
  });

  return { imported, skipped, totalIncoming: incoming.length };
}

export async function wipeAllData(): Promise<void> {
  await db.applications.clear();
  await db.settings.clear();
}
