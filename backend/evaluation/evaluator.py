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
        access_status = session_report.get("access_status") or {
            "blocked": False,
            "gate_type": "none",
            "reason": None,
        }
        is_blocked = bool(access_status.get("blocked", False))

        actual_sequence = [
            action.get("action", {}).get("type", "")
            for action in action_history
            if action.get("status") == "success"
        ]

        successful_count = sum(
            1 for action in action_history
            if action.get("status") == "success"
        )
        failed_count = sum(
            1 for action in action_history
            if action.get("status") == "failed"
        )

        if is_blocked:
            outcome_status = "blocked"
            success_rate = 0.0
            failure_rate = 0.0
        else:
            outcome_status = (
                "completed"
                if failed_count == 0 and len(action_history) > 0
                else "failed"
            )
            success_rate = EvaluationMetrics.calculate_success_rate(
                action_history
            )
            failure_rate = EvaluationMetrics.calculate_failure_rate(
                action_history
            )

        result = {
            "total_actions": len(action_history),
            "successful_actions": successful_count,
            "failed_actions": failed_count,
            "success_rate": success_rate,
            "failure_rate": failure_rate,
            "is_blocked": is_blocked,
            "outcome_status": outcome_status,
            "access_status": access_status,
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