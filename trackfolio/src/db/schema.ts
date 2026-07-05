import Dexie, { type EntityTable } from "dexie";
import type { Application, TrackFolioSettings } from "../types";

// IMPORTANT: Dexie migration strategy
// -----------------------------------
// Every schema change (new index, new table) must be added as a NEW
// `.version(n)` block below, never by editing an existing version block.
// Index strings only need to list fields you want to query/sort by —
// new optional fields on the Application object do NOT require a bump,
// since Dexie/IndexedDB is schemaless for non-indexed fields. We only
// bump the version number when we add/remove an actual index or table.
//
// `.upgrade()` callbacks backfill sane defaults for records created
// before a field existed, so older exports/imports never crash the UI.

export class TrackFolioDB extends Dexie {
  applications!: EntityTable<Application, "id">;
  settings!: EntityTable<TrackFolioSettings, "id">;

  constructor() {
    super("trackfolio-db");

    this.version(1).stores({
      applications: "id, company, stage, priority, deadline, appliedDate, order, archived",
      settings: "id",
    });

    // v2 reserved for future indexed fields, e.g. employmentType.
    this.version(2)
      .stores({
        applications: "id, company, stage, priority, deadline, appliedDate, order, archived, employmentType",
        settings: "id",
      })
      .upgrade(async (tx) => {
        await tx
          .table("applications")
          .toCollection()
          .modify((app: Application) => {
            if (!Array.isArray(app.tags)) app.tags = [];
            if (!Array.isArray(app.contacts)) app.contacts = [];
            if (!Array.isArray(app.reminders)) app.reminders = [];
            if (!Array.isArray(app.resumeVersions)) app.resumeVersions = [];
            if (!Array.isArray(app.statusHistory)) app.statusHistory = [];
            if (typeof app.archived !== "boolean") app.archived = app.stage === "archived";
          });
      });
  }
}

export const db = new TrackFolioDB();
