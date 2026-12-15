from backend.evaluation.metrics import EvaluationMetrics


class Evaluator:

    def evaluate_session(
        self,
        session_report,
        expected_sequence=None,
        detected_issues=None,
        actual_issues=None
    ):

        if not isinstance(session_report, dict):
            session_report = {}

        action_history = session_report.get("action_history", [])

        if not isinstance(action_history, list):
            action_history = []

        action_history = [
            item for item in action_history
            if isinstance(item, dict)
        ]

        access_status = session_report.get("access_status") or {
            "blocked": False,
            "gate_type": "none",
            "reason": None,
        }

        if not isinstance(access_status, dict):
            access_status = {
                "blocked": False,
                "gate_type": "none",
                "reason": None,
            }

        is_blocked = bool(access_status.get("blocked", False))

        navigation_error = session_report.get("navigation_error")

        observations = session_report.get("observations") or []

        if not isinstance(observations, list):
            observations = []

        observations = [
            item for item in observations
            if isinstance(item, dict)
        ]

        last_obs = observations[-1] if observations else {}

        # Check all observations for an access gate.
        for observation in observations:
            gate = observation.get("access_gate")

            if isinstance(gate, dict) and gate.get("blocked"):
                is_blocked = True
                access_status = gate
                break

        has_dom_evidence = bool(
            last_obs.get("url")
            and not str(
                last_obs.get("url", "")
            ).startswith("chrome-error://")
            and (
                last_obs.get("title")
                or last_obs.get("headings")
                or last_obs.get("paragraphs")
                or last_obs.get("visible_text")
            )
        )

        evidence = (
            {
                "url": last_obs.get("url"),
                "title": last_obs.get("title"),
                "headings": (
                    last_obs.get("headings") or []
                )[:5],
                "paragraphs": (
                    last_obs.get("paragraphs") or []
                )[:5],
            }
            if has_dom_evidence
            else None
        )

        stopped_reason = str(
            session_report.get("stopped_reason") or ""
        ).lower()

        stop_reason_detail = str(
            session_report.get("stop_reason_detail") or ""
        ).lower()

        visible_text_lower = str(
            last_obs.get("visible_text") or ""
        ).lower()

        block_phrases = (
            "429",
            "too many requests",
            "we suspect this request is automated",
            "automated request",
            "automated access",
            "rate limit",
            "access denied",
            "access blocked",
            "access gate",
            "captcha",
            "robot check",
            "verify you are human",
            "security challenge",
            "bot protection",
            "interstitial",
        )

        if not is_blocked and (
            any(
                phrase in stop_reason_detail
                for phrase in block_phrases
            )
            or any(
                phrase in visible_text_lower
                for phrase in block_phrases
            )
        ):
            is_blocked = True

            access_status = {
                "blocked": True,
                "gate_type": "access_restriction",
                "reason": (
                    session_report.get("stop_reason_detail")
                    or "Website access restriction detected."
                ),
            }

        failure_phrases = (
            "wikimedia error",
            "cannot access",
            "could not access",
            "unable to access",
            "unable to complete",
            "could not complete",
            "error page",
            "404",
            "502",
            "503",
            "failed to load",
        )

        agent_reported_failure = any(
            phrase in stop_reason_detail
            for phrase in failure_phrases
        )

        def action_payload(record):
            payload = record.get("action", {})
            return payload if isinstance(payload, dict) else {}

        actual_sequence = [
            action_payload(action).get("type", "")
            for action in action_history
            if action.get("status") == "success"
        ]

        successful_count = sum(
            1 for action in action_history
            if action.get("status") == "success"
        )

        non_stop_success_count = sum(
            1 for action in action_history
            if action.get("status") == "success"
            and action_payload(action).get("type") != "stop"
        )

        failed_count = sum(
            1 for action in action_history
            if action.get("status") in (
                "failed",
                "blocked_safety"
            )
        )

        fill_indices = [
            idx for idx, action in enumerate(action_history)
            if action.get("status") == "success"
            and action_payload(action).get("type") == "fill"
        ]
        form_filled_without_submit = False
        if fill_indices:
            first_fill_idx = fill_indices[0]
            has_submit_after_fill = any(
                action.get("status") == "success"
                and (
                    (
                        action_payload(action).get("type") == "click"
                        and any(
                            kw in str(action_payload(action).get("target", "")).lower()
                            for kw in (
                                "submit",
                                "register",
                                "confirm",
                                "send",
                                "save",
                                "continue",
                                "next",
                                "search",
                                "apply",
                                "login",
                                "sign",
                            )
                        )
                    )
                    or (
                        action_payload(action).get("type") == "press_key"
                        and str(action_payload(action).get("value", "")).lower() == "enter"
                    )
                )
                for action in action_history[first_fill_idx + 1:]
            )
            if not has_submit_after_fill:
                form_filled_without_submit = True

        # A safe stop is not successful completion of the user's task.
        if is_blocked:
            outcome_status = "blocked"
            success_rate = 0.0
            failure_rate = 0.0

        elif (
            navigation_error
            or agent_reported_failure
            or stopped_reason == "agent_error"
        ):
            outcome_status = "failed"

            success_rate = EvaluationMetrics.calculate_success_rate(
                action_history
            )

            failure_rate = EvaluationMetrics.calculate_failure_rate(
                action_history
            )

        elif stopped_reason in (
            "patience_exhausted",
            "repeated_action_no_progress",
            "safety_guardrail",
            "timeout",
        ) or form_filled_without_submit or any(
            phrase in stop_reason_detail
            for phrase in (
                "cannot find",
                "could not find",
                "unable to find",
                "cannot be completed",
                "cannot complete",
                "does not contain",
                "not available on this",
                "did not complete",
            )
        ):
            outcome_status = "incomplete"

            success_rate = EvaluationMetrics.calculate_success_rate(
                action_history
            )

            failure_rate = EvaluationMetrics.calculate_failure_rate(
                action_history
            )

        elif failed_count > 0:
            outcome_status = "failed"

            success_rate = EvaluationMetrics.calculate_success_rate(
                action_history
            )

            failure_rate = EvaluationMetrics.calculate_failure_rate(
                action_history
            )

        elif non_stop_success_count == 0 and not has_dom_evidence:
            outcome_status = "unverified"

            success_rate = EvaluationMetrics.calculate_success_rate(
                action_history
            )

            failure_rate = EvaluationMetrics.calculate_failure_rate(
                action_history
            )

        else:
            outcome_status = "completed"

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
            "action_success_rate": success_rate,
            "task_completed": outcome_status == "completed",
            "failure_rate": failure_rate,
            "is_blocked": is_blocked,
            "outcome_status": outcome_status,
            "access_status": access_status,
            "navigation_error": navigation_error,
            "evidence": evidence,
        }

        if expected_sequence is not None:
            result["action_sequence_similarity"] = (
                EvaluationMetrics.calculate_action_sequence_similarity(
                    actual_sequence,
                    expected_sequence
                )
            )

        if (
            detected_issues is not None
            and actual_issues is not None
        ):
            result["issue_metrics"] = (
                EvaluationMetrics.calculate_issue_metrics(
                    detected_issues,
                    actual_issues
                )
            )

        return result