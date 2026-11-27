import json
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.analyzer.issue_detector import IssueDetector
from backend.browser.browser_controller import BrowserController
from backend.evaluation.metrics import EvaluationMetrics


router = APIRouter()

detector = IssueDetector()


class IssueDetectionRequest(BaseModel):
    observation: dict = Field(...)


class WebsiteIssueRequest(BaseModel):
    url: str = Field(...)


@router.post("/analyzer/detect-issues")
def detect_website_issues(request: IssueDetectionRequest):

    try:
        result = detector.detect_issues(request.observation)

        return {
            "message": "Usability issue detection completed",
            "result": result
        }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


@router.post("/analyzer/analyze-website")
def analyze_website(request: WebsiteIssueRequest):

    browser = BrowserController()

    try:

        # Step 1: Inspect website
        observation = browser.open_website(request.url)

        # Step 2: Format inspection data
        formatted_observation = {
            "visible_buttons": observation.get("buttons", []),
            "visible_links": observation.get("links", []),
            "visible_inputs": observation.get("inputs", []),
            "visible_selects": observation.get("selects", []),
            "visible_images": observation.get("images", []),
            "visible_headings": observation.get("headings", []),
            "visible_forms": observation.get("forms", [])
        }

        # Step 3: Detect usability issues
        result = detector.detect_issues(formatted_observation)

        # Step 4: Load ground truth
        project_root = Path(__file__).resolve().parents[2]

        ground_truth_path = (
            project_root / "data" / "ground_truth.json"
        )

        with open(ground_truth_path, "r", encoding="utf-8") as file:
            ground_truth = json.load(file)

        actual_issues = ground_truth["actual_issues"]

        detected_issues = [
            issue["id"] for issue in result["issues"]
        ]

        # Step 5: Calculate evaluation metrics
        evaluation = EvaluationMetrics.calculate_issue_metrics(
            detected_issues=detected_issues,
            actual_issues=actual_issues
        )

        # Step 6: Return complete report
        return {
            "message": "Automatic website analysis completed",

            "website": {
                "url": observation.get("url"),
                "title": observation.get("title")
            },

            "inspection": formatted_observation,

            "analysis": result,

            "ground_truth": {
                "total_actual_issues": len(actual_issues),
                "actual_issue_ids": actual_issues
            },

            "evaluation": evaluation
        }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        browser.close_browser()