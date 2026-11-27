const LabApp = (() => {
    const VIEWS = [
        { id: "overview", index: "01", title: "Overview", subtitle: "Latest four stored runs of each experiment, using the same selection as the existing research dashboard." },
        { id: "personas", index: "02", title: "Synthetic Users", subtitle: "The four laboratory personas, with action statistics from the current analysis selection." },
        { id: "experiments", index: "03", title: "Experiments", subtitle: "Run E1, E2, or E3. Completed runs are saved by the existing experiment endpoint." },
        { id: "testing", index: "04", title: "Website Testing", subtitle: "Send one synthetic user through a live site with the autonomous agent." },
        { id: "issues", index: "05", title: "Issue Detection", subtitle: "Inspect a website and score detected issues against the configured ground-truth set." },
        { id: "analytics", index: "06", title: "Analytics", subtitle: "Stored-run activity, plus the latest E1–E3 comparison returned by the API." },
        { id: "reports", index: "07", title: "Research Reports", subtitle: "Observations computed from the analysis selection and the saved-run comparison." },
        { id: "settings", index: "08", title: "Settings", subtitle: "Laboratory connection. The API origin allow-list expects this page on port 5173." }
    ];

    const PERSONA_FALLBACK = [
        { id: "P1", name: "First-Time User", age: 22, experience: "Beginner", behavior: "Explores the website carefully and may need guidance.", goal: "Understand how the website works and complete the given task." },
        { id: "P2", name: "Elderly User", age: 65, experience: "Low", behavior: "Needs clear instructions and prefers simple navigation.", goal: "Complete the task without confusion." },
        { id: "P3", name: "Impatient User", age: 28, experience: "Average", behavior: "Wants quick results and avoids unnecessary steps.", goal: "Complete the task as quickly as possible." },
        { id: "P4", name: "Non-Native English Speaker", age: 25, experience: "Average", behavior: "May struggle with complex English words and instructions.", goal: "Understand the website and complete the task." }
    ];

    const state = {
        analysis: null,
        personas: null,
        experiments: null,
        comparison: null,
        comparisonError: "",
        healthOk: false,
        resultsError: ""
    };

    function $(id) {
        return document.getElementById(id);
    }

    function clear(node) {
        if (node) node.replaceChildren();
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    function currentView() {
        const id = (location.hash || "#overview").slice(1);
        return VIEWS.some(view => view.id === id) ? id : "overview";
    }

    function getExperimentData(record) {
        return record.experiment || {};
    }

    function getEvaluation(record) {
        return record.experiment?.evaluation || {};
    }

    function getPersona(record) {
        return record.experiment?.agent_results?.persona || null;
    }

    function calculateAverage(values) {
        if (!values.length) return 0;
        return values.reduce((sum, value) => sum + value, 0) / values.length;
    }

    function groupBy(records, keyFunction) {
        const groups = {};

        records.forEach(record => {
            const key = keyFunction(record);
            if (!key) return;
            if (!groups[key]) groups[key] = [];
            groups[key].push(record);
        });

        return groups;
    }

    function getStatistics(records) {
        const evaluations = records.map(getEvaluation);

        const totalActions = evaluations.reduce(
            (sum, item) => sum + Number(item.total_actions || 0),
            0
        );

        const successful = evaluations.reduce(
            (sum, item) => sum + Number(item.successful_actions || 0),
            0
        );

        const failed = evaluations.reduce(
            (sum, item) => sum + Number(item.failed_actions || 0),
            0
        );

        const successRates = evaluations.map(
            item => Number(item.success_rate || 0)
        );

        return {
            runs: records.length,
            averageActions: records.length ? totalActions / records.length : 0,
            successful,
            failed,
            successRate: calculateAverage(successRates)
        };
    }

    function selectLatestRuns(allRecords) {
        const groups = groupBy(
            allRecords.filter(record => {
                const id = getExperimentData(record).experiment_id;
                return ["E1", "E2", "E3"].includes(id);
            }),
            record => getExperimentData(record).experiment_id
        );

        const selected = [];

        ["E1", "E2", "E3"].forEach(id => {
            const records = (groups[id] || []).slice().sort(
                (a, b) => new Date(b.saved_at) - new Date(a.saved_at)
            );
            selected.push(...records.slice(0, 4));
        });

        return selected;
    }

    function buildAnalysis(payload) {
        const allRecords = payload?.results || [];
        const selected = selectLatestRuns(allRecords);
        const experimentGroups = groupBy(
            selected,
            record => getExperimentData(record).experiment_id
        );
        const personaRecords = selected.filter(record => {
            const id = getExperimentData(record).experiment_id;
            return id === "E2" || id === "E3";
        });
        const personaGroups = groupBy(
            personaRecords,
            record => getPersona(record)?.id
        );

        return {
            allRecords,
            totalStored: payload?.total_results ?? allRecords.length,
            selected,
            experimentGroups,
            personaGroups,
            allStats: getStatistics(selected)
        };
    }

    function formatWhen(iso) {
        if (!iso) return "—";
        const date = new Date(iso);
        if (Number.isNaN(date.getTime())) return iso;
        return date.toLocaleString(undefined, {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function dayKey(iso) {
        if (!iso) return "Unknown";
        const date = new Date(iso);
        if (Number.isNaN(date.getTime())) return String(iso).slice(0, 10);
        return date.toISOString().slice(0, 10);
    }

    function percent(value) {
        return Number(value || 0).toFixed(1) + "%";
    }

    function fixed(value) {
        return Number(value || 0).toFixed(2);
    }

    function setStatus(node, message, kind) {
        if (!node) return;
        node.textContent = message || "";
        node.classList.remove("is-ok", "is-error", "is-busy");
        if (kind) node.classList.add(kind);
    }

    function watch(node, label) {
        const start = Date.now();
        setStatus(node, label, "is-busy");
        const timer = setInterval(() => {
            const seconds = Math.floor((Date.now() - start) / 1000);
            setStatus(node, label + " · " + seconds + "s", "is-busy");
        }, 1000);
        return () => clearInterval(timer);
    }

    function emptyRow(tbody, columns, message) {
        clear(tbody);
        const row = document.createElement("tr");
        const cell = el("td", "hint", message);
        cell.colSpan = columns;
        row.appendChild(cell);
        tbody.appendChild(row);
    }

    function badge(text, className) {
        return el("span", "badge " + className, text);
    }

    function statusBadge(status) {
        const value = String(status || "unknown");
        if (value === "success") return badge(value, "tag-ok");
        if (value === "failed" || value === "stopped") return badge(value, "tag-bad");
        return badge(value, "tag-idle");
    }

    function severityBadge(severity) {
        const value = String(severity || "Unknown");
        const key = value.toLowerCase();
        const className = key === "high" ? "sev-high" : key === "medium" ? "sev-med" : "sev-low";
        return badge(value, className);
    }

    function paintConnection() {
        const lamp = $("lamp");
        const side = $("sideStatus");
        lamp.classList.remove("is-ok", "is-bad");

        if (state.healthOk) {
            lamp.classList.add("is-ok");
            const stored = state.analysis ? state.analysis.totalStored : 0;
            side.textContent = "API live · " + stored + " stored runs";
        } else if (state.resultsError) {
            lamp.classList.add("is-bad");
            side.textContent = "API unreachable";
        } else {
            side.textContent = "Checking API";
        }
    }

    function showChartMessage(id, message) {
        const note = document.querySelector('[data-chart-note="' + id + '"]');
        const box = document.getElementById(id)?.parentElement;
        if (!note) return;
        note.hidden = !message;
        note.textContent = message || "";
        if (box) box.hidden = Boolean(message);
    }

    function renderOverview() {
        const analysis = state.analysis;
        const status = $("globalStatus");

        if (!analysis) {
            setStatus(status, state.resultsError || "Waiting for experiment results.", "is-error");
            ["totalRuns", "totalExperiments", "totalPersonas", "averageSuccess"].forEach(id => {
                $(id).textContent = "—";
            });
            emptyRow($("experimentTable"), 6, "No experiment statistics yet.");
            emptyRow($("personaTable"), 6, "No persona statistics yet.");
            emptyRow($("recentTable"), 6, "No stored runs yet.");
            ["experimentChart", "personaChart", "outcomeChart", "activityChart"].forEach(id => {
                showChartMessage(id, "Charts appear after the API returns stored runs.");
            });
            return;
        }

        const stats = analysis.allStats;
        $("totalRuns").textContent = String(analysis.selected.length);
        $("totalExperiments").textContent = String(Object.keys(analysis.experimentGroups).length);
        $("totalPersonas").textContent = String(Object.keys(analysis.personaGroups).length);
        $("averageSuccess").textContent = percent(stats.successRate);

        setStatus(
            status,
            "Connected · " + analysis.selected.length + " runs in the analysis selection · " +
            analysis.totalStored + " stored records.",
            "is-ok"
        );

        renderExperimentTable(analysis.experimentGroups);
        renderPersonaTable(analysis.personaGroups);
        renderRecent(analysis.allRecords);
        renderOverviewCharts(analysis);
    }

    function renderExperimentTable(groups) {
        const tbody = $("experimentTable");
        clear(tbody);
        let rows = 0;

        ["E1", "E2", "E3"].forEach(id => {
            const records = groups[id] || [];
            if (!records.length) return;
            const stats = getStatistics(records);
            const name = getExperimentData(records[0]).experiment_name || id;
            const row = document.createElement("tr");
            row.append(
                el("td", null, name),
                el("td", "num", String(stats.runs)),
                el("td", "num", fixed(stats.averageActions)),
                el("td", "num good", String(stats.successful)),
                el("td", "num bad", String(stats.failed)),
                el("td", "num", fixed(stats.successRate) + "%")
            );
            tbody.appendChild(row);
            rows += 1;
        });

        if (!rows) emptyRow(tbody, 6, "No E1, E2, or E3 runs in the selection.");
    }

    function renderPersonaTable(groups) {
        const tbody = $("personaTable");
        clear(tbody);
        const entries = Object.entries(groups);

        if (!entries.length) {
            emptyRow(tbody, 6, "Persona statistics use E2 and E3 runs. None are in the current selection.");
            return;
        }

        entries.forEach(([id, records]) => {
            const stats = getStatistics(records);
            const persona = getPersona(records[0]);
            const row = document.createElement("tr");
            row.append(
                el("td", null, (persona?.name || id) + " · " + id),
                el("td", "num", String(stats.runs)),
                el("td", "num", fixed(stats.averageActions)),
                el("td", "num good", String(stats.successful)),
                el("td", "num bad", String(stats.failed)),
                el("td", "num", fixed(stats.successRate) + "%")
            );
            tbody.appendChild(row);
        });
    }

    function renderRecent(records) {
        const tbody = $("recentTable");
        const recent = records.slice().sort(
            (a, b) => new Date(b.saved_at) - new Date(a.saved_at)
        ).slice(0, 8);

        clear(tbody);

        if (!recent.length) {
            emptyRow(tbody, 6, "No stored experiments.");
            return;
        }

        recent.forEach(record => {
            const experiment = getExperimentData(record);
            const evaluation = getEvaluation(record);
            const persona = getPersona(record);
            const task = experiment.agent_results?.task || experiment.test_status || "—";
            const row = document.createElement("tr");
            const taskCell = el("td", "clip", task);
            taskCell.title = task;
            const rate = evaluation.success_rate != null
                ? fixed(evaluation.success_rate) + "%"
                : (experiment.success_rate != null ? fixed(experiment.success_rate) + "%" : "—");

            row.append(
                el("td", "mono", formatWhen(record.saved_at)),
                el("td", null, experiment.experiment_name || experiment.experiment_id || "—"),
                el("td", null, persona?.name || (experiment.experiment_id === "E1" ? "Baseline" : "—")),
                taskCell,
                el("td", "num", String(evaluation.total_actions ?? experiment.total_actions ?? "—")),
                el("td", "num", rate)
            );
            tbody.appendChild(row);
        });
    }

    function renderOverviewCharts(analysis) {
        if (!LabCharts.ready()) {
            ["experimentChart", "personaChart", "outcomeChart", "activityChart"].forEach(id => {
                showChartMessage(id, "Chart.js did not load. The tables below still use the API data.");
            });
            return;
        }

        const labels = [];
        const values = [];

        ["E1", "E2", "E3"].forEach(id => {
            const records = analysis.experimentGroups[id] || [];
            if (!records.length) return;
            labels.push(getExperimentData(records[0]).experiment_name || id);
            values.push(Number(getStatistics(records).successRate.toFixed(2)));
        });

        if (labels.length) {
            showChartMessage("experimentChart", "");
            LabCharts.bar("experimentChart", labels, [{
                label: "Action success rate (%)",
                data: values,
                backgroundColor: [LabCharts.colors.violet, LabCharts.colors.cyan, LabCharts.colors.amber],
                borderRadius: 8
            }], 100);
        } else {
            showChartMessage("experimentChart", "No experiment groups to compare.");
        }

        const personaLabels = [];
        const personaValues = [];

        Object.entries(analysis.personaGroups).forEach(([id, records]) => {
            personaLabels.push(getPersona(records[0])?.name || id);
            personaValues.push(Number(getStatistics(records).successRate.toFixed(2)));
        });

        if (personaLabels.length) {
            showChartMessage("personaChart", "");
            LabCharts.horizontal("personaChart", personaLabels, [{
                label: "Action success rate (%)",
                data: personaValues,
                backgroundColor: LabCharts.colors.cyan,
                borderRadius: 8
            }], 100);
        } else {
            showChartMessage("personaChart", "Persona performance uses E2 and E3 runs.");
        }

        const outcome = analysis.allStats;
        if (outcome.successful + outcome.failed > 0) {
            showChartMessage("outcomeChart", "");
            LabCharts.doughnut(
                "outcomeChart",
                ["Successful actions", "Failed actions"],
                [outcome.successful, outcome.failed],
                [LabCharts.colors.cyan, LabCharts.colors.rose]
            );
        } else {
            showChartMessage("outcomeChart", "Selected runs have no recorded actions yet.");
        }

        renderActivityChart(analysis.allRecords);
    }

    function renderActivityChart(records) {
        const days = [];
        const counts = { E1: {}, E2: {}, E3: {} };

        records.forEach(record => {
            const id = getExperimentData(record).experiment_id;
            if (!counts[id]) return;
            const day = dayKey(record.saved_at);
            if (!days.includes(day)) days.push(day);
            counts[id][day] = (counts[id][day] || 0) + 1;
        });

        days.sort();

        if (!days.length) {
            showChartMessage("activityChart", "No dated E1–E3 records.");
            return;
        }

        showChartMessage("activityChart", "");
        LabCharts.bar("activityChart", days, [
            { label: "E1 Baseline", data: days.map(day => counts.E1[day] || 0), backgroundColor: LabCharts.colors.violet, borderRadius: 6 },
            { label: "E2 Persona", data: days.map(day => counts.E2[day] || 0), backgroundColor: LabCharts.colors.cyan, borderRadius: 6 },
            { label: "E3 Constraints", data: days.map(day => counts.E3[day] || 0), backgroundColor: LabCharts.colors.amber, borderRadius: 6 }
        ]);
    }

    function personaCatalog() {
        return state.personas?.length ? state.personas : PERSONA_FALLBACK;
    }

    function renderPersonas() {
        const grid = $("personaGrid");
        clear(grid);
        const groups = state.analysis?.personaGroups || {};
        const source = state.personas?.length ? "Loaded from GET /personas." : "Showing the laboratory persona catalog while the personas API is unavailable.";
        $("personaSource").textContent = source;

        personaCatalog().forEach(persona => {
            const stats = groups[persona.id] ? getStatistics(groups[persona.id]) : null;
            const card = el("article", "panel persona-card");
            const top = el("div", "persona-top");
            top.append(el("span", "pill", persona.id));
            top.append(el("span", "meta-chip", persona.experience || "—"));

            const copy = el("div");
            copy.append(el("p", "persona-copy", persona.behavior || ""));
            copy.append(el("p", "persona-copy", "Goal · " + (persona.goal || "—")));

            const line = el("div", "stat-line");
            [
                ["Runs", stats ? String(stats.runs) : "0"],
                ["Success", stats ? percent(stats.successRate) : "—"],
                ["Successful", stats ? String(stats.successful) : "0"],
                ["Failed", stats ? String(stats.failed) : "0"]
            ].forEach(([label, value]) => {
                const cell = el("div");
                cell.append(el("span", null, label), el("strong", null, value));
                line.appendChild(cell);
            });

            card.append(
                top,
                el("h3", null, persona.name || persona.id),
                el("p", "hint", "Age " + (persona.age ?? "—"))
            );
            card.append(copy, line);
            grid.appendChild(card);
        });
    }

    function fillPersonaSelect(select, selected) {
        const current = selected || select.value || "P1";
        clear(select);
        personaCatalog().forEach(persona => {
            const option = el("option", null, persona.id + " · " + persona.name);
            option.value = persona.id;
            select.appendChild(option);
        });
        select.value = personaCatalog().some(persona => persona.id === current) ? current : personaCatalog()[0].id;
    }

    function syncSelects() {
        fillPersonaSelect($("expPersona"));
        fillPersonaSelect($("testPersona"));
    }

    function selectedExperiment() {
        const chosen = document.querySelector('input[name="experiment_id"]:checked');
        return chosen ? chosen.value : "E1";
    }

    function readRunForm(prefix) {
        const url = $(prefix + "Url").value.trim();
        const task = $(prefix + "Task").value.trim();
        const personaId = $(prefix + "Persona").value;
        const steps = Number($(prefix + "Steps").value);

        if (!url.startsWith("http://") && !url.startsWith("https://")) {
            throw new Error("Enter a website URL that starts with http:// or https://.");
        }

        if (task.length < 5) {
            throw new Error("The task needs at least 5 characters.");
        }

        if (!Number.isInteger(steps) || steps < 1 || steps > 10) {
            throw new Error("Maximum steps must be a whole number from 1 to 10.");
        }

        return { url, task, persona_id: personaId, max_steps: steps };
    }

    function fillActionTable(tbody, history) {
        clear(tbody);

        if (!history.length) {
            emptyRow(tbody, 6, "No browser actions were recorded.");
            return;
        }

        history.forEach((item, index) => {
            const action = item.action || item;
            const row = document.createElement("tr");
            const reason = el("td", null, action.reason || "—");
            row.append(
                el("td", "mono", String(index + 1)),
                el("td", "mono", action.type || "—"),
                el("td", null, action.target || "—"),
                el("td", null, action.value || "—"),
                reason,
                el("td")
            );
            row.lastChild.appendChild(statusBadge(item.status || action.type || "recorded"));
            tbody.appendChild(row);
        });
    }

    function renderConstraintChips(target, status) {
        clear(target);
        if (!status) {
            target.hidden = true;
            return;
        }

        target.hidden = false;
        Object.entries(status).forEach(([key, value]) => {
            const label = key.replaceAll("_", " ");
            const shown = value == null ? "—" : String(value);
            target.appendChild(el("span", "meta-chip", label + " · " + shown));
        });
    }

    async function onRunExperiment() {
        const button = $("expRun");
        const status = $("expStatus");
        const result = $("expResult");
        let stop = null;

        try {
            const body = readRunForm("exp");
            body.experiment_id = selectedExperiment();
            button.disabled = true;
            result.hidden = true;
            stop = watch(status, "Running " + body.experiment_id + " in the browser agent");

            const data = await LabAPI.runExperiment(body);
            if (stop) stop();
            stop = null;
            const experiment = data.experiment || {};
            const evaluation = experiment.evaluation || {};
            const agent = experiment.agent_results || {};
            const report = agent.session_report || {};

            $("expMessage").textContent = data.message || "Experiment completed.";
            $("expSummary").textContent =
                (experiment.experiment_name || body.experiment_id) +
                " · success " + (evaluation.success_rate ?? "—") +
                "% · actions " + (evaluation.total_actions ?? "—") +
                " · successful " + (evaluation.successful_actions ?? "—") +
                " · failed " + (evaluation.failed_actions ?? "—");

            fillActionTable($("expActions"), report.action_history || []);
            renderConstraintChips($("expConstraints"), report.constraint_status);
            result.hidden = false;
            setStatus(status, "Saved. Refresh data to include this run in the overview.", "is-ok");
            refreshAll();
        } catch (error) {
            setStatus(status, error.message, "is-error");
        } finally {
            if (stop) stop();
            button.disabled = false;
        }
    }

    async function onRunTest() {
        const button = $("testRun");
        const status = $("testStatus");
        const result = $("testResult");
        let stop = null;

        try {
            const body = readRunForm("test");
            button.disabled = true;
            result.hidden = true;
            stop = watch(status, "Agent is browsing " + body.url);

            const data = await LabAPI.runAgent(body);
            if (stop) stop();
            stop = null;
            const results = data.results || {};
            const report = results.session_report || {};
            const history = report.action_history || [];
            const decisions = results.decisions || [];
            const stopped = decisions.some(item => item.type === "stop");

            $("testMessage").textContent = data.message || "Autonomous testing completed.";
            $("testAgentState").textContent = stopped
                ? "Agent status · stopped by decision"
                : "Agent status · finished the step budget";
            $("testSummary").textContent =
                (data.persona || "Persona") +
                " · decisions " + (results.total_decisions ?? decisions.length) +
                " · actions " + (report.total_actions ?? history.length) +
                " · successful " + (report.successful_actions ?? "—") +
                " · failed " + (report.failed_actions ?? "—");

            fillActionTable($("testActions"), history);
            renderConstraintChips($("testConstraints"), report.constraint_status);

            const decisionList = $("testDecisions");
            clear(decisionList);
            decisions.forEach((decision, index) => {
                decisionList.appendChild(el(
                    "li",
                    null,
                    (index + 1) + ". " + (decision.type || "action") +
                    (decision.target ? " → " + decision.target : "") +
                    (decision.reason ? " — " + decision.reason : "")
                ));
            });

            result.hidden = false;
            setStatus(status, "Website test finished.", "is-ok");
        } catch (error) {
            setStatus(status, error.message, "is-error");
        } finally {
            if (stop) stop();
            button.disabled = false;
        }
    }

    function metricValue(id, value) {
        $(id).textContent = value;
    }

    async function onEvaluate() {
        const button = $("evaluateButton");
        const status = $("evaluationStatus");
        const url = $("evaluationUrl").value.trim();
        let stop = null;

        if (!url) {
            setStatus(status, "Enter a website URL.", "is-error");
            return;
        }

        try {
            button.disabled = true;
            $("evaluationResult").hidden = true;
            stop = watch(status, "Analysing website");
            const data = await LabAPI.analyzeWebsite(url);
            if (stop) stop();
            stop = null;
            const evaluation = data.evaluation || {};
            const issues = data.analysis?.issues || [];

            metricValue("precisionValue", (evaluation.precision ?? 0) + "%");
            metricValue("recallValue", (evaluation.recall ?? 0) + "%");
            metricValue("f1Value", (evaluation.f1_score ?? 0) + "%");
            metricValue("detectedValue", String(evaluation.total_detected_issues ?? 0));
            metricValue("tpValue", String(evaluation.true_positives ?? 0));
            metricValue("fpValue", String(evaluation.false_positives ?? 0));
            metricValue("fnValue", String(evaluation.false_negatives ?? 0));
            metricValue("actualValue", String(evaluation.total_actual_issues ?? 0));

            const title = data.website?.title || "Untitled page";
            const site = data.website?.url || url;
            $("evaluationSite").textContent = title + " · " + site;

            const inventory = data.inspection || {};
            $("inspectionLine").textContent =
                "Buttons " + (inventory.visible_buttons || []).length +
                " · Links " + (inventory.visible_links || []).length +
                " · Inputs " + (inventory.visible_inputs || []).length +
                " · Images " + (inventory.visible_images || []).length +
                " · Headings " + (inventory.visible_headings || []).length +
                " · Forms " + (inventory.visible_forms || []).length;

            const truth = data.ground_truth?.actual_issue_ids || [];
            const truthBox = $("groundTruth");
            clear(truthBox);
            truth.forEach(id => truthBox.appendChild(el("span", "pill", id)));

            const tbody = $("issueTable");
            clear(tbody);

            if (!issues.length) {
                emptyRow(tbody, 4, "No usability issues detected.");
            } else {
                issues.forEach(issue => {
                    const row = document.createElement("tr");
                    const severityCell = el("td");
                    severityCell.appendChild(severityBadge(issue.severity));
                    row.append(
                        el("td", "mono", issue.id || "—"),
                        el("td", null, issue.issue || "—"),
                        severityCell,
                        el("td", null, issue.category || "—")
                    );
                    tbody.appendChild(row);
                });
            }

            $("evaluationResult").hidden = false;
            setStatus(status, "Evaluation completed · " + title, "is-ok");
        } catch (error) {
            setStatus(status, error.message, "is-error");
        } finally {
            if (stop) stop();
            button.disabled = false;
        }
    }

    function renderAnalytics() {
        const analysis = state.analysis;
        const summaryBody = $("compareTable");
        const note = $("compareNote");

        if (!analysis) {
            setStatus(note, state.resultsError || "Analytics needs stored experiment results.", "is-error");
            showChartMessage("timelineChart", "No stored runs.");
            showChartMessage("similarityChart", "Comparison is unavailable.");
            emptyRow(summaryBody, 5, "No comparison yet.");
            return;
        }

        const ordered = analysis.allRecords
            .filter(record => ["E1", "E2", "E3"].includes(getExperimentData(record).experiment_id))
            .slice()
            .sort((a, b) => new Date(a.saved_at) - new Date(b.saved_at));

        if (LabCharts.ready() && ordered.length) {
            showChartMessage("timelineChart", "");
            const labels = ordered.map(record => formatWhen(record.saved_at));
            LabCharts.line("timelineChart", labels, ["E1", "E2", "E3"].map((id, index) => {
                const palette = [LabCharts.colors.violet, LabCharts.colors.cyan, LabCharts.colors.amber];
                return {
                    label: id,
                    data: ordered.map(record => getExperimentData(record).experiment_id === id
                        ? Number(getEvaluation(record).success_rate || 0)
                        : null),
                    borderColor: palette[index],
                    backgroundColor: palette[index],
                    spanGaps: false,
                    tension: 0.25,
                    pointRadius: 3
                };
            }));
        } else if (!ordered.length) {
            showChartMessage("timelineChart", "No E1–E3 records to plot.");
        } else {
            showChartMessage("timelineChart", "Chart.js did not load.");
        }

        const comparison = state.comparison;
        clear(summaryBody);

        if (!comparison) {
            setStatus(note, state.comparisonError || "Saved comparison is not available yet.", "is-error");
            showChartMessage("similarityChart", state.comparisonError || "Need at least two completed experiments.");
            emptyRow(summaryBody, 5, "Comparison endpoint did not return a summary.");
            $("constraintText").textContent = "Constraint analysis appears when E2 and E3 can be compared.";
            return;
        }

        const summary = comparison.comparison?.experiment_summary || {};
        ["E1", "E2", "E3"].forEach(id => {
            const item = summary[id];
            if (!item) return;
            const row = document.createElement("tr");
            row.append(
                el("td", null, item.experiment_name || id),
                el("td", "num", String(item.total_runs ?? "—")),
                el("td", "num", String(item.average_actions ?? "—")),
                el("td", "num", String(item.total_successful_actions ?? "—")),
                el("td", "num", String(item.average_success_rate ?? "—") + "%")
            );
            summaryBody.appendChild(row);
        });

        if (!summaryBody.children.length) {
            emptyRow(summaryBody, 5, "The comparison response had no experiment summary.");
        }

        const constraint = comparison.comparison?.constraint_analysis || {};
        if (constraint.interpretation) {
            $("constraintText").textContent =
                "Persona only " + constraint.persona_only_success_rate +
                "% · with constraints " + constraint.persona_with_constraints_success_rate +
                "% · difference " + constraint.success_rate_difference +
                ". " + constraint.interpretation;
        } else {
            $("constraintText").textContent = constraint.status || "Constraint analysis was not returned.";
        }

        const similarities = comparison.comparison?.action_sequence_similarity || {};
        const keys = Object.keys(similarities);

        if (LabCharts.ready() && keys.length) {
            showChartMessage("similarityChart", "");
            LabCharts.bar("similarityChart", keys, [{
                label: "Action-sequence similarity (%)",
                data: keys.map(key => similarities[key]),
                backgroundColor: LabCharts.colors.violet,
                borderRadius: 8
            }], 100);
        } else {
            showChartMessage("similarityChart", keys.length ? "Chart.js did not load." : "No sequence pairs were returned.");
        }

        const selected = (comparison.selected_runs || []).map(run =>
            (run.experiment_id || "run") + " @ " + formatWhen(run.saved_at)
        ).join(" · ");

        setStatus(
            note,
            (comparison.message || "Comparison ready") + (selected ? " · " + selected : ""),
            "is-ok"
        );
    }

    function renderReports() {
        const root = $("reportBody");
        clear(root);
        const analysis = state.analysis;

        root.appendChild(el(
            "p",
            "report-lead",
            "LLM agents for usability testing — preliminary synthetic-user results."
        ));

        if (!analysis) {
            root.appendChild(el("p", "hint", state.resultsError || "Report data is waiting on the results API."));
            return;
        }

        const rates = {};
        ["E1", "E2", "E3"].forEach(id => {
            const records = analysis.experimentGroups[id] || [];
            if (!records.length) return;
            rates[id] = Number(getStatistics(records).successRate.toFixed(2));
        });

        const observations = [];
        const rateValues = Object.values(rates);

        if (rateValues.length === 3 && new Set(rateValues).size === 1) {
            observations.push("All three experiment configurations achieved the same average success rate.");
        } else if (rateValues.length) {
            const best = Object.entries(rates).sort((a, b) => b[1] - a[1])[0];
            observations.push(best[0] + " achieved the highest average action success rate in this selection.");
        }

        ["E1", "E2", "E3"].forEach(id => {
            const records = analysis.experimentGroups[id] || [];
            if (!records.length) return;
            const stats = getStatistics(records);
            observations.push(
                id + ": " + stats.runs + " runs, " +
                fixed(stats.successRate) + "% average action success rate."
            );
        });

        observations.push(
            "These findings represent the current controlled prototype experiments and do not establish general usability accuracy."
        );

        const list = el("ul", "obs-list");
        observations.forEach(item => list.appendChild(el("li", null, item)));

        const notes = el("div", "panel");
        notes.append(
            el("h3", null, "Selection notes"),
            el("p", "hint", "Stored records: " + analysis.totalStored + ". Records in this report: " + analysis.selected.length + "."),
            el("p", "hint", "Experiment design: E1 Baseline, E2 Persona Only, E3 Persona + Human Constraints."),
            el("p", "hint", "Personas in the E2/E3 selection: " + Object.keys(analysis.personaGroups).length + "."),
            el("p", "hint", "Action success rate measures successful browser actions. It does not necessarily mean the user's overall task was completed."),
            list
        );

        const limits = el("div", "panel");
        const limitList = el("ul", "obs-list");
        [
            "Only a limited number of controlled runs are included in the four-run selection.",
            "The current test website contains seeded usability issues.",
            "Real human usability testing has not yet been completed.",
            "Action success rate does not independently measure usability issue detection accuracy.",
            "Action sequence similarity between agents does not establish similarity to real human behaviour."
        ].forEach(item => limitList.appendChild(el("li", null, item)));
        limits.append(el("h3", null, "Limitations"), limitList);

        const comparisonPanel = el("div", "panel");
        comparisonPanel.append(el("h3", null, "Latest saved comparison"));

        if (state.comparison?.comparison) {
            const constraint = state.comparison.comparison.constraint_analysis || {};
            comparisonPanel.append(el(
                "p",
                "hint",
                constraint.interpretation || constraint.status || "Comparison returned without a constraint reading."
            ));
            const personaSummary = state.comparison.comparison.persona_summary || {};
            const personaList = el("ul", "obs-list");
            Object.entries(personaSummary).forEach(([id, item]) => {
                personaList.appendChild(el(
                    "li",
                    null,
                    (item.persona_name || id) + ": " + item.total_runs +
                    " compared runs, " + item.average_success_rate + "% success."
                ));
            });
            if (!personaList.children.length) {
                personaList.appendChild(el("li", null, "No persona summary was included."));
            }
            comparisonPanel.appendChild(personaList);
        } else {
            comparisonPanel.append(el("p", "hint", state.comparisonError || "GET /experiments/compare-saved did not return a comparison."));
        }

        root.append(notes, limits, comparisonPanel);
    }

    function render() {
        const id = currentView();
        const view = VIEWS.find(item => item.id === id);

        document.querySelectorAll(".view").forEach(section => {
            section.hidden = section.dataset.view !== id;
        });

        document.querySelectorAll(".nav-btn").forEach(button => {
            if (button.dataset.view === id) button.setAttribute("aria-current", "page");
            else button.removeAttribute("aria-current");
        });

        $("viewIndex").textContent = view.index;
        $("viewTitle").textContent = view.title;
        $("viewSubtitle").textContent = view.subtitle;

        if (id === "overview") renderOverview();
        if (id === "personas") renderPersonas();
        if (id === "analytics") renderAnalytics();
        if (id === "reports") renderReports();
        if (id === "experiments" || id === "testing") syncSelects();
    }

    async function refreshAll() {
        setStatus($("globalStatus"), "Loading laboratory data…", "is-busy");

        const [health, results, personas, experiments, comparison] = await Promise.allSettled([
            LabAPI.health(),
            LabAPI.results(),
            LabAPI.personas(),
            LabAPI.experiments(),
            LabAPI.compareSaved()
        ]);

        state.healthOk = health.status === "fulfilled" && health.value?.status === "healthy";
        state.personas = personas.status === "fulfilled" ? (personas.value.personas || []) : null;
        state.experiments = experiments.status === "fulfilled" ? experiments.value.available_experiments : null;

        if (results.status === "fulfilled") {
            state.analysis = buildAnalysis(results.value);
            state.resultsError = state.analysis.allRecords.length
                ? ""
                : "No experiment records found.";
            if (!state.analysis.allRecords.length) state.analysis = null;
        } else {
            state.analysis = null;
            state.resultsError = results.reason?.message || "Experiment results could not be loaded.";
        }

        if (comparison.status === "fulfilled") {
            state.comparison = comparison.value;
            state.comparisonError = "";
        } else {
            state.comparison = null;
            state.comparisonError = comparison.reason?.message || "Saved comparison failed.";
        }

        paintConnection();
        syncSelects();
        render();
    }

    function saveSettings() {
        const input = $("apiBase");
        const value = input.value.trim().replace(/\/$/, "");

        if (!value.startsWith("http://") && !value.startsWith("https://")) {
            setStatus($("settingsStatus"), "Use an http or https API base URL.", "is-error");
            return;
        }

        LabAPI.setBase(value);
        setStatus($("settingsStatus"), "Saved " + value + ". Reloading data.", "is-ok");
        refreshAll();
    }

    async function testSettings() {
        const status = $("settingsStatus");
        setStatus(status, "Checking " + LabAPI.base() + " …", "is-busy");

        try {
            const health = await LabAPI.health();
            const results = await LabAPI.results();
            setStatus(
                status,
                "Health: " + (health.status || "ok") +
                " · stored results: " + (results.total_results ?? (results.results || []).length),
                "is-ok"
            );
        } catch (error) {
            setStatus(status, error.message, "is-error");
        }
    }

    function bind() {
        document.querySelectorAll(".nav-btn").forEach(button => {
            button.addEventListener("click", () => {
                location.hash = button.dataset.view;
            });
        });

        $("refreshButton").addEventListener("click", refreshAll);
        $("expRun").addEventListener("click", onRunExperiment);
        $("testRun").addEventListener("click", onRunTest);
        $("evaluateButton").addEventListener("click", onEvaluate);
        $("saveSettings").addEventListener("click", saveSettings);
        $("testSettings").addEventListener("click", testSettings);
        window.addEventListener("hashchange", render);

        $("apiBase").value = LabAPI.base();

        if (!location.hash) location.hash = "#overview";
    }

    return { start: () => { bind(); refreshAll(); } };
})();

LabApp.start();
