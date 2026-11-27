import time
from datetime import datetime

from experiments.experiment_runner import ExperimentRunner
from experiments.result_storage import ResultStorage
from backend.personas.persona_generator import generate_personas


class BatchExperimentRunner:

    def __init__(self):

        self.runner = ExperimentRunner()
        self.storage = ResultStorage()
        self.personas = generate_personas()

    def run_batch(
        self,
        url,
        task,
        repetitions=4,
        max_steps=6
    ):

        experiment_ids = ["E1", "E2", "E3"]

        batch_results = []

        total_runs = len(experiment_ids) * repetitions
        current_run = 0

        print("\n========== BATCH EXPERIMENT STARTED ==========")
        print(f"Total runs: {total_runs}")

        for experiment_id in experiment_ids:

            config = self.runner.get_experiment(experiment_id)

            for repetition in range(1, repetitions + 1):

                current_run += 1

                print(
                    f"\nRun {current_run}/{total_runs}"
                    f" | {experiment_id}"
                    f" | Repetition {repetition}"
                )

                persona = None

                if config["persona_enabled"]:

                    persona = self.personas[
                        (repetition - 1) % len(self.personas)
                    ]

                try:

                    result = self.runner.run_experiment(
                        experiment_id=experiment_id,
                        url=url,
                        task=task,
                        persona=persona,
                        max_steps=max_steps
                    )

                    result["batch_metadata"] = {
                        "repetition": repetition,
                        "persona_id": (
                            persona["id"] if persona else None
                        ),
                        "batch_timestamp": datetime.now().isoformat()
                    }

                    save_result = self.storage.save_result(result)

                    batch_results.append(result)

                    print("Status: SUCCESS")
                    print(
                        "Successful actions:",
                        result["evaluation"].get(
                            "successful_actions", 0
                        )
                    )
                    print(
                        "Saved records:",
                        save_result["total_saved_results"]
                    )

                except Exception as error:

                    print("Status: FAILED")
                    print("Error:", str(error))

                time.sleep(2)

        print("\n========== BATCH EXPERIMENT COMPLETED ==========")

        return {
            "total_runs_planned": total_runs,
            "successful_runs": len(batch_results),
            "failed_runs": total_runs - len(batch_results),
            "results": batch_results
        }


if __name__ == "__main__":

    batch_runner = BatchExperimentRunner()

    output = batch_runner.run_batch(
        url="http://127.0.0.1:5500",
        task=(
            "Find the event registration section and register "
            "for the AI Innovation Summit using dummy test details."
        ),
        repetitions=4,
        max_steps=6
    )

    print("\nFINAL SUMMARY")
    print("Planned:", output["total_runs_planned"])
    print("Successful:", output["successful_runs"])
    print("Failed:", output["failed_runs"])