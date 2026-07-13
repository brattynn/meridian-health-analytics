"use client";

import { useState } from "react";
import { ChartTooltip } from "./ChartTooltip";

interface HeatmapCell {
  row: string;
  col: string;
  value: number;
}

interface HeatmapProps {
  rows: string[];
  cols: string[];
  cells: HeatmapCell[];
  formatValue: (value: number) => string;
  rowLabel?: string;
  colLabel?: string;
}

// Sequential single-hue encoding (magnitude), per the dataviz skill's "compare
// magnitude on a grid -> heatmap, sequential color" rule.
export function Heatmap({ rows, cols, cells, formatValue }: HeatmapProps) {
  const [hover, setHover] = useState<{ cell: HeatmapCell; x: number; y: number } | null>(null);

  const byKey = new Map(cells.map((c) => [`${c.row}|${c.col}`, c]));
  const values = cells.map((c) => c.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;

  return (
    <div className="relative">
      <div
        className="grid gap-[2px]"
        style={{ gridTemplateColumns: `72px repeat(${cols.length}, minmax(20px, 1fr))` }}
      >
        <div />
        {cols.map((c) => (
          <div key={c} className="pb-1 text-center text-[10px] text-[var(--text-muted)]">
            {c}
          </div>
        ))}
        {rows.map((r) => (
          <div key={r} className="contents">
            <div className="flex items-center pr-2 text-xs text-[var(--text-secondary)]">{r}</div>
            {cols.map((c) => {
              const cell = byKey.get(`${r}|${c}`);
              const t = cell ? (cell.value - min) / range : 0;
              return (
                <div
                  key={c}
                  className="aspect-square min-h-[20px] cursor-default rounded-[2px]"
                  style={{
                    backgroundColor: cell
                      ? `color-mix(in oklab, var(--seq-low), var(--seq-high) ${Math.round(t * 100)}%)`
                      : "var(--gridline)",
                  }}
                  onMouseEnter={(e) =>
                    cell && setHover({ cell, x: e.clientX, y: e.clientY })
                  }
                  onMouseMove={(e) => cell && setHover({ cell, x: e.clientX, y: e.clientY })}
                  onMouseLeave={() => setHover(null)}
                />
              );
            })}
          </div>
        ))}
      </div>
      {hover && (
        <div
          className="pointer-events-none fixed z-30"
          style={{ left: hover.x + 12, top: hover.y + 12 }}
        >
          <ChartTooltip
            active
            label={`${hover.cell.row} · ${hover.cell.col}`}
            payload={[{ name: "avg wait", value: formatValue(hover.cell.value), color: "var(--series-1)" }]}
          />
        </div>
      )}
    </div>
  );
}
