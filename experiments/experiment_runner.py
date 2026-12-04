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

            browser.open_website(url)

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

            evaluator = Evaluator()

            evaluation = evaluator.evaluate_session(
                session_report=result["session_report"]
            )

            access_status = result.get("session_report", {}).get(
                "access_status",
                {"blocked": False, "gate_type": "none", "reason": None},
            )
            domain = urlparse(url).netloc.lower() or "localhost"

            return {
                "experiment_id": experiment_id,
                "experiment_name": config["name"],
                "url": url,
                "domain": domain,
                "task": task,
                "persona_id": active_persona.get("id") if active_persona else None,
                "max_steps": max_steps,
                "persona_enabled": config["persona_enabled"],
                "constraints_enabled": config["constraints_enabled"],
                "status": "blocked" if access_status.get("blocked") else "completed",
                "access_status": access_status,
                "agent_results": result,
                "evaluation": evaluation
            }

        finally:
            browser.close_browser()