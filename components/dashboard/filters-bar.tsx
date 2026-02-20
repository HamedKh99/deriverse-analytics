"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";
import { useDashboardStore } from "@/lib/store";
import { DATE_RANGE_OPTIONS, SYMBOLS } from "@/lib/constants";
import type { DateRange, TradeSide } from "@/lib/types";

export function FiltersBar() {
  const dateRange = useDashboardStore((s) => s.dateRange);
  const symbolFilter = useDashboardStore((s) => s.symbolFilter);
  const sideFilter = useDashboardStore((s) => s.sideFilter);
  const setDateRange = useDashboardStore((s) => s.setDateRange);
  const setSymbolFilter = useDashboardStore((s) => s.setSymbolFilter);
  const setSideFilter = useDashboardStore((s) => s.setSideFilter);
  const resetFilters = useDashboardStore((s) => s.resetFilters);

  const hasActiveFilters =
    dateRange !== "all" || symbolFilter !== null || sideFilter !== null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        value={dateRange}
        onValueChange={(v) => setDateRange(v as DateRange)}
      >
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="Date Range" />
        </SelectTrigger>
        <SelectContent>
          {DATE_RANGE_OPTIONS.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={symbolFilter ?? "all"}
        onValueChange={(v) => setSymbolFilter(v === "all" ? null : v)}
      >
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="All Symbols" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Symbols</SelectItem>
          {SYMBOLS.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={sideFilter ?? "all"}
        onValueChange={(v) =>
          setSideFilter(v === "all" ? null : (v as TradeSide))
        }
      >
        <SelectTrigger className="w-[120px]">
          <SelectValue placeholder="All Sides" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Sides</SelectItem>
          <SelectItem value="long">Long</SelectItem>
          <SelectItem value="short">Short</SelectItem>
        </SelectContent>
      </Select>

      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={resetFilters}
          className="gap-1.5 text-xs"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </Button>
      )}
    </div>
  );
}
