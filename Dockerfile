# Official Microsoft Playwright image with Python 3.11 and all Chromium dependencies pre-installed
FROM mcr.microsoft.com/playwright/python:v1.65.2-jammy

# Prevent Python from writing .pyc files and enable unbuffered output
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

WORKDIR /app

# Install project dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Safe conditional seeding: if experiment_results.json is not present (excluded by .dockerignore),
# seed it from the non-sensitive experiment_results.sample.json so baseline telemetry is available.
RUN if [ ! -f data/experiment_results.json ] && [ -f data/experiment_results.sample.json ]; then \
        cp data/experiment_results.sample.json data/experiment_results.json; \
    fi

# Render dynamically sets PORT (defaults to 8000 for local container testing)
ENV PORT=8000
EXPOSE 8000

# Start FastAPI server
CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port $PORT"]
