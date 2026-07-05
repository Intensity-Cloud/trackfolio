import { useMemo } from "react";
import { X } from "lucide-react";
import { useApplications } from "../../hooks/useApplications";
import { useUIStore } from "../../store/uiStore";

export function TagFilterBar() {
  const apps = useApplications();
  const activeTagFilters = useUIStore((s) => s.activeTagFilters);
  const toggleTagFilter = useUIStore((s) => s.toggleTagFilter);
  const clearTagFilters = useUIStore((s) => s.clearTagFilters);

  const allTags = useMemo(() => {
    if (!apps) return [];
    const set = new Set<string>();
    for (const a of apps) for (const t of a.tags) set.add(t);
    return Array.from(set).sort();
  }, [apps]);

  if (allTags.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5 px-6 pt-3 flex-wrap">
      <span className="text-[11px] text-ink-faint mr-1">Filter:</span>
      {allTags.map((tag) => {
        const active = activeTagFilters.includes(tag);
        return (
          <button
            key={tag}
            onClick={() => toggleTagFilter(tag)}
            className={`text-[11px] px-2.5 py-1 rounded-full border transition-colors ${
              active
                ? "bg-brass text-[#14100a] border-brass font-medium"
                : "border-hairline text-ink-dim hover:border-[color:var(--color-border-strong)] hover:text-ink"
            }`}
          >
            {tag}
          </button>
        );
      })}
      {activeTagFilters.length > 0 && (
        <button onClick={clearTagFilters} className="text-[11px] text-ink-faint hover:text-ink flex items-center gap-0.5 ml-1">
          <X size={11} /> Clear
        </button>
      )}
    </div>
  );
}
