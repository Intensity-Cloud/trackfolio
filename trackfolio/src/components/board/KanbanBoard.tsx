import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { STAGES, type Application, type Stage } from "../../types";
import { StageColumn } from "./StageColumn";
import { ApplicationCard } from "../cards/ApplicationCard";
import { useApplicationsByStage } from "../../hooks/useApplications";
import { moveApplicationStage, reorderWithinStage } from "../../db/repo";
import { useUIStore } from "../../store/uiStore";

export function KanbanBoard({ searchQuery, tagFilters }: { searchQuery: string; tagFilters: string[] }) {
  const grouped = useApplicationsByStage();
  const [activeApp, setActiveApp] = useState<Application | null>(null);
  const triggerCelebration = useUIStore((s) => s.triggerCelebration);
  const showToast = useUIStore((s) => s.showToast);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 4 },
    }),
  );

  const filtered = useMemo(() => {
    if (!grouped) return undefined;
    const q = searchQuery.trim().toLowerCase();
    const result: Record<string, Application[]> = {};
    for (const stage of STAGES) {
      let list = grouped[stage] ?? [];
      if (q) {
        list = list.filter(
          (a) => a.company.toLowerCase().includes(q) || a.role.toLowerCase().includes(q) || a.tags.some((t) => t.toLowerCase().includes(q)),
        );
      }
      if (tagFilters.length > 0) {
        list = list.filter((a) => tagFilters.every((t) => a.tags.includes(t)));
      }
      result[stage] = list;
    }
    return result;
  }, [grouped, searchQuery, tagFilters]);

  function handleDragStart(event: DragStartEvent) {
    const app = findApp(event.active.id as string);
    setActiveApp(app ?? null);
  }

  function findApp(id: string): Application | undefined {
    if (!grouped) return undefined;
    for (const stage of STAGES) {
      const found = (grouped[stage] ?? []).find((a) => a.id === id);
      if (found) return found;
    }
    return undefined;
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveApp(null);
    if (!over || !grouped) return;

    const activeApp = findApp(active.id as string);
    if (!activeApp) return;

    const overData = over.data.current as { type?: string; stage?: Stage } | undefined;
    const overIsColumn = overData?.type === "column";
    const targetStage: Stage = overIsColumn ? (overData!.stage as Stage) : (findApp(over.id as string)?.stage ?? activeApp.stage);

    const sourceStage = activeApp.stage;
    const sourceList = (grouped[sourceStage] ?? []).filter((a) => a.id !== activeApp.id);
    const targetListRaw = sourceStage === targetStage ? sourceList : (grouped[targetStage] ?? []);

    let newIndex = targetListRaw.length;
    if (!overIsColumn) {
      const overIndex = targetListRaw.findIndex((a) => a.id === over.id);
      if (overIndex >= 0) newIndex = overIndex;
    }

    if (sourceStage === targetStage) {
      const oldIndex = (grouped[sourceStage] ?? []).findIndex((a) => a.id === activeApp.id);
      const overIndex = (grouped[sourceStage] ?? []).findIndex((a) => a.id === over.id);
      if (oldIndex === -1 || overIndex === -1 || oldIndex === overIndex) return;
      const reordered = arrayMove(grouped[sourceStage] ?? [], oldIndex, overIndex);
      await reorderWithinStage(sourceStage, reordered.map((a) => a.id));
      return;
    }

    const newOrderedIds = [...targetListRaw.slice(0, newIndex).map((a) => a.id), activeApp.id, ...targetListRaw.slice(newIndex).map((a) => a.id)];

    await moveApplicationStage(activeApp.id, targetStage, newIndex);
    await reorderWithinStage(targetStage, newOrderedIds);
    await reorderWithinStage(
      sourceStage,
      sourceList.map((a) => a.id),
    );

    showToast(`${activeApp.company} moved to ${targetStage === "oa" ? "OA / Assessment" : capitalize(targetStage)}`, "default");

    if (targetStage === "offer") {
      triggerCelebration(activeApp.id);
    }
  }

  if (!filtered) {
    return <BoardSkeleton />;
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex gap-4 h-full overflow-x-auto px-6 py-5 scrollbar-thin">
        {STAGES.map((stage) => (
          <StageColumn key={stage} stage={stage} applications={filtered[stage] ?? []} />
        ))}
      </div>
      <DragOverlay dropAnimation={{ duration: 220, easing: "cubic-bezier(0.2, 0.6, 0.4, 1)" }}>
        {activeApp && (
          <div className="rotate-2 w-[280px]">
            <ApplicationCard app={activeApp} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function BoardSkeleton() {
  return (
    <div className="flex gap-4 h-full overflow-x-auto px-6 py-5">
      {STAGES.map((s) => (
        <div key={s} className="w-[300px] flex-shrink-0">
          <div className="h-4 w-24 bg-surface-raised rounded mb-3 animate-pulse" />
          <div className="space-y-2.5">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-24 bg-surface-raised rounded-xl animate-pulse" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
