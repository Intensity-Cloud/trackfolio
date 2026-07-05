import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import type { Application, Stage } from "../../types";
import { STAGE_META } from "../../types";
import { ApplicationCard } from "../cards/ApplicationCard";
import { useUIStore } from "../../store/uiStore";

const STAGE_ACCENT: Record<Stage, string> = {
  wishlist: "bg-ink-faint",
  applied: "bg-arc",
  oa: "bg-[color:var(--color-signal-violet)]",
  interview: "bg-brass",
  offer: "bg-[color:var(--color-signal-green)]",
  rejected: "bg-[color:var(--color-signal-red)]",
  archived: "bg-ink-faint",
};

export function StageColumn({ stage, applications }: { stage: Stage; applications: Application[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage, data: { type: "column", stage } });
  const openCreateModal = useUIStore((s) => s.openCreateModal);

  return (
    <div className="flex flex-col w-[300px] flex-shrink-0 h-full">
      <div className="flex items-center justify-between px-1 mb-3">
        <div className="flex items-center gap-2">
          <span className={`h-1.5 w-1.5 rounded-full ${STAGE_ACCENT[stage]}`} />
          <h2 className="text-sm font-medium text-ink font-display">{STAGE_META[stage].label}</h2>
          <span className="text-xs text-ink-faint font-mono">{applications.length}</span>
        </div>
        <button
          onClick={() => openCreateModal(stage)}
          className="text-ink-faint hover:text-ink hover:bg-surface-hover rounded-md p-1 transition-colors"
          aria-label={`Add application to ${STAGE_META[stage].label}`}
        >
          <Plus size={14} />
        </button>
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 min-h-[120px] rounded-xl p-2 -m-2 transition-colors overflow-y-auto scrollbar-thin ${
          isOver ? "bg-surface-hover/60 ring-1 ring-[color:var(--color-arc)]/30" : ""
        }`}
      >
        <SortableContext items={applications.map((a) => a.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-2.5">
            <AnimatePresence initial={false}>
              {applications.map((app) => (
                <ApplicationCard key={app.id} app={app} />
              ))}
            </AnimatePresence>
            {applications.length === 0 && (
              <button
                onClick={() => openCreateModal(stage)}
                className="text-xs text-ink-faint border border-dashed border-hairline rounded-xl py-6 text-center hover:text-ink-dim hover:border-[color:var(--color-border-strong)] transition-colors"
              >
                Nothing here yet — add one
              </button>
            )}
          </div>
        </SortableContext>
      </div>
    </div>
  );
}
