// 1. IN-BROWSER DATASET (Generated without any backend)
let salesData = [];
const regions = ["North", "South", "East", "West"];
const categories = ["Electronics", "Software", "Hardware", "Services"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

// Active drill-down state
let activeDrilldown = null;

// Default widgets on dashboard (Multiple charts included)
let activeWidgets = [
    { id: "w1", type: "regionSales", title: "Sales by Region (Click to drill down)", chartStyle: "horizontal" },
    { id: "w2", type: "categorySales", title: "Revenue by Category (Click to drill down)", chartStyle: "vertical" },
    { id: "w3", type: "monthlySales", title: "Monthly Revenue Trend", chartStyle: "vertical" },
    { id: "w4", type: "regionOrders", title: "Orders Count by Region", chartStyle: "share" },
    { id: "w5", type: "categoryOrders", title: "Orders Count by Category", chartStyle: "horizontal" },
    { id: "w6", type: "dataTable", title: "Recent Transactions", chartStyle: "table" }
];

// Generate 60 random sales records in browser
function generateDataset() {
    salesData = [];
    for (let i = 1; i <= 60; i++) {
        salesData.push({
            id: "ORD-" + (100 + i),
            region: regions[Math.floor(Math.random() * regions.length)],
            category: categories[Math.floor(Math.random() * categories.length)],
            month: months[Math.floor(Math.random() * months.length)],
            amount: (Math.floor(Math.random() * 45) + 5) * 1000 // ₹5,000 to ₹50,000
        });
    }
}

// 2. FILTER & AGGREGATE DATA
function getFilteredData() {
    const selectedRegion = document.getElementById("regionFilter").value;
    const selectedCategory = document.getElementById("categoryFilter").value;

    return salesData.filter(item => {
        const matchRegion = (selectedRegion === "All" || item.region === selectedRegion);
        const matchCategory = (selectedCategory === "All" || item.category === selectedCategory);
        const matchDrill = (!activeDrilldown || item[activeDrilldown.field] === activeDrilldown.value);
        return matchRegion && matchCategory && matchDrill;
    });
}

// Group data by a field: mode can be "sum" (₹ amount) or "count" (order count)
function aggregateBy(data, field, mode) {
    const totals = {};
    data.forEach(item => {
        const key = item[field];
        if (mode === "sum") {
            totals[key] = (totals[key] || 0) + item.amount;
        } else {
            totals[key] = (totals[key] || 0) + 1;
        }
    });
    return totals;
}

// 3. UPDATE KPIs & ALL WIDGETS
function updateDashboard() {
    const filtered = getFilteredData();

    // Calculate KPIs
    const totalRevenue = filtered.reduce((sum, item) => sum + item.amount, 0);
    const totalOrders = filtered.length;
    const avgOrder = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

    // Find Top Region
    const regionTotals = aggregateBy(filtered, "region", "sum");
    let topRegion = "-";
    let maxRev = 0;
    for (let reg in regionTotals) {
        if (regionTotals[reg] > maxRev) {
            maxRev = regionTotals[reg];
            topRegion = reg;
        }
    }

    // Update KPI Cards in HTML
    document.getElementById("kpiRevenue").innerText = "₹" + totalRevenue.toLocaleString("en-IN");
    document.getElementById("kpiOrders").innerText = totalOrders;
    document.getElementById("kpiAvg").innerText = "₹" + avgOrder.toLocaleString("en-IN");
    document.getElementById("kpiTopRegion").innerText = topRegion;

    // Update Drill-down Banner
    const drillBox = document.getElementById("drilldownBox");
    if (activeDrilldown) {
        drillBox.classList.remove("hidden");
        document.getElementById("drilldownText").innerText = 
            `Drill-Down Filter: ${activeDrilldown.field.toUpperCase()} = ${activeDrilldown.value}`;
    } else {
        drillBox.classList.add("hidden");
    }

    // Render all active widgets
    renderWidgets(filtered);
}

// 4. RENDER WIDGETS & CHARTS
function renderWidgets(filteredData) {
    const grid = document.getElementById("widgetGrid");
    grid.innerHTML = "";

    activeWidgets.forEach(widget => {
        const card = document.createElement("div");
        card.className = "widget-card";

        // Widget Header with Chart Type Switcher & Remove Button
        let controlsHTML = "";
        if (widget.type !== "dataTable") {
            controlsHTML += `
                <select onchange="changeChartStyle('${widget.id}', this.value)">
                    <option value="horizontal" ${widget.chartStyle === "horizontal" ? "selected" : ""}>Horizontal Bar</option>
                    <option value="vertical" ${widget.chartStyle === "vertical" ? "selected" : ""}>Vertical Column</option>
                    <option value="share" ${widget.chartStyle === "share" ? "selected" : ""}>Percentage Share</option>
                </select>
            `;
        }
        controlsHTML += `<button class="btn-remove" onclick="removeWidget('${widget.id}')">Remove</button>`;

        card.innerHTML = `
            <div class="widget-header">
                <h4>${widget.title}</h4>
                <div class="widget-controls">${controlsHTML}</div>
            </div>
            <div class="widget-body" id="body-${widget.id}"></div>
        `;

        grid.appendChild(card);

        // Fill widget body based on type
        const bodyDiv = document.getElementById(`body-${widget.id}`);
        if (widget.type === "regionSales") {
            drawChart(bodyDiv, aggregateBy(filteredData, "region", "sum"), "region", widget.chartStyle, true);
        } else if (widget.type === "categorySales") {
            drawChart(bodyDiv, aggregateBy(filteredData, "category", "sum"), "category", widget.chartStyle, true);
        } else if (widget.type === "monthlySales") {
            drawChart(bodyDiv, aggregateBy(filteredData, "month", "sum"), "month", widget.chartStyle, true);
        } else if (widget.type === "regionOrders") {
            drawChart(bodyDiv, aggregateBy(filteredData, "region", "count"), "region", widget.chartStyle, false);
        } else if (widget.type === "categoryOrders") {
            drawChart(bodyDiv, aggregateBy(filteredData, "category", "count"), "category", widget.chartStyle, false);
        } else if (widget.type === "dataTable") {
            drawTable(bodyDiv, filteredData);
        }
    });
}

// Draw Horizontal, Vertical, or Percentage Share Chart
function drawChart(container, groupedData, fieldName, style, isCurrency) {
    const entries = Object.entries(groupedData);
    if (entries.length === 0) {
        container.innerHTML = "<p>No data available for selected filters.</p>";
        return;
    }

    const maxValue = Math.max(...entries.map(e => e[1]));
    const totalSum = entries.reduce((sum, e) => sum + e[1], 0);

    if (style === "horizontal") {
        let html = "";
        entries.forEach(([label, value]) => {
            const percent = Math.round((value / maxValue) * 100);
            const displayVal = isCurrency ? "₹" + value.toLocaleString("en-IN") : value + " Orders";
            html += `
                <div class="bar-row" onclick="triggerDrilldown('${fieldName}', '${label}')">
                    <div class="bar-label">
                        <strong>${label}</strong>
                        <span>${displayVal}</span>
                    </div>
                    <div class="bar-track">
                        <div class="bar-fill" style="width: ${percent}%"></div>
                    </div>
                </div>
            `;
        });
        container.innerHTML = html;

    } else if (style === "vertical") {
        let html = `<div class="column-chart">`;
        entries.forEach(([label, value]) => {
            const heightPx = Math.max(15, Math.round((value / maxValue) * 125));
            const displayVal = isCurrency ? "₹" + Math.round(value / 1000) + "k" : value;
            html += `
                <div class="col-item" onclick="triggerDrilldown('${fieldName}', '${label}')">
                    <span>${displayVal}</span>
                    <div class="col-bar" style="height: ${heightPx}px"></div>
                    <strong>${label}</strong>
                </div>
            `;
        });
        html += `</div>`;
        container.innerHTML = html;

    } else if (style === "share") {
        let html = `<div class="share-list">`;
        entries.forEach(([label, value]) => {
            const sharePercent = Math.round((value / totalSum) * 100);
            const displayVal = isCurrency ? "₹" + value.toLocaleString("en-IN") : value + " Orders";
            html += `
                <div class="share-item" onclick="triggerDrilldown('${fieldName}', '${label}')">
                    <div>
                        <strong>${label}</strong> — <span>${displayVal}</span>
                    </div>
                    <span class="badge">${sharePercent}%</span>
                </div>
            `;
        });
        html += `</div>`;
        container.innerHTML = html;
    }
}

// Draw Transactions Table
function drawTable(container, data) {
    const rows = data.slice(0, 6);
    let html = `
        <table>
            <thead>
                <tr>
                    <th>Order ID</th>
                    <th>Region</th>
                    <th>Category</th>
                    <th>Month</th>
                    <th>Amount</th>
                </tr>
            </thead>
            <tbody>
    `;
    rows.forEach(item => {
        html += `
            <tr>
                <td>${item.id}</td>
                <td>${item.region}</td>
                <td>${item.category}</td>
                <td>${item.month}</td>
                <td>₹${item.amount.toLocaleString("en-IN")}</td>
            </tr>
        `;
    });
    html += `</tbody></table>`;
    container.innerHTML = html;
}

// 5. DRILL-DOWN INTERACTION
function triggerDrilldown(field, value) {
    activeDrilldown = { field: field, value: value };
    updateDashboard();
}

function clearDrilldown() {
    activeDrilldown = null;
    updateDashboard();
}

// 6. DRAG AND DROP WIDGETS
let draggedWidgetType = null;

function dragStart(event, type) {
    draggedWidgetType = type;
}

function allowDrop(event) {
    event.preventDefault();
}

function dropWidget(event) {
    event.preventDefault();
    if (!draggedWidgetType) return;

    const titles = {
        regionSales: "Sales by Region (Click to drill down)",
        categorySales: "Revenue by Category (Click to drill down)",
        monthlySales: "Monthly Revenue Trend",
        regionOrders: "Orders Count by Region",
        categoryOrders: "Orders Count by Category",
        dataTable: "Recent Transactions"
    };

    activeWidgets.push({
        id: "w" + Date.now(),
        type: draggedWidgetType,
        title: titles[draggedWidgetType],
        chartStyle: draggedWidgetType === "dataTable" ? "table" : "horizontal"
    });

    draggedWidgetType = null;
    updateDashboard();
}

function removeWidget(id) {
    activeWidgets = activeWidgets.filter(w => w.id !== id);
    updateDashboard();
}

function changeChartStyle(id, newStyle) {
    const widget = activeWidgets.find(w => w.id === id);
    if (widget) {
        widget.chartStyle = newStyle;
        updateDashboard();
    }
}

// 7. LOCAL STORAGE PERSISTENCE (Save / Reset Layout)
function saveLayout() {
    localStorage.setItem("batch5_dashboard_layout", JSON.stringify(activeWidgets));
    alert("Dashboard layout saved in browser localStorage!");
}

function resetLayout() {
    localStorage.removeItem("batch5_dashboard_layout");
    location.reload();
}

function regenerateData() {
    activeDrilldown = null;
    generateDataset();
    updateDashboard();
}

// Initialize App on Page Load
window.onload = function() {
    const saved = localStorage.getItem("batch5_dashboard_layout");
    if (saved) {
        activeWidgets = JSON.parse(saved);
    }
    generateDataset();
    updateDashboard();
};