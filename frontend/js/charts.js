const LabCharts = (() => {
    const charts = {};

    const colors = {
        violet: "#9b8cff",
        cyan: "#3ee0d2",
        amber: "#f0c36a",
        rose: "#ff7b93",
        ink: "#d5def0",
        muted: "#8d99b3",
        grid: "rgba(176, 196, 255, 0.1)"
    };

    function ready() {
        return typeof Chart !== "undefined";
    }

    function draw(id, config) {
        const canvas = document.getElementById(id);

        if (!canvas || !ready()) return false;

        if (charts[id]) {
            charts[id].destroy();
            delete charts[id];
        }

        charts[id] = new Chart(canvas, config);
        return true;
    }

    function axes(max) {
        return {
            x: {
                ticks: { color: colors.muted },
                grid: { color: colors.grid }
            },
            y: {
                beginAtZero: true,
                suggestedMax: max,
                ticks: { color: colors.muted },
                grid: { color: colors.grid }
            }
        };
    }

    function legend() {
        return {
            labels: {
                color: colors.ink,
                boxWidth: 10,
                usePointStyle: true,
                pointStyle: "circle"
            }
        };
    }

    function bar(id, labels, datasets, max) {
        return draw(id, {
            type: "bar",
            data: { labels, datasets },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: legend() },
                scales: axes(max)
            }
        });
    }

    function horizontal(id, labels, datasets, max) {
        return draw(id, {
            type: "bar",
            data: { labels, datasets },
            options: {
                indexAxis: "y",
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: legend() },
                scales: {
                    x: {
                        beginAtZero: true,
                        suggestedMax: max,
                        ticks: { color: colors.muted },
                        grid: { color: colors.grid }
                    },
                    y: {
                        ticks: { color: colors.muted },
                        grid: { display: false }
                    }
                }
            }
        });
    }

    function doughnut(id, labels, values, palette) {
        return draw(id, {
            type: "doughnut",
            data: {
                labels,
                datasets: [{
                    data: values,
                    backgroundColor: palette,
                    borderWidth: 0,
                    hoverOffset: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "68%",
                plugins: { legend: legend() }
            }
        });
    }

    function line(id, labels, datasets) {
        return draw(id, {
            type: "line",
            data: { labels, datasets },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: legend() },
                scales: axes(100)
            }
        });
    }

    if (ready()) {
        Chart.defaults.color = colors.muted;
        Chart.defaults.font.family = "Outfit, Segoe UI, sans-serif";
        Chart.defaults.borderColor = colors.grid;
    }

    return { colors, ready, bar, horizontal, doughnut, line };
})();
