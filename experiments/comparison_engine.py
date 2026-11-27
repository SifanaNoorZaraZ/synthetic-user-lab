from difflib import SequenceMatcher
from collections import defaultdict


class ComparisonEngine:

    # EXTRACT METRICS FROM ONE EXPERIMENT

    def extract_metrics(self, experiment_result):

        agent_results = experiment_result.get(
            "agent_results", {}
        )

        session = agent_results.get(
            "session_report", {}
        )

        evaluation = experiment_result.get(
            "evaluation", {}
        )

        persona = agent_results.get("persona") or {}

        actions = session.get("action_history", [])

        action_sequence = [
            item.get("action", {}).get("type", "")
            for item in actions
            if item.get("action", {}).get("type")
        ]

        return {
            "experiment_id": experiment_result.get(
                "experiment_id"
            ),

            "experiment_name": experiment_result.get(
                "experiment_name"
            ),

            "persona_id": persona.get("id", "None"),

            "persona_name": persona.get("name", "Baseline"),

            "persona_enabled": experiment_result.get(
                "persona_enabled", False
            ),

            "constraints_enabled": experiment_result.get(
                "constraints_enabled", False
            ),

            "total_actions": evaluation.get(
                "total_actions", 0
            ),

            "successful_actions": evaluation.get(
                "successful_actions", 0
            ),

            "failed_actions": evaluation.get(
                "failed_actions", 0
            ),

            "success_rate": evaluation.get(
                "success_rate", 0
            ),

            "failure_rate": evaluation.get(
                "failure_rate", 0
            ),

            "action_sequence": action_sequence
        }

    # ACTION SEQUENCE SIMILARITY

    def calculate_similarity(
        self,
        sequence_one,
        sequence_two
    ):

        if not sequence_one or not sequence_two:
            return 0.0

        similarity = SequenceMatcher(
            None,
            sequence_one,
            sequence_two
        ).ratio()

        return round(similarity * 100, 2)

    # EXPERIMENT-WISE SUMMARY

    def generate_experiment_summary(self, comparison):

        grouped = defaultdict(list)

        for item in comparison:
            grouped[item["experiment_id"]].append(item)

        summary = {}

        for experiment_id, runs in grouped.items():

            total_runs = len(runs)

            average_success = sum(
                item["success_rate"] for item in runs
            ) / total_runs

            average_actions = sum(
                item["total_actions"] for item in runs
            ) / total_runs

            total_successful = sum(
                item["successful_actions"] for item in runs
            )

            total_failed = sum(
                item["failed_actions"] for item in runs
            )

            summary[experiment_id] = {

                "experiment_name": runs[0]["experiment_name"],

                "total_runs": total_runs,

                "average_actions": round(
                    average_actions, 2
                ),

                "total_successful_actions": total_successful,

                "total_failed_actions": total_failed,

                "average_success_rate": round(
                    average_success, 2
                )
            }

        return summary

    # PERSONA-WISE SUMMARY

    def generate_persona_summary(self, comparison):

        grouped = defaultdict(list)

        for item in comparison:

            if item["persona_enabled"]:
                grouped[item["persona_id"]].append(item)

        summary = {}

        for persona_id, runs in grouped.items():

            total_runs = len(runs)

            average_success = sum(
                item["success_rate"] for item in runs
            ) / total_runs

            summary[persona_id] = {

                "persona_name": runs[0]["persona_name"],

                "total_runs": total_runs,

                "average_success_rate": round(
                    average_success, 2
                ),

                "total_successful_actions": sum(
                    item["successful_actions"] for item in runs
                ),

                "total_failed_actions": sum(
                    item["failed_actions"] for item in runs
                )
            }

        return summary

    # CONSTRAINT IMPACT ANALYSIS

    def generate_constraint_analysis(self, comparison):

        enabled = [
            item for item in comparison
            if item["constraints_enabled"]
        ]

        disabled = [
            item for item in comparison
            if not item["constraints_enabled"]
            and item["persona_enabled"]
        ]

        if not enabled or not disabled:
            return {
                "status": "Insufficient data for comparison"
            }

        enabled_average = sum(
            item["success_rate"] for item in enabled
        ) / len(enabled)

        disabled_average = sum(
            item["success_rate"] for item in disabled
        ) / len(disabled)

        return {

            "persona_only_success_rate": round(
                disabled_average, 2
            ),

            "persona_with_constraints_success_rate": round(
                enabled_average, 2
            ),

            "success_rate_difference": round(
                enabled_average - disabled_average, 2
            ),

            "interpretation": (
                "Constraints improved the measured success rate."
                if enabled_average > disabled_average
                else
                "Constraints reduced the measured success rate."
                if enabled_average < disabled_average
                else
                "No difference in measured success rate."
            )
        }

    # MAIN COMPARISON FUNCTION

    def compare_experiments(self, experiment_results):

        comparison = []

        for result in experiment_results:

            metrics = self.extract_metrics(result)

            comparison.append(metrics)

        similarities = {}

        for i in range(len(comparison)):

            for j in range(i + 1, len(comparison)):

                first = comparison[i]
                second = comparison[j]

                key = (
                    f"{first['experiment_id']}_vs_"
                    f"{second['experiment_id']}"
                )

                similarities[key] = (
                    self.calculate_similarity(
                        first["action_sequence"],
                        second["action_sequence"]
                    )
                )

        return {

            "total_experiments": len(comparison),

            "experiment_results": comparison,

            "experiment_summary": (
                self.generate_experiment_summary(comparison)
            ),

            "persona_summary": (
                self.generate_persona_summary(comparison)
            ),

            "constraint_analysis": (
                self.generate_constraint_analysis(comparison)
            ),

            "action_sequence_similarity": similarities
        }