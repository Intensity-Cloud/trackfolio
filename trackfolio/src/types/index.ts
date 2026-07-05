// TrackFolio core data model.
// Schema is versioned (see db/schema.ts) so new fields can be added
// without breaking previously stored records. All new fields must be
// optional or have a safe default applied during migration.

export const STAGES = [
  "wishlist",
  "applied",
  "oa",
  "interview",
  "offer",
  "rejected",
  "archived",
] as const;

export type Stage = (typeof STAGES)[number];

export const STAGE_META: Record<Stage, { label: string; short: string }> = {
  wishlist: { label: "Wishlist", short: "Wishlist" },
  applied: { label: "Applied", short: "Applied" },
  oa: { label: "OA / Assessment", short: "OA" },
  interview: { label: "Interview", short: "Interview" },
  offer: { label: "Offer", short: "Offer" },
  rejected: { label: "Rejected", short: "Rejected" },
  archived: { label: "Archived", short: "Archived" },
};

export type Priority = "low" | "medium" | "high" | "dream";

export type EmploymentType =
  | "internship"
  | "new-grad"
  | "full-time"
  | "part-time"
  | "contract";

export type WorkMode = "remote" | "hybrid" | "onsite";

export interface StatusHistoryEntry {
  id: string;
  stage: Stage;
  enteredAt: string; // ISO date
  note?: string;
}

export interface ContactPerson {
  id: string;
  name: string;
  role?: string;
  email?: string;
  linkedin?: string;
  notes?: string;
}

export interface ReminderEntry {
  id: string;
  label: string;
  dueAt: string; // ISO date
  done: boolean;
  notifyBrowser?: boolean;
}

export interface ResumeVersion {
  id: string;
  filename: string;
  note?: string;
  linkedAt: string;
}

export interface Application {
  id: string;
  company: string;
  role: string;
  link?: string;
  companyLogoDomain?: string; // used to derive a favicon/logo
  location?: string;
  workMode?: WorkMode;
  employmentType?: EmploymentType;
  stage: Stage;
  priority: Priority;
  appliedDate?: string; // ISO date
  deadline?: string; // ISO date
  notes?: string;
  contacts: ContactPerson[];
  salary?: {
    amount?: number;
    currency?: string;
    period?: "year" | "month" | "hour" | "stipend";
  };
  resumeVersions: ResumeVersion[];
  tags: string[];
  statusHistory: StatusHistoryEntry[];
  reminders: ReminderEntry[];
  createdAt: string;
  updatedAt: string;
  archived: boolean;
  order: number; // manual ordering within a column
}

export const DEFAULT_TAGS = [
  "dream company",
  "remote",
  "referral",
  "sponsorship",
  "high priority",
  "long shot",
];

export interface TrackFolioSettings {
  id: "settings";
  theme: "dark" | "light";
  browserNotificationsEnabled: boolean;
  reminderLeadDays: number;
  onboardingSeen: boolean;
}

export interface ExportPayload {
  version: number;
  exportedAt: string;
  applications: Application[];
  settings?: TrackFolioSettings;
}
