"""Runner script for executing SQL workflow files against DuckDB."""
import sys
from pathlib import Path
import duckdb

ROOT = Path(__file__).resolve().parent.parent
DB_PATH = ROOT / "dataset" / "grocery_sales.duckdb"


def split_sql_statements(sql_text: str) -> list[str]:
    statements = []
    current = []
    for line in sql_text.splitlines():
        stripped = line.strip()
        if stripped.startswith("--") or not stripped:
            continue
        current.append(line)
        if stripped.endswith(";"):
            stmt = "\n".join(current).strip()
            if stmt:
                statements.append(stmt)
            current = []
    if current:
        stmt = "\n".join(current).strip()
        if stmt:
            statements.append(stmt)
    return statements


def run_sql_file(con: duckdb.DuckDBPyConnection, sql_file: Path) -> None:
    print(f"\n==================== {sql_file.name} ====================")
    text = sql_file.read_text(encoding="utf-8")
    for idx, stmt in enumerate(split_sql_statements(text), 1):
        res = con.execute(stmt)
        if res.description:
            df = res.fetchdf()
            print(f"\n--- Query {idx} ---")
            print(df.to_string(index=False))
        else:
            print(f"[OK] Statement {idx} executed.")


def main() -> None:
    files = sys.argv[1:]
    if not files:
        print("Usage: python scripts/run_sql.py <sql_file1> [<sql_file2> ...]")
        sys.exit(1)
    con = duckdb.connect(str(DB_PATH))
    for f in files:
        sql_path = Path(f)
        if not sql_path.is_absolute():
            sql_path = ROOT / f
        run_sql_file(con, sql_path)
    con.close()


if __name__ == "__main__":
    main()
