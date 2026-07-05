import { nanoid } from "nanoid";
import type { Application, Stage } from "../types";

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
};
const daysFromNow = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString();
};

function history(stages: { stage: Stage; daysAgoStart: number; note?: string }[]) {
  return stages.map((s) => ({
    id: nanoid(),
    stage: s.stage,
    enteredAt: daysAgo(s.daysAgoStart),
    note: s.note,
  }));
}

let orderCounters: Record<string, number> = {};
function nextOrder(stage: string) {
  orderCounters[stage] = (orderCounters[stage] ?? 0) + 1;
  return orderCounters[stage];
}

function base(partial: Partial<Application> & Pick<Application, "company" | "role" | "stage">): Application {
  const now = new Date().toISOString();
  return {
    id: nanoid(),
    link: undefined,
    location: "Remote",
    workMode: "remote",
    employmentType: "internship",
    priority: "medium",
    appliedDate: undefined,
    deadline: undefined,
    notes: "",
    contacts: [],
    salary: undefined,
    resumeVersions: [],
    tags: [],
    statusHistory: history([{ stage: partial.stage, daysAgoStart: 1 }]),
    reminders: [],
    createdAt: now,
    updatedAt: now,
    archived: partial.stage === "archived",
    order: nextOrder(partial.stage),
    ...partial,
  };
}

export function buildDemoApplications(): Application[] {
  orderCounters = {};
  return [
    base({
      company: "Anchorpoint Labs",
      role: "Software Engineering Intern",
      stage: "wishlist",
      priority: "dream",
      workMode: "hybrid",
      location: "Austin, TX",
      link: "https://example.com/careers/anchorpoint",
      deadline: daysFromNow(9),
      tags: ["dream company", "referral"],
      notes: "Reached out to a Notion alum who works here — waiting to hear back before applying cold.",
      resumeVersions: [{ id: nanoid(), filename: "resume_swe_v3.pdf", linkedAt: daysAgo(4) }],
    }),
    base({
      company: "Fieldstone Robotics",
      role: "Controls Engineering Intern",
      stage: "wishlist",
      priority: "high",
      workMode: "onsite",
      location: "Pittsburgh, PA",
      deadline: daysFromNow(21),
      tags: ["long shot"],
    }),
    base({
      company: "Lumen Analytics",
      role: "Data Science Intern",
      stage: "applied",
      priority: "high",
      appliedDate: daysAgo(6),
      workMode: "remote",
      tags: ["remote"],
      link: "https://example.com/careers/lumen",
      resumeVersions: [{ id: nanoid(), filename: "resume_ds_v2.pdf", linkedAt: daysAgo(6) }],
      statusHistory: history([
        { stage: "wishlist", daysAgoStart: 10 },
        { stage: "applied", daysAgoStart: 6, note: "Submitted via referral link" },
      ]),
      reminders: [{ id: nanoid(), label: "Follow up if no reply", dueAt: daysFromNow(4), done: false }],
    }),
    base({
      company: "Northwind Freight Co.",
      role: "Operations Analyst Intern",
      stage: "applied",
      priority: "low",
      appliedDate: daysAgo(14),
      workMode: "onsite",
      location: "Chicago, IL",
    }),
    base({
      company: "Verdant Foods",
      role: "Supply Chain Intern",
      stage: "applied",
      priority: "medium",
      appliedDate: daysAgo(3),
      workMode: "hybrid",
      tags: ["sponsorship"],
    }),
    base({
      company: "Cobalt Systems",
      role: "Backend Engineering Intern",
      stage: "oa",
      priority: "high",
      appliedDate: daysAgo(18),
      workMode: "remote",
      deadline: daysFromNow(2),
      tags: ["remote", "high priority"],
      notes: "HackerRank assessment: 2 DSA problems + 1 SQL. 90 min window, can start anytime before deadline.",
      statusHistory: history([
        { stage: "wishlist", daysAgoStart: 25 },
        { stage: "applied", daysAgoStart: 18 },
        { stage: "oa", daysAgoStart: 5, note: "OA link received via email" },
      ]),
      reminders: [{ id: nanoid(), label: "Complete online assessment", dueAt: daysFromNow(2), done: false, notifyBrowser: true }],
    }),
    base({
      company: "Hearthstone Capital",
      role: "Quant Research Intern",
      stage: "oa",
      priority: "dream",
      appliedDate: daysAgo(22),
      workMode: "onsite",
      location: "New York, NY",
      deadline: daysFromNow(1),
      tags: ["dream company"],
      notes: "Timed probability + brainteaser set. Review combinatorics before starting.",
      statusHistory: history([
        { stage: "applied", daysAgoStart: 22 },
        { stage: "oa", daysAgoStart: 4 },
      ]),
      reminders: [{ id: nanoid(), label: "Finish quant OA", dueAt: daysFromNow(1), done: false, notifyBrowser: true }],
    }),
    base({
      company: "Marrow Health",
      role: "Product Engineering Intern",
      stage: "interview",
      priority: "high",
      appliedDate: daysAgo(30),
      workMode: "hybrid",
      location: "Boston, MA",
      tags: ["remote"],
      contacts: [{ id: nanoid(), name: "Priya Nandakumar", role: "Engineering Manager", email: "priya@example.com", linkedin: "linkedin.com/in/priyan" }],
      notes: "Round 1 (behavioral) done — went well. Round 2 is a system design + pairing session.",
      statusHistory: history([
        { stage: "applied", daysAgoStart: 30 },
        { stage: "oa", daysAgoStart: 20 },
        { stage: "interview", daysAgoStart: 6, note: "Passed OA, scheduled first round" },
      ]),
      reminders: [{ id: nanoid(), label: "Round 2: system design interview", dueAt: daysFromNow(3), done: false, notifyBrowser: true }],
    }),
    base({
      company: "Kestrel Aerospace",
      role: "Flight Software Intern",
      stage: "interview",
      priority: "dream",
      appliedDate: daysAgo(40),
      workMode: "onsite",
      location: "Hawthorne, CA",
      tags: ["dream company"],
      contacts: [{ id: nanoid(), name: "Marcus Webb", role: "Recruiter", email: "marcus@example.com" }],
      notes: "Final round next week: onsite loop, 4 interviews back to back.",
      statusHistory: history([
        { stage: "applied", daysAgoStart: 40 },
        { stage: "oa", daysAgoStart: 30 },
        { stage: "interview", daysAgoStart: 12 },
      ]),
      reminders: [{ id: nanoid(), label: "Onsite loop — pack notebook + charger", dueAt: daysFromNow(5), done: false }],
    }),
    base({
      company: "Tidewater Studio",
      role: "Gameplay Engineering Intern",
      stage: "offer",
      priority: "high",
      appliedDate: daysAgo(55),
      workMode: "onsite",
      location: "Seattle, WA",
      tags: ["remote"],
      salary: { amount: 42, currency: "USD", period: "hour" },
      notes: "Verbal offer received, written offer expected by end of week. Need to respond by deadline.",
      deadline: daysFromNow(10),
      statusHistory: history([
        { stage: "applied", daysAgoStart: 55 },
        { stage: "oa", daysAgoStart: 45 },
        { stage: "interview", daysAgoStart: 25 },
        { stage: "offer", daysAgoStart: 2, note: "Verbal offer over call" },
      ]),
      reminders: [{ id: nanoid(), label: "Respond to offer", dueAt: daysFromNow(10), done: false, notifyBrowser: true }],
    }),
    base({
      company: "Palisade Insurance",
      role: "Actuarial Intern",
      stage: "rejected",
      priority: "low",
      appliedDate: daysAgo(60),
      workMode: "onsite",
      notes: "Rejected after first round — feedback was that they wanted someone with exams 1 & 2 passed already.",
      statusHistory: history([
        { stage: "applied", daysAgoStart: 60 },
        { stage: "interview", daysAgoStart: 35 },
        { stage: "rejected", daysAgoStart: 20, note: "Rejection email received" },
      ]),
    }),
    base({
      company: "Glasshouse Media",
      role: "Frontend Engineering Intern",
      stage: "archived",
      priority: "low",
      appliedDate: daysAgo(90),
      workMode: "remote",
      notes: "Role was cancelled by the company before interviews began.",
      statusHistory: history([
        { stage: "applied", daysAgoStart: 90 },
        { stage: "archived", daysAgoStart: 80, note: "Role closed by company" },
      ]),
    }),
  ];
}
