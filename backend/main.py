from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.personas.persona_generator import generate_personas
from backend.constraints.human_constraints import HumanConstraints
from backend.browser.browser_controller import BrowserController
from backend.agents.user_agent import UserAgent
from backend.agents.llm_brain import LLMBrain
from backend.evaluation.evaluator import Evaluator

from backend.analyzer.issue_api import router as issue_router

from experiments.experiment_runner import ExperimentRunner
from experiments.comparison_engine import ComparisonEngine
from experiments.result_storage import ResultStorage
from experiments.storage_api import router as storage_router
from backend.security.admin_api import router as admin_router
from backend.security.public_api import router as public_router
from backend.security.url_validator import URLSecurityError, validate_public_url


import os

app = FastAPI(
    title="Synthetic User Lab",
    description="LLM Agents for Usability Testing",
    version="1.0.0"
)


# CORS CONFIGURATION
# In production, set the ALLOWED_ORIGINS environment variable to a
# comma-separated list of frontend origins, e.g.:
#   ALLOWED_ORIGINS=https://your-app.vercel.app,https://www.yourdomain.com
_default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

_env_origins = os.environ.get("ALLOWED_ORIGINS", "")
_extra_origins = [o.strip() for o in _env_origins.split(",") if o.strip()]
_allowed_origins = list(dict.fromkeys(_default_origins + _extra_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(storage_router)
app.include_router(issue_router)
app.include_router(admin_router)
app.include_router(public_router)


# REQUEST MODELS

class AgentRequest(BaseModel):
    url: str
    persona_id: str = "P1"
    actions: list[dict] = Field(default_factory=list)


class AutonomousAgentRequest(BaseModel):
    url: str
    task: str = Field(min_length=5)
    persona_id: str = "P1"
    max_steps: int = Field(default=5, ge=1, le=10)


class BrainRequest(BaseModel):
    persona_id: str = "P1"
    observation: dict
    action_history: list[dict] = Field(default_factory=list)


class EvaluationRequest(BaseModel):
    session_report: dict
    expected_sequence: list[str] | None = None
    detected_issues: list[str] | None = None
    actual_issues: list[str] | None = None


class ExperimentRequest(BaseModel):
    experiment_id: str
    url: str
    task: str = Field(min_length=5)
    persona_id: str = "P1"
    max_steps: int = Field(default=5, ge=1, le=10)


class ComparisonRequest(BaseModel):
    experiment_results: list[dict] = Field(min_length=2)


# HELPER FUNCTIONS

def find_persona(persona_id):

    persona = next(
        (p for p in generate_personas() if p["id"] == persona_id),
        None
    )

    if persona is None:
        raise HTTPException(
            status_code=404,
            detail="Persona not found"
        )

    return persona


def validate_url(url):

    try:
        clean_url, _ = validate_public_url(url)
        return clean_url
    except URLSecurityError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc)
        )


# HOME

@app.get("/")
def home():

    return {
        "project": "Synthetic User Lab",
        "status": "Running",
        "message": "AI Usability Testing Platform"
    }


@app.get("/health")
def health_check():

    return {"status": "healthy"}


# PERSONAS

@app.get("/personas")
def get_personas():

    personas = generate_personas()

    return {
        "total_personas": len(personas),
        "personas": personas
    }


# HUMAN CONSTRAINTS

@app.get("/constraints/demo")
def test_constraints():

    user = HumanConstraints(
        patience_budget=3,
        memory_limit=2,
        vision_limit=3
    )

    user.record_action()
    user.record_action()
    user.record_action()

    patience_result = user.record_action()

    user.remember("Homepage")
    user.remember("Login button")
    user.remember("Dashboard")

    screen_elements = [
        "Logo", "Home", "Login", "Search", "Profile"
    ]

    return {
        "patience": {
            "fourth_action_allowed": patience_result
        },
        "memory": {
            "remembered_information": user.recall()
        },
        "vision": {
            "visible_elements": user.limit_vision(screen_elements)
        },
        "overall_status": user.get_status()
    }


# BROWSER INSPECTION

@app.get("/browser/inspect")
def inspect_website(url: str):

    validate_url(url)

    browser = BrowserController()

    try:
        return browser.open_website(url)

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    finally:
        browser.close_browser()


# MANUAL AGENT

@app.post("/agent/run")
def run_agent(request: AgentRequest):

    validate_url(request.url)
    persona = find_persona(request.persona_id)

    browser = BrowserController()

    try:

        browser.open_website(request.url)

        constraints = HumanConstraints(
            patience_budget=10,
            memory_limit=5,
            vision_limit=5
        )

        agent = UserAgent(persona, constraints, browser)

        initial_observation = agent.observe_website()
        action_results = []

        for action in request.actions:

            result = agent.execute_action(action)
            action_results.append(result)

            if result["status"] == "stopped":
                break

        return {
            "message": "Agent testing session completed",
            "initial_observation": initial_observation,
            "action_results": action_results,
            "session_report": agent.get_session_report()
        }

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    finally:
        browser.close_browser()


# GEMINI BRAIN

@app.post("/brain/decide")
def brain_decide(request: BrainRequest):

    persona = find_persona(request.persona_id)

    try:

        brain = LLMBrain()

        decision = brain.decide_next_action(
            persona=persona,
            observation=request.observation,
            action_history=request.action_history
        )

        return {
            "persona": persona["name"],
            "ai_decision": decision
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# AUTONOMOUS AGENT

@app.post("/agent/autonomous")
def autonomous_agent(request: AutonomousAgentRequest, http_request: Request):

    validate_url(request.url)
    persona = find_persona(request.persona_id)

    browser = BrowserController()

    try:

        browser.open_website(request.url)

        constraints = HumanConstraints(
            patience_budget=request.max_steps,
            memory_limit=5,
            vision_limit=5
        )

        agent = UserAgent(persona, constraints, browser)
        brain = LLMBrain()

        result = agent.run_autonomously(
            brain=brain,
            task=request.task,
            max_steps=request.max_steps
        )

        evaluator = Evaluator()
        evaluation = evaluator.evaluate_session(
            session_report=result.get("session_report", {})
        )

        from backend.security.browser_identity import issue_browser_token, verify_browser_token
        token = http_request.headers.get("X-Browser-Token") or http_request.cookies.get("sul_browser_token")
        browser_id = verify_browser_token(token)
        if not browser_id:
            browser_id, _ = issue_browser_token()

        record_payload = {
            "experiment_id": "AUTONOMOUS",
            "experiment_name": "Website Testing Workspace",
            "browser_id": browser_id,
            "url": request.url,
            "task": request.task,
            "persona_id": request.persona_id,
            "max_steps": request.max_steps,
            "status": evaluation.get("outcome_status", "unverified"),
            "access_status": evaluation.get("access_status"),
            "agent_results": result,
            "evaluation": evaluation,
        }
        storage = ResultStorage()
        save_status = storage.save_result(record_payload)

        return {
            "message": "Autonomous testing completed",
            "website": request.url,
            "task": request.task,
            "persona": persona["name"],
            "results": result,
            "evaluation": evaluation,
            "saved": bool(save_status.get("saved", False)),
            "run_id": save_status.get("run_id"),
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        browser.close_browser()


# EVALUATION ENGINE

@app.post("/evaluation/run")
def run_evaluation(request: EvaluationRequest):

    try:

        evaluator = Evaluator()

        evaluation_result = evaluator.evaluate_session(
            session_report=request.session_report,
            expected_sequence=request.expected_sequence,
            detected_issues=request.detected_issues,
            actual_issues=request.actual_issues
        )

        return {
            "message": "Evaluation completed successfully",
            "evaluation": evaluation_result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# EXPERIMENT CONFIGURATIONS

@app.get("/experiments")
def get_experiments():

    runner = ExperimentRunner()

    return {
        "available_experiments": runner.get_experiments()
    }


# RUN EXPERIMENT + AUTOMATIC STORAGE

@app.post("/experiments/run")
def run_experiment(request: ExperimentRequest, http_request: Request):

    validate_url(request.url)

    from backend.security.browser_identity import issue_browser_token, verify_browser_token
    token = http_request.headers.get("X-Browser-Token") or http_request.cookies.get("sul_browser_token")
    if token:
        browser_id = verify_browser_token(token)
        if not browser_id:
            raise HTTPException(status_code=401, detail="Invalid or tampered browser token.")
    else:
        browser_id, _ = issue_browser_token()

    runner = ExperimentRunner()

    config = runner.get_experiment(request.experiment_id)

    if config is None:
        raise HTTPException(
            status_code=400,
            detail="Invalid experiment ID. Use E1, E2 or E3."
        )

    persona = None

    if config["persona_enabled"]:
        persona = find_persona(request.persona_id)

    try:

        result = runner.run_experiment(
            experiment_id=request.experiment_id,
            url=request.url,
            task=request.task,
            persona=persona,
            max_steps=request.max_steps
        )

        result["browser_id"] = browser_id

        storage = ResultStorage()

        save_status = storage.save_result(result)
        if not save_status.get("saved"):
            raise RuntimeError("Experiment persistence failed.")

        return {
            "message": "Experiment completed and saved successfully",
            "experiment": result,
            "storage": save_status,
            "saved": True,
            "run_id": save_status.get("run_id"),
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# EXPERIMENT COMPARISON ENGINE

@app.post("/experiments/compare")
def compare_experiments(request: ComparisonRequest):

    try:

        engine = ComparisonEngine()

        experiment_results = []

        for item in request.experiment_results:

            if "experiment" in item:
                experiment_results.append(item["experiment"])

            else:
                experiment_results.append(item)

        comparison_result = engine.compare_experiments(
            experiment_results
        )

        return {
            "message": "Experiment comparison completed successfully",
            "comparison": comparison_result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )