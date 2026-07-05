import { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { Input, Label, Select } from "../ui/Input";
import { useUIStore } from "../../store/uiStore";
import { createApplication } from "../../db/repo";
import { STAGE_META, STAGES, type Stage } from "../../types";

export function CreateApplicationModal() {
  const isOpen = useUIStore((s) => s.isCreatingApplication);
  const stagePreset = useUIStore((s) => s.createStage) as Stage | null;
  const closeCreateModal = useUIStore((s) => s.closeCreateModal);
  const openApplication = useUIStore((s) => s.openApplication);
  const showToast = useUIStore((s) => s.showToast);

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [stage, setStage] = useState<Stage>(stagePreset ?? "wishlist");
  const [link, setLink] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function reset() {
    setCompany("");
    setRole("");
    setLink("");
    setStage("wishlist");
  }

  async function handleSubmit() {
    if (!company.trim() || !role.trim() || submitting) return;
    setSubmitting(true);
    const created = await createApplication({
      company: company.trim(),
      role: role.trim(),
      stage,
      link: link.trim() || undefined,
    });
    setSubmitting(false);
    reset();
    closeCreateModal();
    showToast(`Added ${created.company}`, "success");
    openApplication(created.id);
  }

  return (
    <Modal
      open={isOpen}
      onClose={() => {
        reset();
        closeCreateModal();
      }}
      width="sm"
    >
      <div className="p-6">
        <h2 className="text-lg font-display font-semibold text-ink mb-4">New application</h2>
        <div className="space-y-4">
          <div>
            <Label>Company</Label>
            <Input autoFocus value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Anchorpoint Labs" />
          </div>
          <div>
            <Label>Role</Label>
            <Input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Software Engineering Intern"
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            />
          </div>
          <div>
            <Label>Link (optional)</Label>
            <Input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://..." />
          </div>
          <div>
            <Label>Stage</Label>
            <Select value={stage} onChange={(e) => setStage(e.target.value as Stage)}>
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {STAGE_META[s].label}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <Button
            variant="ghost"
            onClick={() => {
              reset();
              closeCreateModal();
            }}
          >
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit} disabled={!company.trim() || !role.trim() || submitting}>
            Add application
          </Button>
        </div>
      </div>
    </Modal>
  );
}
