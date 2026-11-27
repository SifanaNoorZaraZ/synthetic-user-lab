import json
from pathlib import Path
from collections import defaultdict


class BatchAnalysis:

    def __init__(self):

        self.file_path = (
            Path(__file__).resolve().parent.parent
            / "data"
            / "experiment_results.json"
        )

        self.report_path = (
            Path(__file__).resolve().parent.parent
            / "reports"
            / "research_analysis_report.json"
        )

    # LOAD EXPERIMENT DATA

    def load_latest_runs(self):

        with open(self.file_path, "r", encoding="utf-8") as file:
            records = json.load(file)

        grouped = defaultdict(list)

        for record in records:

            experiment = record.get("experiment", record)

            experiment_id = experiment.get("experiment_id")

            if experiment_id not in ["E1", "E2", "E3"]:
                continue

            grouped[experiment_id].append({
                "saved_at": record.get("saved_at", ""),
                "experiment": experiment
            })

        latest_runs = []

        for experiment_id, items in grouped.items():

            items.sort(
                key=lambda x: x["saved_at"],
                reverse=True
            )

            # Select latest four runs per experiment
            latest_runs.extend(
                item["experiment"]
                for item in items[:4]
            )

        return latest_runs

    # EXPERIMENT STATISTICS

    def calculate_experiment_statistics(self, runs):

        grouped = defaultdict(list)

        for run in runs:
            grouped[run["experiment_id"]].append(run)

        report = {}

        for experiment_id, experiment_runs in grouped.items():

            total_actions = 0
            successful_actions = 0
            failed_actions = 0

            success_rates = []

            for run in experiment_runs:

                evaluation = run.get("evaluation", {})

                total_actions += evaluation.get(
                    "total_actions", 0
                )

                successful_actions += evaluation.get(
                    "successful_actions", 0
                )

                failed_actions += evaluation.get(
                    "failed_actions", 0
                )

                success_rates.append(
                    evaluation.get("success_rate", 0)
                )

            count = len(experiment_runs)

            report[experiment_id] = {

                "experiment_name": experiment_runs[0].get(
                    "experiment_name"
                ),

                "repetitions": count,

                "average_actions": round(
                    total_actions / count, 2
                ),

                "total_successful_actions": successful_actions,

                "total_failed_actions": failed_actions,

                "average_success_rate": round(
                    sum(success_rates) / count, 2
                )
            }

        return report

    # PERSONA STATISTICS

    def calculate_persona_statistics(self, runs):

        grouped = defaultdict(list)

        for run in runs:

            agent_results = run.get("agent_results", {})
            persona = agent_results.get("persona")

            if not isinstance(persona, dict):
                continue

            persona_id = persona.get("id")

            if persona_id:
                grouped[persona_id].append(run)

        report = {}

        for persona_id, persona_runs in grouped.items():

            success_rates = []

            successful_actions = 0
            failed_actions = 0

            for run in persona_runs:

                evaluation = run.get("evaluation", {})

                success_rates.append(
                    evaluation.get("success_rate", 0)
                )

                successful_actions += evaluation.get(
                    "successful_actions", 0
                )

                failed_actions += evaluation.get(
                    "failed_actions", 0
                )

            persona = (
                persona_runs[0]
                .get("agent_results", {})
                .get("persona", {})
            )

            report[persona_id] = {

                "persona_name": persona.get("name"),

                "total_runs": len(persona_runs),

                "average_success_rate": round(
                    sum(success_rates) / len(success_rates), 2
                ),

                "total_successful_actions": successful_actions,

                "total_failed_actions": failed_actions
            }

        return report

    # RESEARCH OBSERVATIONS

    def generate_observations(self, experiment_statistics):

        observations = []

        if not experiment_statistics:
            return ["No experiment data available."]

        rates = {
            key: value["average_success_rate"]
            for key, value in experiment_statistics.items()
        }

        if len(rates) == 3:

            if len(set(rates.values())) == 1:

                observations.append(
                    "All three experiment configurations "
                    "achieved the same average success rate."
                )

            else:

                best = max(rates, key=rates.get)

                observations.append(
                    f"{best} achieved the highest average "
                    "action success rate."
                )

        for experiment_id, data in experiment_statistics.items():

            observations.append(
                f"{experiment_id}: "
                f"{data['repetitions']} runs, "
                f"{data['average_success_rate']}% average "
                "action success rate."
            )

        observations.append(
            "These findings represent the current controlled "
            "prototype experiments and do not establish "
            "general usability accuracy."
        )

        return observations

    # COMPLETE RESEARCH REPORT

    def generate_report(self):

        runs = self.load_latest_runs()

        experiment_statistics = (
            self.calculate_experiment_statistics(runs)
        )

        persona_statistics = (
            self.calculate_persona_statistics(runs)
        )

        observations = self.generate_observations(
            experiment_statistics
        )

        report = {

            "project": "Synthetic User Lab",

            "report_title": (
                "LLM-Based Synthetic User Usability Testing "
                "Research Analysis"
            ),

            "total_unique_runs": len(runs),

            "experiment_statistics": experiment_statistics,

            "persona_statistics": persona_statistics,

            "research_observations": observations,

            "limitations": [
                "Only a limited number of controlled runs "
                "were analysed.",

                "The current test website contains seeded "
                "usability issues.",

                "Real human usability testing has not yet "
                "been completed.",

                "Action success rate does not independently "
                "measure usability issue detection accuracy.",

                "Action sequence similarity between agents "
                "does not establish similarity to real human "
                "behaviour."
            ]
        }

        self.report_path.parent.mkdir(
            parents=True,
            exist_ok=True
        )

        with open(
            self.report_path,
            "w",
            encoding="utf-8"
        ) as file:

            json.dump(
                report,
                file,
                indent=4
            )

        return report


if __name__ == "__main__":

    analyzer = BatchAnalysis()

    results = analyzer.generate_report()

    print("\n========== RESEARCH ANALYSIS REPORT ==========")

    print(json.dumps(results, indent=4))

    print("\nReport saved successfully!")

    print(analyzer.report_path)