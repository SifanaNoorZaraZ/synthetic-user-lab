from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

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


@router.get("/experiments/results")
def get_experiment_results():

    try:
        results = storage.get_all_results()

        return {
            "total_results": len(results),
            "results": results
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


@router.get("/experiments/compare-saved")
def compare_saved_experiments():

    try:

        saved_results = storage.get_all_results()

        latest_experiments = {}

        # Find the latest completed run of E1, E2 and E3
        for record in saved_results:

            experiment = record.get("experiment", {})

            experiment_id = experiment.get("experiment_id")

            if experiment_id not in ["E1", "E2", "E3"]:
                continue

            if "agent_results" not in experiment:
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
                detail="At least two completed experiments are required."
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

            "selected_runs": [
                {
                    "experiment_id": item["experiment"].get(
                        "experiment_id"
                    ),
                    "experiment_name": item["experiment"].get(
                        "experiment_name"
                    ),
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