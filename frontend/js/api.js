const LabAPI = (() => {
    const DEFAULT_BASE = "http://127.0.0.1:8000";
    const STORAGE_KEY = "sul.apiBase";

    function base() {
        const saved = localStorage.getItem(STORAGE_KEY);
        return (saved || DEFAULT_BASE).replace(/\/$/, "");
    }

    function setBase(url) {
        localStorage.setItem(STORAGE_KEY, url.replace(/\/$/, ""));
    }

    async function request(path, options = {}) {
        const headers = { Accept: "application/json" };

        if (options.body) {
            headers["Content-Type"] = "application/json";
        }

        let response;

        try {
            response = await fetch(base() + path, {
                ...options,
                headers: { ...headers, ...(options.headers || {}) }
            });
        } catch (error) {
            const failure = new Error(
                "Could not reach the API at " + base() +
                ". Start the FastAPI backend, then open this dashboard at " +
                "http://127.0.0.1:5173/dashboard.html."
            );
            failure.cause = error;
            throw failure;
        }

        const text = await response.text();
        let data = null;

        if (text) {
            try {
                data = JSON.parse(text);
            } catch (error) {
                data = { detail: text };
            }
        }

        if (!response.ok) {
            const detail = data && (data.detail || data.message);
            let message = "HTTP " + response.status;

            if (typeof detail === "string") {
                message = detail;
            } else if (Array.isArray(detail)) {
                message = detail
                    .map(item => item.msg || JSON.stringify(item))
                    .join("; ");
            }

            const error = new Error(message);
            error.status = response.status;
            error.data = data;
            throw error;
        }

        return data;
    }

    return {
        DEFAULT_BASE,
        base,
        setBase,
        health: () => request("/health"),
        results: () => request("/experiments/results"),
        compareSaved: () => request("/experiments/compare-saved"),
        personas: () => request("/personas"),
        experiments: () => request("/experiments"),
        runExperiment: body => request("/experiments/run", {
            method: "POST",
            body: JSON.stringify(body)
        }),
        analyzeWebsite: url => request("/analyzer/analyze-website", {
            method: "POST",
            body: JSON.stringify({ url })
        }),
        runAgent: body => request("/agent/autonomous", {
            method: "POST",
            body: JSON.stringify(body)
        })
    };
})();
