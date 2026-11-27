import json
from pathlib import Path
from datetime import datetime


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

        results = self.load_results()

        record = {
            "saved_at": datetime.now().isoformat(),
            "experiment": experiment_result
        }

        results.append(record)

        with open(self.file_path, "w", encoding="utf-8") as file:
            json.dump(results, file, indent=4)

        return {
            "message": "Experiment result saved successfully",
            "total_saved_results": len(results),
            "file_path": str(self.file_path)
        }

    def get_all_results(self):

        return self.load_results()