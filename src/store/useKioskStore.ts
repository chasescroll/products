import { create } from "zustand";

export interface KioskFilter {
    state: string;
    category: string;
    name: string;
}

export type KioskSortOption = "newest" | "oldest" | "price_high" | "price_low";

export interface KioskListSummary {
    total: number;
    label: string;
    counts: Record<string, number>;
}

const emptyFilter: KioskFilter = {
    state: "",
    category: "",
    name: "",
};

const emptySummary: KioskListSummary = {
    total: 0,
    label: "items",
    counts: {},
};

type KioskStoreState = {
    initialFilter: KioskFilter;
    selectedFilter: KioskFilter;
    statusFilter: string;
    sortBy: KioskSortOption;
    listSummary: KioskListSummary;
    setInitialFilter: (data: Partial<KioskFilter>) => void;
    setSelectedFilter: (data: Partial<KioskFilter>) => void;
    setStatusFilter: (status: string) => void;
    setSortBy: (sort: KioskSortOption) => void;
    setListSummary: (summary: KioskListSummary) => void;
    resetFilters: () => void;
};

export const useKioskStore = create<KioskStoreState>((set) => ({
    initialFilter: { ...emptyFilter },
    selectedFilter: { ...emptyFilter },
    statusFilter: "ALL",
    sortBy: "newest",
    listSummary: { ...emptySummary },
    setInitialFilter: (data) =>
        set((state) => ({
            initialFilter: { ...state.initialFilter, ...data },
        })),
    setSelectedFilter: (data) =>
        set((state) => ({
            selectedFilter: { ...state.selectedFilter, ...data },
        })),
    setStatusFilter: (status) => set({ statusFilter: status }),
    setSortBy: (sortBy) => set({ sortBy }),
    setListSummary: (listSummary) =>
        set((state) => {
            const prev = state.listSummary;
            if (
                prev.total === listSummary.total &&
                prev.label === listSummary.label &&
                JSON.stringify(prev.counts) === JSON.stringify(listSummary.counts)
            ) {
                return state;
            }
            return { listSummary };
        }),
    resetFilters: () =>
        set(() => ({
            initialFilter: { ...emptyFilter },
            selectedFilter: { ...emptyFilter },
            statusFilter: "ALL",
            sortBy: "newest",
            listSummary: { ...emptySummary },
        })),
}));

export default useKioskStore;
