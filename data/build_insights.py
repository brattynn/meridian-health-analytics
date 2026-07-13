"""
Runs every .sql file in data/queries/ against data/hospital_ops.db and writes the
result set as JSON into app/data/. Each JSON file also carries the literal SQL
text under `_sql`, so the frontend's "View SQL" toggle shows the exact query
that produced the chart.
"""

import json
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / "hospital_ops.db"
QUERIES_DIR = Path(__file__).parent / "queries"
OUT_DIR = Path(__file__).parent.parent / "app" / "data"


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row

    sql_files = sorted(QUERIES_DIR.glob("*.sql"))
    if not sql_files:
        raise SystemExit(f"no .sql files found in {QUERIES_DIR}")

    manifest = {}
    for sql_file in sql_files:
        name = sql_file.stem
        sql_text = sql_file.read_text(encoding="utf-8")
        rows = [dict(r) for r in conn.execute(sql_text).fetchall()]

        out_path = OUT_DIR / f"{name}.json"
        out_path.write_text(
            json.dumps({"sql": sql_text.strip(), "rows": rows}, indent=2, default=str),
            encoding="utf-8",
        )
        manifest[name] = {"rows": len(rows), "file": f"{name}.json"}
        print(f"{name}: {len(rows)} rows -> {out_path.relative_to(OUT_DIR.parent.parent)}")

    (OUT_DIR / "_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    conn.close()


if __name__ == "__main__":
    main()
