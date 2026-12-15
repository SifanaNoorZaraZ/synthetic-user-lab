from difflib import SequenceMatcher


class EvaluationMetrics:

    @staticmethod
    def calculate_success_rate(action_history):

        total = len(action_history)

        if total == 0:
            return 0.0

        successful = sum(
            1 for action in action_history
            if action.get("status") == "success"
        )

        return round((successful / total) * 100, 2)

    @staticmethod
    def calculate_failure_rate(action_history):

        total = len(action_history)

        if total == 0:
            return 0.0

        failed = sum(
            1 for action in action_history
            if action.get("status") in ("failed", "blocked_safety")
        )

        return round((failed / total) * 100, 2)

    @staticmethod
    def calculate_action_sequence_similarity(
        actual_sequence,
        expected_sequence
    ):

        if not actual_sequence or not expected_sequence:
            return 0.0

        similarity = SequenceMatcher(
            None,
            actual_sequence,
            expected_sequence
        ).ratio()

        return round(similarity * 100, 2)

    @staticmethod
    def calculate_issue_metrics(
        detected_issues,
        actual_issues
    ):

        detected = set(detected_issues)
        actual = set(actual_issues)

        true_positives = len(detected.intersection(actual))

        false_positives = len(detected - actual)

        false_negatives = len(actual - detected)

        # Precision
        precision = (
            true_positives / (true_positives + false_positives)
            if true_positives + false_positives > 0
            else 0
        )

        # Recall
        recall = (
            true_positives / (true_positives + false_negatives)
            if true_positives + false_negatives > 0
            else 0
        )

        # F1 Score
        f1_score = (
            2 * precision * recall / (precision + recall)
            if precision + recall > 0
            else 0
        )

        return {
            "precision": round(precision * 100, 2),
            "recall": round(recall * 100, 2),
            "f1_score": round(f1_score * 100, 2),

            "true_positives": true_positives,
            "false_positives": false_positives,
            "false_negatives": false_negatives,

            "total_detected_issues": len(detected),
            "total_actual_issues": len(actual)
        }