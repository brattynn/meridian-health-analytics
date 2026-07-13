interface LegendItem {
  label: string;
  color: string;
}

// Legend swatches mirror the mark (rect for bars/areas, short line for lines) and
// the text stays in a text token -- identity comes from the swatch, never the text color.
export function ChartLegend({ items, mark = "line" }: { items: LegendItem[]; mark?: "line" | "rect" }) {
  if (items.length < 2) return null;
  return (
    <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-1.5">
          {mark === "line" ? (
            <span aria-hidden className="inline-block h-[2px] w-3.5" style={{ backgroundColor: item.color }} />
          ) : (
            <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-[2px]" style={{ backgroundColor: item.color }} />
          )}
          <span className="text-[var(--text-secondary)]">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
