from urllib.parse import urlparse

from backend.browser.browser_controller import BrowserController
from backend.constraints.human_constraints import HumanConstraints
from backend.agents.user_agent import UserAgent
from backend.agents.llm_brain import LLMBrain
from backend.evaluation.evaluator import Evaluator


class ExperimentRunner:

    EXPERIMENTS = {
        "E1": {
            "name": "Baseline Agent",
            "persona_enabled": False,
            "constraints_enabled": False
        },
        "E2": {
            "name": "Persona Only",
            "persona_enabled": True,
            "constraints_enabled": False
        },
        "E3": {
            "name": "Persona + Human Constraints",
            "persona_enabled": True,
            "constraints_enabled": True
        }
    }

    def get_experiments(self):
        return self.EXPERIMENTS

    def get_experiment(self, experiment_id):
        return self.EXPERIMENTS.get(experiment_id)

    def run_experiment(
        self,
        experiment_id,
        url,
        task,
        persona=None,
        max_steps=5
    ):

        config = self.get_experiment(experiment_id)

        if config is None:
            raise ValueError("Invalid experiment ID")

        if config["persona_enabled"] and persona is None:
            raise ValueError(
                "A persona is required for this experiment."
            )

        active_persona = (
            persona if config["persona_enabled"] else None
        )

        constraints = HumanConstraints(
            patience_budget=max_steps,
            memory_limit=5,
            vision_limit=5,
            enabled=config["constraints_enabled"]
        )

        browser = BrowserController()

        try:
            # Preserve the initial browser observation.
            initial_observation = browser.open_website(url)

            agent = UserAgent(
                active_persona,
                constraints,
                browser
            )

            brain = LLMBrain()

            result = agent.run_autonomously(
                brain=brain,
                task=task,
                max_steps=max_steps
            )

            if not isinstance(result, dict):
                raise RuntimeError("Agent returned an invalid result.")

            session_report = result.get("session_report", {})

            if not isinstance(session_report, dict):
                session_report = {}

            result["session_report"] = session_report

            # Collect access-gate information from all observations.
            observations = session_report.get("observations", [])

            if not isinstance(observations, list):
                observations = []

            all_observations = [initial_observation] + observations

            detected_gate = None

            for observation in all_observations:
                if not isinstance(observation, dict):
                    continue

                gate = observation.get("access_gate")

                if isinstance(gate, dict) and gate.get("blocked"):
                    detected_gate = gate
                    break

            # Preserve access status already detected by the agent.
            existing_access_status = session_report.get("access_status")

            if (
                detected_gate
                and not (
                    isinstance(existing_access_status, dict)
                    and existing_access_status.get("blocked")
                )
            ):
                session_report["access_status"] = detected_gate

            if not isinstance(session_report.get("access_status"), dict):
                session_report["access_status"] = {
                    "blocked": False,
                    "gate_type": "none",
                    "reason": None
                }

            # Preserve navigation errors from browser initialization.
            if browser.navigation_error:
                session_report["navigation_error"] = (
                    browser.navigation_error
                )

            evaluator = Evaluator()

            evaluation = evaluator.evaluate_session(
                session_report=session_report
            )

            access_status = evaluation.get(
                "access_status",
                session_report["access_status"]
            )

            domain = urlparse(url).netloc.lower() or "localhost"

            return {
                "experiment_id": experiment_id,
                "experiment_name": config["name"],
                "url": url,
                "domain": domain,
                "task": task,
                "persona_id": (
                    active_persona.get("id")
                    if active_persona else None
                ),
                "max_steps": max_steps,
                "persona_enabled": config["persona_enabled"],
                "constraints_enabled": config["constraints_enabled"],
                "status": evaluation.get(
                    "outcome_status",
                    "unverified"
                ),
                "access_status": access_status,
                "agent_results": result,
                "evaluation": evaluation
            }

        finally:
            browser.close_browser()