import { create } from "zustand";
import type { DateRange, TradeSide } from "./types";

interface DashboardStore {
  isDemoMode: boolean;
  setDemoMode: (v: boolean) => void;
  toggleMode: () => void;

  dateRange: DateRange;
  symbolFilter: string | null;
  sideFilter: TradeSide | null;
  setDateRange: (range: DateRange) => void;
  setSymbolFilter: (symbol: string | null) => void;
  setSideFilter: (side: TradeSide | null) => void;
  resetFilters: () => void;

  notes: Record<string, string>;
  setNote: (tradeId: string, note: string) => void;
  deleteNote: (tradeId: string) => void;
}

const initialFilters = {
  dateRange: "all" as DateRange,
  symbolFilter: null as string | null,
  sideFilter: null as TradeSide | null,
};

export const useDashboardStore = create<DashboardStore>((set) => ({
  isDemoMode: true,
  setDemoMode: (v) => set({ isDemoMode: v }),
  toggleMode: () => set((state) => ({ isDemoMode: !state.isDemoMode })),

  ...initialFilters,
  setDateRange: (dateRange) => set({ dateRange }),
  setSymbolFilter: (symbolFilter) => set({ symbolFilter }),
  setSideFilter: (sideFilter) => set({ sideFilter }),
  resetFilters: () => set(initialFilters),

  notes: {},
  setNote: (tradeId, note) =>
    set((state) => ({
      notes: { ...state.notes, [tradeId]: note },
    })),
  deleteNote: (tradeId) =>
    set((state) => {
      const { [tradeId]: _, ...rest } = state.notes;
      return { notes: rest };
    }),
}));
