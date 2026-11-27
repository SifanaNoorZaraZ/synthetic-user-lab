import json
from pathlib import Path
from collections import defaultdict


class PersonaAnalysis:

    def __init__(self):

        self.file_path = (
            Path(__file__).resolve().parent.parent
            / "data"
            / "experiment_results.json"
        )

    def load_latest_runs(self):

        with open(self.file_path, "r", encoding="utf-8") as file:
            records = json.load(file)

        latest_runs = {}

        for record in records:

            experiment = record.get("experiment", {})
            metadata = experiment.get("batch_metadata", {})

            if not metadata:
                continue

            experiment_id = experiment.get("experiment_id")
            repetition = metadata.get("repetition")

            key = (experiment_id, repetition)
            saved_at = record.get("saved_at", "")

            if (
                key not in latest_runs
                or saved_at > latest_runs[key]["saved_at"]
            ):

                latest_runs[key] = {
                    "saved_at": saved_at,
                    "experiment": experiment
                }

        return [
            item["experiment"]
            for item in latest_runs.values()
        ]

    def analyze_personas(self):

        runs = self.load_latest_runs()

        persona_groups = defaultdict(list)

        for run in runs:

            metadata = run.get("batch_metadata", {})
            persona_id = metadata.get("persona_id")

            if persona_id is None:
                continue

            persona_groups[persona_id].append(run)

        report = {}

        for persona_id, persona_runs in persona_groups.items():

            total_actions = 0
            successful_actions = 0
            failed_actions = 0
            success_rates = []

            experiment_breakdown = defaultdict(list)

            for run in persona_runs:

                evaluation = run.get("evaluation", {})

                total_actions += evaluation.get("total_actions", 0)

                successful_actions += evaluation.get(
                    "successful_actions", 0
                )

                failed_actions += evaluation.get(
                    "failed_actions", 0
                )

                success_rates.append(
                    evaluation.get("success_rate", 0)
                )

                experiment_breakdown[
                    run.get("experiment_id")
                ].append(evaluation.get("success_rate", 0))

            count = len(persona_runs)

            report[persona_id] = {
                "persona_name": persona_runs[0].get(
                    "batch_metadata", {}
                ).get("persona_id"),

                "total_runs": count,

                "average_actions": round(
                    total_actions / count, 2
                ),

                "total_successful_actions": successful_actions,

                "total_failed_actions": failed_actions,

                "average_success_rate": round(
                    sum(success_rates) / count, 2
                ),

                "experiment_breakdown": {
                    experiment_id: {
                        "runs": len(rates),
                        "average_success_rate": round(
                            sum(rates) / len(rates), 2
                        )
                    }
                    for experiment_id, rates
                    in experiment_breakdown.items()
                }
            }

        return {
            "total_personas": len(report),
            "persona_statistics": report
        }


if __name__ == "__main__":

    analyzer = PersonaAnalysis()

    results = analyzer.analyze_personas()

    print("\n========== PERSONA-WISE ANALYSIS ==========")

    print(json.dumps(results, indent=4))