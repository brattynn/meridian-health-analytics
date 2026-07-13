interface Column<T> {
  key: keyof T;
  label: string;
  align?: "left" | "right";
  format?: (value: T[keyof T]) => string;
}

export function DataTable<T>({
  rows,
  columns,
}: {
  rows: T[];
  columns: Column<T>[];
}) {
  return (
    <div className="max-h-96 overflow-auto rounded-md border border-[var(--gridline)]">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-[var(--page-plane)]">
          <tr>
            {columns.map((col) => (
              <th
                key={String(col.key)}
                className={
                  "border-b border-[var(--gridline)] px-3 py-2 font-medium text-[var(--text-secondary)] " +
                  (col.align === "right" ? "text-right" : "text-left")
                }
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-[var(--gridline)] last:border-0">
              {columns.map((col) => (
                <td
                  key={String(col.key)}
                  className={
                    "tabular-nums px-3 py-1.5 text-[var(--text-primary)] " +
                    (col.align === "right" ? "text-right" : "text-left")
                  }
                >
                  {col.format ? col.format(row[col.key]) : String(row[col.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
