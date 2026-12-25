#!/usr/bin/env python3
"""Stamp a new stock CSV and maintain the store timestamp and update history."""

from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
import os
import re
import sys
import tempfile
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any


INDIA_TIMEZONE = timezone(timedelta(hours=5, minutes=30))


def normalize_header(value: str) -> str:
    return re.sub(r"\s+", "_", value.strip().lower())


def load_stock_rows(path: Path) -> tuple[list[str], list[dict[str, str]]]:
    try:
        content = path.read_text(encoding="utf-8-sig")
    except OSError as error:
        raise ValueError(f"Cannot read stock CSV at {path}: {error}") from error

    reader = csv.DictReader(io.StringIO(content))
    if not reader.fieldnames:
        raise ValueError("Stock CSV is empty or missing its header row.")

    original_headers = reader.fieldnames
    normalized_original_headers = [normalize_header(header) for header in original_headers]
    headers = normalized_original_headers.copy()
    if len(headers) != len(set(headers)):
        raise ValueError("Stock CSV contains duplicate column names after normalization.")
    if "medicine_name" not in headers:
        raise ValueError("Stock CSV must contain a medicine_name column.")
    if "availability" not in headers:
        raise ValueError("Stock CSV must contain an availability column.")
    if "updated_date" not in headers:
        insert_at = headers.index("availability") + 1
        headers.insert(insert_at, "updated_date")

    rows: list[dict[str, str]] = []
    for line_number, source_row in enumerate(reader, start=2):
        if None in source_row:
            raise ValueError(f"Stock CSV row {line_number} has more values than the header.")

        row = {
            normalized_header: (source_row.get(original_header) or "").strip()
            for original_header, normalized_header in zip(
                original_headers, normalized_original_headers
            )
        }
        if not any(row.values()):
            continue
        if not row.get("medicine_name"):
            raise ValueError(f"Stock CSV row {line_number} is missing medicine_name.")
        rows.append(row)

    if not rows:
        raise ValueError("Stock CSV contains no medicine rows.")

    return headers, rows


def read_json(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise ValueError(f"Cannot read valid JSON from {path}: {error}") from error


def atomic_write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary_path: Path | None = None
    try:
        with tempfile.NamedTemporaryFile(
            mode="w",
            encoding="utf-8",
            newline="",
            dir=path.parent,
            prefix=f".{path.name}.",
            suffix=".tmp",
            delete=False,
        ) as temporary_file:
            temporary_path = Path(temporary_file.name)
            temporary_file.write(content)
            temporary_file.flush()
            os.fsync(temporary_file.fileno())
        os.replace(temporary_path, path)
    finally:
        if temporary_path and temporary_path.exists():
            temporary_path.unlink()


def stock_fingerprint(headers: list[str], rows: list[dict[str, str]]) -> str:
    columns = [header for header in headers if header != "updated_date"]
    snapshot = {
        "headers": columns,
        "rows": [{column: row.get(column, "") for column in columns} for row in rows],
    }
    encoded = json.dumps(snapshot, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(encoded.encode("utf-8")).hexdigest()


def classify_availability(value: str) -> str:
    normalized = value.strip().lower()
    if "out" in normalized:
        return "out"
    if "low" in normalized or "limited" in normalized:
        return "low"
    return "in"


def update_stock_files(
    stock_path: Path,
    config_path: Path,
    updates_path: Path,
    updated_by: str = "Stock CSV",
    now: datetime | None = None,
) -> dict[str, Any]:
    headers, rows = load_stock_rows(stock_path)

    config = read_json(config_path, {})
    if not isinstance(config, dict) or not isinstance(config.get("stock"), dict):
        raise ValueError(f"{config_path} must contain a stock object.")

    history = read_json(updates_path, [])
    if not isinstance(history, list) or any(not isinstance(entry, dict) for entry in history):
        raise ValueError(f"{updates_path} must contain a JSON array of update entries.")

    if now is None:
        now = datetime.now(INDIA_TIMEZONE)
    elif now.tzinfo is None:
        now = now.replace(tzinfo=INDIA_TIMEZONE)
    else:
        now = now.astimezone(INDIA_TIMEZONE)
    now = now.replace(second=0, microsecond=0)

    date_stamp = now.date().isoformat()
    timestamp = now.isoformat(timespec="minutes")
    source_hash = stock_fingerprint(headers, rows)

    if history:
        latest_entry = history[0]
        if (
            latest_entry.get("sourceHash") == source_hash
            and str(latest_entry.get("date", "")).startswith(date_stamp)
        ):
            return {
                "entry_added": False,
                "item_count": len(rows),
                "date": date_stamp,
            }

    for row in rows:
        row["updated_date"] = date_stamp

    status_counts = Counter(classify_availability(row.get("availability", "")) for row in rows)
    summary = (
        f"Stock refresh processed {len(rows)} medicines: "
        f"{status_counts['in']} in stock, {status_counts['low']} low stock, "
        f"{status_counts['out']} out of stock."
    )
    entry = {
        "date": timestamp,
        "itemCount": len(rows),
        "updatedBy": updated_by.strip() or "Stock CSV",
        "summary": summary,
        "sourceHash": source_hash,
    }
    history.insert(0, entry)
    config["stock"]["lastUpdated"] = timestamp

    csv_buffer = io.StringIO(newline="")
    writer = csv.DictWriter(csv_buffer, fieldnames=headers, lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)

    atomic_write(stock_path, csv_buffer.getvalue())
    atomic_write(config_path, json.dumps(config, indent=2, ensure_ascii=False) + "\n")
    atomic_write(updates_path, json.dumps(history, indent=2, ensure_ascii=False) + "\n")

    return {
        "entry_added": True,
        "item_count": len(rows),
        "date": date_stamp,
        "summary": summary,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Update stock dates and append pharmacy stock history.")
    parser.add_argument(
        "--updated-by",
        default="Stock CSV",
        help='Name to show in the update log (default: "Stock CSV").',
    )
    args = parser.parse_args()

    project_root = Path(__file__).resolve().parents[1]
    data_dir = project_root / "public" / "data"

    try:
        result = update_stock_files(
            data_dir / "stock.csv",
            data_dir / "store.config.json",
            data_dir / "updates.json",
            updated_by=args.updated_by,
        )
    except (OSError, ValueError, csv.Error) as error:
        print(f"Stock update failed: {error}", file=sys.stderr)
        return 1

    if not result["entry_added"]:
        print("No changes recorded: this stock data was already processed today.")
    else:
        print(
            f"Updated stock CSV, store configuration, and history: "
            f"{result['item_count']} medicines on {result['date']}."
        )
        print(result["summary"])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
