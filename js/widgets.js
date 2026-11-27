// widgets.js - draws a widget (bar / line / pie / doughnut / table / kpi) from a config object
// config = { type, groupField, metricField, op }
const Widgets = {
  TYPES: {
    bar: "Bar Chart",
    line: "Line Chart",
    pie: "Pie Chart",
    doughnut: "Doughnut Chart",
    table: "Table",
    kpi: "KPI Card"
  },
  FIELDS: { region: "Region", category: "Category", rep: "Sales Rep", month: "Month" },
  METRICS: { revenue: "Revenue", units: "Units" },
  OPS: { sum: "Sum", average: "Average", count: "Count", min: "Min", max: "Max" },
  DESC: {
    bar: "Compares a metric across categories using vertical bars. Click any bar to drill down.",
    line: "Shows how a metric changes over time (best grouped by Month).",
    pie: "Shows each group's proportional share of the total.",
    doughnut: "Modern ring chart showing percentage breakdown across groups.",
    table: "Lists grouped values in rows. Click any label to inspect underlying records.",
    kpi: "Highlights a single summary metric across all filtered rows."
  },
  COLORS: ["#1f3a5f", "#2a9d8f", "#3f7cac", "#e0a458", "#c0544f", "#6a994e"],

  defaults(type) {
    return {
      type: type,
      groupField: type === "line" ? "month" : (type === "doughnut" ? "category" : "region"),
      metricField: "revenue",
      op: "sum"
    };
  },

  title(c) {
    if (c.type === "kpi") return this.OPS[c.op] + " of " + this.METRICS[c.metricField];
    return this.METRICS[c.metricField] + " (" + this.OPS[c.op] + ") by " + this.FIELDS[c.groupField];
  },

  fmt(v, c) {
    v = Math.round(v);
    return (c.metricField === "revenue" && c.op !== "count" ? "Rs " : "") + v.toLocaleString("en-IN");
  },

  // el = empty div to draw into, rows = already-filtered rows, drill = allow click to drill-down
  render(el, c, rows, drill) {
    if (drill === undefined) drill = true;
    if (el._chart) { el._chart.destroy(); el._chart = null; }
    el.innerHTML = "";

    if (rows.length === 0) { el.innerHTML = "<p class='muted'>No data for the current filters.</p>"; return; }

    if (c.type === "kpi") {
      el.innerHTML = "<div class='kpi'>" + this.fmt(Aggregate.total(rows, c), c) + "</div>" +
                     "<p class='muted'>" + this.title(c) + " across " + rows.length + " matching rows</p>";
      return;
    }

    const data = Aggregate.aggregateBy(rows, c);
    // months stay in date order, everything else sorted high to low
    data.sort(c.groupField === "month" ? (a, b) => (a.label < b.label ? -1 : 1) : (a, b) => b.value - a.value);

    if (c.type === "table") {
      let html = "<table><tr><th>" + this.FIELDS[c.groupField] + "</th><th>" + this.METRICS[c.metricField] + "</th></tr>";
      data.forEach(d => {
        const label = drill
          ? "<a href='drilldown.html?field=" + c.groupField + "&value=" + encodeURIComponent(d.label) + "'>" + d.label + "</a>"
          : d.label;
        html += "<tr><td>" + label + "</td><td>" + this.fmt(d.value, c) + "</td></tr>";
      });
      el.innerHTML = html + "</table>";
      return;
    }

    // chart types (bar, line, pie, doughnut)
    const wrap = document.createElement("div");
    wrap.style.height = "250px";
    const canvas = document.createElement("canvas");
    wrap.appendChild(canvas);
    el.appendChild(wrap);

    const isLine = c.type === "line";
    const isCircular = c.type === "pie" || c.type === "doughnut";
    el._chart = new Chart(canvas, {
      type: c.type,
      data: {
        labels: data.map(d => d.label),
        datasets: [{
          label: this.title(c),
          data: data.map(d => Math.round(d.value)),
          backgroundColor: isLine ? "rgba(42,157,143,0.18)" : this.COLORS,
          borderColor: isLine ? "#2a9d8f" : (isCircular ? "#ffffff" : this.COLORS),
          borderWidth: isCircular ? 2 : 2,
          fill: isLine,
          tension: 0.35
        }]
      },
      options: {
        maintainAspectRatio: false,
        animation: { duration: 650 },
        plugins: { legend: { display: isCircular, position: "bottom" } },
        onClick: (evt, items) => {
          if (!drill || !items.length) return;
          const label = data[items[0].index].label;
          location.href = "drilldown.html?field=" + c.groupField + "&value=" + encodeURIComponent(label);
        }
      }
    });
  }
};
