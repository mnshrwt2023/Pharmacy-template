import csv
import json
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

from update_stock import update_stock_files


class UpdateStockTests(unittest.TestCase):
    def setUp(self):
        self.temporary_directory = tempfile.TemporaryDirectory()
        self.root = Path(self.temporary_directory.name)
        self.stock_path = self.root / "stock.csv"
        self.config_path = self.root / "store.config.json"
        self.updates_path = self.root / "updates.json"
        self.now = datetime(
            2026,
            12,
            25,
            12,
            16,
            tzinfo=timezone(timedelta(hours=5, minutes=30)),
        )

        self.stock_path.write_text(
            "medicine_name,availability,updated_date\n"
            "A,In Stock,2026-12-23\n"
            "B,Low Stock,2026-12-23\n"
            "C,Out of Stock,2026-12-23\n",
            encoding="utf-8",
        )
        self.config_path.write_text(
            json.dumps({"stock": {"lastUpdated": "2026-12-23T10:30:00+05:30"}}),
            encoding="utf-8",
        )
        self.updates_path.write_text(
            json.dumps([{"date": "2026-12-16T09:45:00+05:30", "itemCount": 2}]),
            encoding="utf-8",
        )

    def tearDown(self):
        self.temporary_directory.cleanup()

    def test_stamps_csv_and_prepends_history_without_losing_old_entries(self):
        result = update_stock_files(
            self.stock_path,
            self.config_path,
            self.updates_path,
            updated_by="Pharmacy owner",
            now=self.now,
        )

        with self.stock_path.open(encoding="utf-8", newline="") as stock_file:
            rows = list(csv.DictReader(stock_file))
        config = json.loads(self.config_path.read_text(encoding="utf-8"))
        history = json.loads(self.updates_path.read_text(encoding="utf-8"))

        self.assertTrue(result["entry_added"])
        self.assertEqual({row["updated_date"] for row in rows}, {"2026-12-25"})
        self.assertEqual(config["stock"]["lastUpdated"], "2026-12-25T12:16+05:30")
        self.assertEqual(len(history), 2)
        self.assertEqual(history[0]["itemCount"], 3)
        self.assertEqual(history[0]["updatedBy"], "Pharmacy owner")
        self.assertIn("1 low stock", history[0]["summary"])
        self.assertEqual(history[1]["date"], "2026-12-16T09:45:00+05:30")

    def test_rerunning_same_stock_same_day_does_not_duplicate_history(self):
        first = update_stock_files(
            self.stock_path, self.config_path, self.updates_path, now=self.now
        )
        second = update_stock_files(
            self.stock_path, self.config_path, self.updates_path, now=self.now
        )
        history = json.loads(self.updates_path.read_text(encoding="utf-8"))

        self.assertTrue(first["entry_added"])
        self.assertFalse(second["entry_added"])
        self.assertEqual(len(history), 2)

    def test_invalid_csv_does_not_modify_json_files(self):
        original_config = self.config_path.read_text(encoding="utf-8")
        original_history = self.updates_path.read_text(encoding="utf-8")
        self.stock_path.write_text("availability,updated_date\nIn Stock,2026-12-23\n", encoding="utf-8")

        with self.assertRaisesRegex(ValueError, "medicine_name"):
            update_stock_files(
                self.stock_path, self.config_path, self.updates_path, now=self.now
            )

        self.assertEqual(self.config_path.read_text(encoding="utf-8"), original_config)
        self.assertEqual(self.updates_path.read_text(encoding="utf-8"), original_history)

    def test_missing_updated_date_column_is_added_without_shifting_other_fields(self):
        self.stock_path.write_text(
            "medicine_name,availability,manufacturer\nA,In Stock,Example Labs\n",
            encoding="utf-8",
        )

        update_stock_files(
            self.stock_path, self.config_path, self.updates_path, now=self.now
        )

        with self.stock_path.open(encoding="utf-8", newline="") as stock_file:
            row = next(csv.DictReader(stock_file))
        self.assertEqual(row["updated_date"], "2026-12-25")
        self.assertEqual(row["manufacturer"], "Example Labs")


if __name__ == "__main__":
    unittest.main()
