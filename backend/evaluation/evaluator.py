from backend.evaluation.metrics import EvaluationMetrics


class Evaluator:

    def evaluate_session(
        self,
        session_report,
        expected_sequence=None,
        detected_issues=None,
        actual_issues=None
    ):

        action_history = session_report.get(
            "action_history", []
        )

        actual_sequence = [
            action.get("action", {}).get("type", "")
            for action in action_history
            if action.get("status") == "success"
        ]

        result = {
            "total_actions": len(action_history),

            "successful_actions": sum(
                1 for action in action_history
                if action.get("status") == "success"
            ),

            "failed_actions": sum(
                1 for action in action_history
                if action.get("status") == "failed"
            ),

            "success_rate": (
                EvaluationMetrics.calculate_success_rate(
                    action_history
                )
            ),

            "failure_rate": (
                EvaluationMetrics.calculate_failure_rate(
                    action_history
                )
            )
        }

        if expected_sequence is not None:
            result["action_sequence_similarity"] = (
                EvaluationMetrics.calculate_action_sequence_similarity(
                    actual_sequence,
                    expected_sequence
                )
            )

        if detected_issues is not None and actual_issues is not None:
            result["issue_metrics"] = (
                EvaluationMetrics.calculate_issue_metrics(
                    detected_issues,
                    actual_issues
                )
            )

        return result