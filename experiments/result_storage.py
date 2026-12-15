import json
import os
import tempfile
import threading
from pathlib import Path
from datetime import datetime
from uuid import uuid4

_STORAGE_LOCK = threading.Lock()


class ResultStorage:

    def __init__(self):

        self.storage_dir = Path(__file__).resolve().parent.parent / "data"
        self.storage_dir.mkdir(parents=True, exist_ok=True)

        self.file_path = self.storage_dir / "experiment_results.json"

    def load_results(self):

        if not self.file_path.exists():
            return []

        try:
            with open(self.file_path, "r", encoding="utf-8") as file:
                return json.load(file)

        except json.JSONDecodeError:
            return []

    def save_result(self, experiment_result):

        with _STORAGE_LOCK:
            results = self.load_results()
            run_id = experiment_result.get("run_id") or uuid4().hex
            experiment_result["run_id"] = run_id

            # Idempotent save: do not duplicate an existing run_id
            for existing in results:
                existing_exp = existing.get("experiment", {})
                if existing.get("run_id") == run_id or existing_exp.get("run_id") == run_id:
                    return {
                        "saved": True,
                        "duplicate": True,
                        "run_id": run_id,
                        "message": "Experiment result already saved",
                        "total_saved_results": len(results),
                        "file_path": str(self.file_path),
                    }

            record = {
                "run_id": run_id,
                "saved_at": datetime.now().isoformat(),
                "experiment": experiment_result
            }

            results.append(record)

            # Atomic write to prevent corruption
            fd, tmp_path = tempfile.mkstemp(
                dir=str(self.storage_dir),
                prefix=".tmp_results_",
                suffix=".json",
            )
            try:
                with os.fdopen(fd, "w", encoding="utf-8") as tmp_file:
                    json.dump(results, tmp_file, indent=4)
                os.replace(tmp_path, self.file_path)
            except Exception:
                if os.path.exists(tmp_path):
                    os.remove(tmp_path)
                raise

            return {
                "saved": True,
                "duplicate": False,
                "run_id": run_id,
                "message": "Experiment result saved successfully",
                "total_saved_results": len(results),
                "file_path": str(self.file_path)
            }

    def get_all_results(self, browser_id=None):

        if not browser_id:
            return []
        results = self.load_results()
        return [
            r for r in results
            if r.get("experiment", {}).get("browser_id") == browser_id
        ]