from urllib.parse import urlparse

from fastapi import APIRouter, HTTPException, Query, Request
from pydantic import BaseModel, Field

from backend.security.browser_identity import issue_browser_token, verify_browser_token

from experiments.result_storage import ResultStorage
from experiments.comparison_engine import ComparisonEngine


router = APIRouter()

storage = ResultStorage()


class SaveExperimentRequest(BaseModel):
    experiment_result: dict = Field(...)


@router.post("/experiments/save")
def save_experiment(request: SaveExperimentRequest):

    try:
        result = storage.save_result(
            request.experiment_result
        )

        return result

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


@router.get("/session/browser-token")
def get_browser_token(request: Request):
    existing = request.headers.get("X-Browser-Token") or request.cookies.get("sul_browser_token")
    bid = verify_browser_token(existing)
    if bid and existing:
        return {"browser_token": existing}
    _, token = issue_browser_token()
    return {"browser_token": token}


@router.get("/experiments/results")
def get_experiment_results(request: Request):

    try:
        token = request.headers.get("X-Browser-Token") or request.cookies.get("sul_browser_token")
        browser_id = verify_browser_token(token)
        results = storage.get_all_results(browser_id=browser_id)

        return {
            "total_results": len(results),
            "results": results
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


def _extract_record_domain(experiment: dict) -> str:
    if experiment.get("domain"):
        return str(experiment["domain"]).lower()
    url = (
        experiment.get("url")
        or experiment.get("batch_metadata", {}).get("url")
        or ""
    )
    if url:
        return urlparse(url).netloc.lower() or "localhost"
    return "127.0.0.1:5500"


def _is_blocked_record(experiment: dict) -> bool:
    if experiment.get("status") == "blocked":
        return True
    if experiment.get("access_status", {}).get("blocked"):
        return True
    if experiment.get("evaluation", {}).get("is_blocked"):
        return True
    return False


def _is_completed_record(experiment: dict) -> bool:
    evaluation = experiment.get("evaluation") or {}
    # The evaluator is authoritative when present; legacy top-level status
    # values may have been incorrectly marked "completed".
    outcome = evaluation.get("outcome_status")
    if outcome:
        return outcome == "completed"
    return experiment.get("status") == "completed"


@router.get("/experiments/compare-saved")
def compare_saved_experiments(
    request: Request = None,
    domain: str | None = Query(default=None),
    task: str | None = Query(default=None),
    include_mixed: bool = Query(default=False),
):

    try:
        if request is not None:
            token = request.headers.get("X-Browser-Token") or request.cookies.get("sul_browser_token")
            browser_id = verify_browser_token(token)
            saved_results = storage.get_all_results(browser_id=browser_id)
        else:
            saved_results = storage.get_all_results()

        eligible_records = []
        excluded_blocked = 0
        excluded_non_completed = 0

        for record in saved_results:
            experiment = record.get("experiment", {})
            experiment_id = experiment.get("experiment_id")
            if experiment_id not in ["E1", "E2", "E3"]:
                continue
            if "agent_results" not in experiment:
                continue
            if _is_blocked_record(experiment):
                excluded_blocked += 1
                continue
            if not _is_completed_record(experiment):
                excluded_non_completed += 1
                continue
            eligible_records.append(record)

        target_domain = domain.lower() if domain else None
        if not include_mixed and not target_domain and eligible_records:
            latest_record = max(
                eligible_records,
                key=lambda r: r.get("saved_at", "")
            )
            target_domain = _extract_record_domain(
                latest_record.get("experiment", {})
            )

        latest_experiments = {}
        excluded_other_domains = 0

        # Find the latest completed run of E1, E2 and E3 within the target scope
        for record in eligible_records:

            experiment = record.get("experiment", {})
            experiment_id = experiment.get("experiment_id")
            rec_domain = _extract_record_domain(experiment)

            if not include_mixed and target_domain and rec_domain != target_domain:
                excluded_other_domains += 1
                continue

            if task:
                rec_task = (
                    experiment.get("task")
                    or experiment.get("agent_results", {}).get("task")
                    or ""
                )
                if rec_task.strip().lower() != task.strip().lower():
                    continue

            saved_at = record.get("saved_at", "")

            previous = latest_experiments.get(experiment_id)

            if (
                previous is None
                or saved_at > previous.get("saved_at", "")
            ):

                latest_experiments[experiment_id] = {
                    "saved_at": saved_at,
                    "experiment": experiment
                }

        # Maintain E1, E2, E3 order
        selected_experiments = []

        for experiment_id in ["E1", "E2", "E3"]:

            if experiment_id in latest_experiments:

                selected_experiments.append(
                    latest_experiments[experiment_id]
                )

        if len(selected_experiments) < 2:

            raise HTTPException(
                status_code=400,
                detail="At least two non-blocked completed experiments in the selected scope are required."
            )

        experiment_results = [
            item["experiment"]
            for item in selected_experiments
        ]

        engine = ComparisonEngine()

        comparison = engine.compare_experiments(
            experiment_results
        )

        return {
            "message": "Latest experiment comparison completed",

            "experiments_compared": len(experiment_results),

            "comparison_scope": {
                "domain": target_domain if not include_mixed else "mixed",
                "include_mixed": include_mixed,
                "excluded_blocked": excluded_blocked,
                "excluded_non_completed": excluded_non_completed,
                "excluded_other_domains": excluded_other_domains,
            },

            "selected_runs": [
                {
                    "experiment_id": item["experiment"].get(
                        "experiment_id"
                    ),
                    "experiment_name": item["experiment"].get(
                        "experiment_name"
                    ),
                    "domain": _extract_record_domain(item["experiment"]),
                    "saved_at": item["saved_at"]
                }
                for item in selected_experiments
            ],

            "comparison": comparison
        }

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )