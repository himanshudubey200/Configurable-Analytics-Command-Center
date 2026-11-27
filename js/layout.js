// Builds the sidebar on every page so we don't repeat it everywhere
(function () {
  const pages = [
    ["index.html", "Home"], ["dashboard.html", "Dashboard"], ["widget-gallery.html", "Widget Gallery"],
    ["dataset.html", "Dataset"], ["filters.html", "Filters"], ["drilldown.html", "Drill-down"],
    ["saved-dashboards.html", "Saved Dashboards"], ["reports.html", "Reports"], ["about.html", "About"]
  ];
  const file = location.pathname.split("/").pop() || "index.html";
  const parent = { "widget-detail.html": "widget-gallery.html", "saved-dashboard-view.html": "saved-dashboards.html" };
  const current = parent[file] || file;
  document.getElementById("sidebar").innerHTML =
    "<h2>Command Center</h2><p class='brand-sub'>Analytics dashboard</p><ul>" +
    pages.map(p => `<li><a href="${p[0]}" class="${p[0] === current ? "active" : ""}">${p[1]}</a></li>`).join("") +
    "</ul>";
})();
