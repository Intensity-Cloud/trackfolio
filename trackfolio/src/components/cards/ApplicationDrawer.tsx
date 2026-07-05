import { useEffect, useState } from "react";
import { format } from "date-fns";
import { nanoid } from "nanoid";
import { X, Trash2, Plus, ExternalLink, Bell, Users, FileText, Clock } from "lucide-react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { Input, Textarea, Select, Label } from "../ui/Input";
import { useUIStore } from "../../store/uiStore";
import { useApplications } from "../../hooks/useApplications";
import { deleteApplication, updateApplication, moveApplicationStage } from "../../db/repo";
import { STAGES, STAGE_META, DEFAULT_TAGS, type Application, type Stage } from "../../types";

export function ApplicationDrawer() {
  const selectedId = useUIStore((s) => s.selectedApplicationId);
  const closeApplication = useUIStore((s) => s.closeApplication);
  const triggerCelebration = useUIStore((s) => s.triggerCelebration);
  const showToast = useUIStore((s) => s.showToast);
  const apps = useApplications();
  const app = apps?.find((a) => a.id === selectedId);

  const [local, setLocal] = useState<Application | null>(null);
  const [newTag, setNewTag] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setLocal(app ?? null);
    setConfirmDelete(false);
  }, [app?.id]);

  if (!selectedId) return null;

  async function commit(patch: Partial<Application>) {
    if (!local) return;
    const merged = { ...local, ...patch };
    setLocal(merged);
    await updateApplication(local.id, patch);
  }

  async function handleStageChange(stage: Stage) {
    if (!local) return;
    await moveApplicationStage(local.id, stage, 9999);
    setLocal({ ...local, stage });
    if (stage === "offer") triggerCelebration(local.id);
  }

  async function handleDelete() {
    if (!local) return;
    await deleteApplication(local.id);
    showToast(`${local.company} removed`, "default");
    closeApplication();
  }

  function addTag(tag: string) {
    if (!local) return;
    const t = tag.trim();
    if (!t || local.tags.includes(t)) return;
    commit({ tags: [...local.tags, t] });
    setNewTag("");
  }

  function removeTag(tag: string) {
    if (!local) return;
    commit({ tags: local.tags.filter((t) => t !== tag) });
  }

  function addContact() {
    if (!local) return;
    commit({ contacts: [...local.contacts, { id: nanoid(), name: "New contact" }] });
  }

  function updateContact(id: string, patch: Partial<Application["contacts"][number]>) {
    if (!local) return;
    commit({ contacts: local.contacts.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  }

  function removeContact(id: string) {
    if (!local) return;
    commit({ contacts: local.contacts.filter((c) => c.id !== id) });
  }

  function addReminder() {
    if (!local) return;
    const in3days = new Date();
    in3days.setDate(in3days.getDate() + 3);
    commit({
      reminders: [
        ...local.reminders,
        { id: nanoid(), label: "Follow up", dueAt: in3days.toISOString(), done: false },
      ],
    });
  }

  function updateReminder(id: string, patch: Partial<Application["reminders"][number]>) {
    if (!local) return;
    commit({ reminders: local.reminders.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
  }

  function removeReminder(id: string) {
    if (!local) return;
    commit({ reminders: local.reminders.filter((r) => r.id !== id) });
  }

  function addResumeVersion() {
    if (!local) return;
    const filename = window.prompt("Resume filename (reference only)", "resume_v1.pdf");
    if (!filename) return;
    commit({
      resumeVersions: [
        ...local.resumeVersions,
        { id: nanoid(), filename, linkedAt: new Date().toISOString() },
      ],
    });
  }

  function removeResumeVersion(id: string) {
    if (!local) return;
    commit({ resumeVersions: local.resumeVersions.filter((r) => r.id !== id) });
  }

  return (
    <Modal open={!!selectedId} onClose={closeApplication} width="lg">
      {!local ? (
        <div className="p-10 text-center text-ink-dim text-sm">This application no longer exists.</div>
      ) : (
        <div className="flex flex-col max-h-[calc(100vh-2rem)] sm:max-h-[85vh]">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-hairline">
            <div className="min-w-0 flex-1">
              <input
                value={local.company}
                onChange={(e) => setLocal({ ...local, company: e.target.value })}
                onBlur={(e) => commit({ company: e.target.value })}
                className="text-xl font-display font-semibold bg-transparent outline-none w-full text-ink"
              />
              <input
                value={local.role}
                onChange={(e) => setLocal({ ...local, role: e.target.value })}
                onBlur={(e) => commit({ role: e.target.value })}
                className="text-sm text-ink-dim bg-transparent outline-none w-full mt-0.5"
              />
            </div>
            <button onClick={closeApplication} className="text-ink-faint hover:text-ink p-1.5 rounded-md hover:bg-surface-hover flex-shrink-0">
              <X size={18} />
            </button>
          </div>

          <div className="overflow-y-auto scrollbar-thin px-6 py-5 flex-1 space-y-6">
            {/* Stage selector */}
            <div className="flex flex-wrap gap-1.5">
              {STAGES.map((s) => (
                <button
                  key={s}
                  onClick={() => handleStageChange(s)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                    local.stage === s
                      ? "bg-brass text-[#14100a] border-brass font-semibold"
                      : "border-hairline text-ink-dim hover:border-[color:var(--color-border-strong)] hover:text-ink"
                  }`}
                >
                  {STAGE_META[s].label}
                </button>
              ))}
            </div>

            {/* Core fields grid */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Link</Label>
                <div className="flex gap-1.5">
                  <Input
                    placeholder="https://..."
                    value={local.link ?? ""}
                    onChange={(e) => setLocal({ ...local, link: e.target.value })}
                    onBlur={(e) => commit({ link: e.target.value })}
                  />
                  {local.link && (
                    <a href={local.link} target="_blank" rel="noreferrer" className="flex items-center px-2 text-ink-faint hover:text-arc">
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </div>
              <div>
                <Label>Location</Label>
                <Input
                  placeholder="City, state / Remote"
                  value={local.location ?? ""}
                  onChange={(e) => setLocal({ ...local, location: e.target.value })}
                  onBlur={(e) => commit({ location: e.target.value })}
                />
              </div>
              <div>
                <Label>Applied date</Label>
                <Input
                  type="date"
                  value={local.appliedDate ? local.appliedDate.slice(0, 10) : ""}
                  onChange={(e) => commit({ appliedDate: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                />
              </div>
              <div>
                <Label>Deadline</Label>
                <Input
                  type="date"
                  value={local.deadline ? local.deadline.slice(0, 10) : ""}
                  onChange={(e) => commit({ deadline: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                />
              </div>
              <div>
                <Label>Work mode</Label>
                <Select value={local.workMode ?? ""} onChange={(e) => commit({ workMode: (e.target.value || undefined) as any })}>
                  <option value="">—</option>
                  <option value="remote">Remote</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="onsite">Onsite</option>
                </Select>
              </div>
              <div>
                <Label>Priority</Label>
                <Select value={local.priority} onChange={(e) => commit({ priority: e.target.value as any })}>
                  <option value="dream">Dream</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </Select>
              </div>
              <div>
                <Label>Employment type</Label>
                <Select value={local.employmentType ?? ""} onChange={(e) => commit({ employmentType: (e.target.value || undefined) as any })}>
                  <option value="">—</option>
                  <option value="internship">Internship</option>
                  <option value="new-grad">New grad</option>
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="contract">Contract</option>
                </Select>
              </div>
              <div>
                <Label>Salary / stipend</Label>
                <div className="flex gap-1.5">
                  <Input
                    type="number"
                    placeholder="Amount"
                    value={local.salary?.amount ?? ""}
                    onChange={(e) =>
                      commit({ salary: { ...local.salary, amount: e.target.value ? Number(e.target.value) : undefined, currency: local.salary?.currency ?? "USD" } })
                    }
                  />
                  <Select
                    value={local.salary?.period ?? ""}
                    onChange={(e) => commit({ salary: { ...local.salary, period: (e.target.value || undefined) as any, currency: local.salary?.currency ?? "USD" } })}
                    className="max-w-28"
                  >
                    <option value="">Period</option>
                    <option value="year">/ year</option>
                    <option value="month">/ month</option>
                    <option value="hour">/ hour</option>
                    <option value="stipend">stipend</option>
                  </Select>
                </div>
              </div>
            </div>

            {/* Tags */}
            <div>
              <Label>Tags</Label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {local.tags.map((tag) => (
                  <Badge key={tag} tone={tag === "dream company" ? "brass" : "arc"} size="sm" className="cursor-pointer" >
                    <span onClick={() => removeTag(tag)}>{tag} ×</span>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-1.5">
                <Input
                  placeholder="Add a tag and press Enter"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addTag(newTag)}
                  list="default-tags"
                />
                <datalist id="default-tags">
                  {DEFAULT_TAGS.map((t) => (
                    <option key={t} value={t} />
                  ))}
                </datalist>
                <Button size="md" onClick={() => addTag(newTag)}>
                  <Plus size={14} />
                </Button>
              </div>
            </div>

            {/* Notes */}
            <div>
              <Label>Notes</Label>
              <Textarea
                value={local.notes ?? ""}
                onChange={(e) => setLocal({ ...local, notes: e.target.value })}
                onBlur={(e) => commit({ notes: e.target.value })}
                rows={4}
              />
            </div>

            {/* Contacts */}
            <Section icon={<Users size={14} />} title="Contacts" action={<Button size="sm" onClick={addContact}><Plus size={12} /> Add</Button>}>
              {local.contacts.length === 0 && <EmptyLine text="No contacts saved yet." />}
              <div className="space-y-2">
                {local.contacts.map((c) => (
                  <div key={c.id} className="bg-surface-hover rounded-lg p-2.5 flex flex-col gap-1.5">
                    <div className="flex gap-1.5">
                      <Input value={c.name} onChange={(e) => updateContact(c.id, { name: e.target.value })} placeholder="Name" className="flex-1" />
                      <Input value={c.role ?? ""} onChange={(e) => updateContact(c.id, { role: e.target.value })} placeholder="Role" className="flex-1" />
                      <button onClick={() => removeContact(c.id)} className="text-ink-faint hover:text-[color:var(--color-signal-red)] px-1">
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <Input value={c.email ?? ""} onChange={(e) => updateContact(c.id, { email: e.target.value })} placeholder="Email" />
                  </div>
                ))}
              </div>
            </Section>

            {/* Reminders */}
            <Section icon={<Bell size={14} />} title="Reminders" action={<Button size="sm" onClick={addReminder}><Plus size={12} /> Add</Button>}>
              {local.reminders.length === 0 && <EmptyLine text="No reminders set." />}
              <div className="space-y-2">
                {local.reminders.map((r) => (
                  <div key={r.id} className="flex items-center gap-2 bg-surface-hover rounded-lg p-2.5">
                    <input type="checkbox" checked={r.done} onChange={(e) => updateReminder(r.id, { done: e.target.checked })} className="accent-[color:var(--color-brass)]" />
                    <Input value={r.label} onChange={(e) => updateReminder(r.id, { label: e.target.value })} className="flex-1" />
                    <Input
                      type="date"
                      value={r.dueAt.slice(0, 10)}
                      onChange={(e) => updateReminder(r.id, { dueAt: new Date(e.target.value).toISOString() })}
                      className="w-36"
                    />
                    <button onClick={() => removeReminder(r.id)} className="text-ink-faint hover:text-[color:var(--color-signal-red)]">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </Section>

            {/* Resume versions */}
            <Section icon={<FileText size={14} />} title="Resume versions" action={<Button size="sm" onClick={addResumeVersion}><Plus size={12} /> Link</Button>}>
              {local.resumeVersions.length === 0 && <EmptyLine text="No resume version linked." />}
              <div className="space-y-1.5">
                {local.resumeVersions.map((r) => (
                  <div key={r.id} className="flex items-center gap-2 bg-surface-hover rounded-lg px-3 py-2 text-sm">
                    <FileText size={13} className="text-ink-faint" />
                    <span className="font-mono text-xs text-ink flex-1 truncate">{r.filename}</span>
                    <span className="text-[10px] text-ink-faint">{format(new Date(r.linkedAt), "MMM d")}</span>
                    <button onClick={() => removeResumeVersion(r.id)} className="text-ink-faint hover:text-[color:var(--color-signal-red)]">
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </Section>

            {/* Status history / timeline */}
            <Section icon={<Clock size={14} />} title="Status history">
              <div className="relative pl-4 space-y-4">
                <div className="absolute left-[5px] top-1 bottom-1 w-px bg-hairline" />
                {[...local.statusHistory]
                  .sort((a, b) => new Date(b.enteredAt).getTime() - new Date(a.enteredAt).getTime())
                  .map((h) => (
                    <div key={h.id} className="relative">
                      <span className="absolute -left-[19px] top-1 h-2.5 w-2.5 rounded-full bg-arc ring-4 ring-surface" />
                      <div className="text-xs font-medium text-ink">{STAGE_META[h.stage].label}</div>
                      <div className="text-[11px] text-ink-faint font-mono">{format(new Date(h.enteredAt), "MMM d, yyyy · h:mm a")}</div>
                      {h.note && <div className="text-xs text-ink-dim mt-0.5">{h.note}</div>}
                    </div>
                  ))}
              </div>
            </Section>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-hairline">
            <div className="text-[11px] text-ink-faint font-mono">
              Updated {format(new Date(local.updatedAt), "MMM d, yyyy · h:mm a")}
            </div>
            <div className="flex gap-2">
              {!confirmDelete ? (
                <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
                  <Trash2 size={13} /> Delete
                </Button>
              ) : (
                <>
                  <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                    Cancel
                  </Button>
                  <Button variant="danger" size="sm" onClick={handleDelete}>
                    Confirm delete
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

function Section({ icon, title, action, children }: { icon: React.ReactNode; title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-ink-dim uppercase tracking-wide">
          {icon}
          {title}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function EmptyLine({ text }: { text: string }) {
  return <div className="text-xs text-ink-faint italic py-1">{text}</div>;
}
