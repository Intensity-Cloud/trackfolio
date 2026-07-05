import { create } from "zustand";

export type ViewMode = "board" | "dashboard" | "calendar";

interface UIState {
  view: ViewMode;
  setView: (v: ViewMode) => void;

  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (v: boolean) => void;

  selectedApplicationId: string | null;
  openApplication: (id: string) => void;
  closeApplication: () => void;

  isCreatingApplication: boolean;
  createStage: string | null;
  openCreateModal: (stage?: string) => void;
  closeCreateModal: () => void;

  searchQuery: string;
  setSearchQuery: (q: string) => void;

  activeTagFilters: string[];
  toggleTagFilter: (tag: string) => void;
  clearTagFilters: () => void;

  celebrateOfferId: string | null;
  triggerCelebration: (id: string) => void;
  clearCelebration: () => void;

  toast: { id: string; message: string; tone: "default" | "success" | "danger" } | null;
  showToast: (message: string, tone?: "default" | "success" | "danger") => void;
  dismissToast: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  view: "board",
  setView: (v) => set({ view: v }),

  commandPaletteOpen: false,
  setCommandPaletteOpen: (v) => set({ commandPaletteOpen: v }),

  selectedApplicationId: null,
  openApplication: (id) => set({ selectedApplicationId: id }),
  closeApplication: () => set({ selectedApplicationId: null }),

  isCreatingApplication: false,
  createStage: null,
  openCreateModal: (stage) => set({ isCreatingApplication: true, createStage: stage ?? null }),
  closeCreateModal: () => set({ isCreatingApplication: false, createStage: null }),

  searchQuery: "",
  setSearchQuery: (q) => set({ searchQuery: q }),

  activeTagFilters: [],
  toggleTagFilter: (tag) =>
    set((s) => ({
      activeTagFilters: s.activeTagFilters.includes(tag)
        ? s.activeTagFilters.filter((t) => t !== tag)
        : [...s.activeTagFilters, tag],
    })),
  clearTagFilters: () => set({ activeTagFilters: [] }),

  celebrateOfferId: null,
  triggerCelebration: (id) => set({ celebrateOfferId: id }),
  clearCelebration: () => set({ celebrateOfferId: null }),

  toast: null,
  showToast: (message, tone = "default") => set({ toast: { id: crypto.randomUUID(), message, tone } }),
  dismissToast: () => set({ toast: null }),
}));
