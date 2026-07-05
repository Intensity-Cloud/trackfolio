import { nanoid } from "nanoid";
import { STAGES, type Application, type ContactPerson, type Priority, type ReminderEntry, type ResumeVersion, type Stage, type StatusHistoryEntry } from "../types";

const VALID_PRIORITIES: Priority[] = ["low", "medium", "high", "dream"];

function isString(v: unknown): v is string {
  return typeof v === "string";
}

function safeDateString(v: unknown): string | undefined {
  if (!isString(v)) return undefined;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? undefined : v;
}

function safeStage(v: unknown): Stage {
  return isString(v) && (STAGES as readonly string[]).includes(v) ? (v as Stage) : "wishlist";
}

function safePriority(v: unknown): Priority {
  return isString(v) && VALID_PRIORITIES.includes(v as Priority) ? (v as Priority) : "medium";
}

function safeContacts(v: unknown): ContactPerson[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((c) => c && typeof c === "object")
    .map((c: any) => ({
      id: isString(c.id) ? c.id : nanoid(),
      name: isString(c.name) ? c.name : "Unnamed contact",
      role: isString(c.role) ? c.role : undefined,
      email: isString(c.email) ? c.email : undefined,
      linkedin: isString(c.linkedin) ? c.linkedin : undefined,
      notes: isString(c.notes) ? c.notes : undefined,
    }));
}

function safeReminders(v: unknown): ReminderEntry[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((r) => r && typeof r === "object" && safeDateString((r as any).dueAt))
    .map((r: any) => ({
      id: isString(r.id) ? r.id : nanoid(),
      label: isString(r.label) ? r.label : "Reminder",
      dueAt: safeDateString(r.dueAt) as string,
      done: typeof r.done === "boolean" ? r.done : false,
      notifyBrowser: typeof r.notifyBrowser === "boolean" ? r.notifyBrowser : false,
    }));
}

function safeResumeVersions(v: unknown): ResumeVersion[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((r) => r && typeof r === "object")
    .map((r: any) => ({
      id: isString(r.id) ? r.id : nanoid(),
      filename: isString(r.filename) ? r.filename : "resume.pdf",
      note: isString(r.note) ? r.note : undefined,
      linkedAt: safeDateString(r.linkedAt) ?? new Date().toISOString(),
    }));
}

function safeStatusHistory(v: unknown, fallbackStage: Stage): StatusHistoryEntry[] {
  if (!Array.isArray(v) || v.length === 0) {
    return [{ id: nanoid(), stage: fallbackStage, enteredAt: new Date().toISOString() }];
  }
  return v
    .filter((h) => h && typeof h === "object")
    .map((h: any) => ({
      id: isString(h.id) ? h.id : nanoid(),
      stage: safeStage(h.stage),
      enteredAt: safeDateString(h.enteredAt) ?? new Date().toISOString(),
      note: isString(h.note) ? h.note : undefined,
    }));
}

function safeTags(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.filter(isString).map((t) => t.trim()).filter(Boolean);
}

/**
 * Coerces an arbitrary unknown object (e.g. from a JSON import, an older
 * schema version, or a hand-edited file) into a fully valid Application.
 * Never throws — always returns a usable record so a single bad row in an
 * import can't break the whole batch.
 */
export function normalizeApplication(raw: unknown, fallbackOrder = 0): Application {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;

  const stage = safeStage(r.stage);
  const now = new Date().toISOString();

  return {
    id: isString(r.id) && r.id.length > 0 ? r.id : nanoid(),
    company: isString(r.company) && r.company.trim() ? r.company.trim() : "Untitled company",
    role: isString(r.role) && r.role.trim() ? r.role.trim() : "Untitled role",
    link: isString(r.link) ? r.link : undefined,
    companyLogoDomain: isString(r.companyLogoDomain) ? r.companyLogoDomain : undefined,
    location: isString(r.location) ? r.location : undefined,
    workMode: isString(r.workMode) && ["remote", "hybrid", "onsite"].includes(r.workMode) ? (r.workMode as any) : undefined,
    employmentType: isString(r.employmentType) ? (r.employmentType as any) : undefined,
    stage,
    priority: safePriority(r.priority),
    appliedDate: safeDateString(r.appliedDate),
    deadline: safeDateString(r.deadline),
    notes: isString(r.notes) ? r.notes : undefined,
    contacts: safeContacts(r.contacts),
    salary:
      r.salary && typeof r.salary === "object"
        ? {
            amount: typeof (r.salary as any).amount === "number" ? (r.salary as any).amount : undefined,
            currency: isString((r.salary as any).currency) ? (r.salary as any).currency : "USD",
            period: ["year", "month", "hour", "stipend"].includes((r.salary as any).period)
              ? (r.salary as any).period
              : undefined,
          }
        : undefined,
    resumeVersions: safeResumeVersions(r.resumeVersions),
    tags: safeTags(r.tags),
    statusHistory: safeStatusHistory(r.statusHistory, stage),
    reminders: safeReminders(r.reminders),
    createdAt: safeDateString(r.createdAt) ?? now,
    updatedAt: safeDateString(r.updatedAt) ?? now,
    archived: typeof r.archived === "boolean" ? r.archived : stage === "archived",
    order: typeof r.order === "number" ? r.order : fallbackOrder,
  };
}

export function normalizeApplications(raw: unknown): Application[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item, i) => normalizeApplication(item, i));
}
