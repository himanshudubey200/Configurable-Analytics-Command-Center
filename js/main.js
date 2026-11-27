// main.js - dashboard page: render widgets, config, quick filters, save
let widgets = DashStore.getCurrent();
const canvas = document.getElementById("canvas");

function persist() { DashStore.setCurrent(widgets); }

function showToast(msg) {
  const old = document.querySelector(".toast");
  if (old) old.remove();
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

function select(key, options, value) {
  return "<select data-k='" + key + "'>" +
    Object.keys(options).map(k => "<option value='" + k + "'" + (k === value ? " selected" : "") + ">" + options[k] + "</option>").join("") +
    "</select>";
}

function initQuickFilters() {
  const qr = document.getElementById("q-region");
  const qc = document.getElementById("q-category");
  if (!qr || !qc) return;
  qr.innerHTML = ["All"].concat(REGIONS).map(v => "<option>" + v + "</option>").join("");
  qc.innerHTML = ["All"].concat(CATEGORIES).map(v => "<option>" + v + "</option>").join("");
  const f = Filters.get();
  qr.value = f.region;
  qc.value = f.category;

  qr.onchange = () => { Filters.set({ region: qr.value }); render(); };
  qc.onchange = () => { Filters.set({ category: qc.value }); render(); };
  document.getElementById("q-reset").onclick = () => {
    Filters.reset();
    qr.value = "All";
    qc.value = "All";
    render();
    showToast("Filters reset to All");
  };
}

function render() {
  const rows = Filters.apply(DataStore.get());
  document.getElementById("filter-info").textContent =
    "Active filters: " + Filters.describe() + "  |  " + rows.length + " rows matching  |  Source: " + DataStore.label();

  canvas.innerHTML = "";
  if (widgets.length === 0) {
    canvas.innerHTML = "<p class='muted'>Canvas is empty. Drag a widget above (or click one) to add it here.</p>";
    return;
  }
  widgets.forEach((w, i) => {
    const box = document.createElement("div");
    box.className = "wbox";
    box.dataset.i = i;
    box.draggable = true;
    box.innerHTML =
      "<div class='wbox-head' title='Drag to reorder'>" +
        "<b>" + Widgets.title(w) + "</b>" +
        "<div class='wbox-actions'>" +
          (i > 0 ? "<button class='move-btn' data-move='-1' title='Move Left'>&larr;</button>" : "") +
          (i < widgets.length - 1 ? "<button class='move-btn' data-move='1' title='Move Right'>&rarr;</button>" : "") +
          "<button class='x' data-remove='1'>Remove</button>" +
        "</div>" +
      "</div>" +
      "<div class='wbox-config'>" + select("type", Widgets.TYPES, w.type) +
      (w.type === "kpi" ? "" : select("groupField", Widgets.FIELDS, w.groupField)) +
      select("metricField", Widgets.METRICS, w.metricField) + select("op", Widgets.OPS, w.op) + "</div>" +
      "<div class='wbody'></div>";

    box.addEventListener("dragstart", e => {
      draggedCardIndex = i;
      box.classList.add("dragging");
      e.dataTransfer.setData("text/plain", "");
    });
    box.addEventListener("dragend", () => box.classList.remove("dragging"));

    canvas.appendChild(box);
    Widgets.render(box.querySelector(".wbody"), w, rows);
  });
}

function addWidget(type) {
  widgets.push(Widgets.defaults(type));
  persist();
  render();
  showToast(Widgets.TYPES[type] + " added to canvas");
}

// change config / remove / move a widget
canvas.addEventListener("change", e => {
  const key = e.target.dataset.k;
  if (!key) return;
  const i = Number(e.target.closest(".wbox").dataset.i);
  widgets[i][key] = e.target.value;
  persist();
  render();
});

canvas.addEventListener("click", e => {
  const box = e.target.closest(".wbox");
  if (!box) return;
  const i = Number(box.dataset.i);

  if (e.target.dataset.remove) {
    widgets.splice(i, 1);
    persist();
    render();
    showToast("Widget removed");
  } else if (e.target.dataset.move) {
    const dir = Number(e.target.dataset.move);
    const [item] = widgets.splice(i, 1);
    widgets.splice(i + dir, 0, item);
    persist();
    render();
  }
});

document.getElementById("btn-save").addEventListener("click", () => {
  if (widgets.length === 0) { alert("Add at least one widget before saving."); return; }
  const name = prompt("Name for this dashboard:", "Analytics View " + (DashStore.getSaved().length + 1));
  if (!name) return;
  DashStore.save(name, widgets);
  showToast("Saved '" + name + "' to Saved Dashboards!");
});

document.getElementById("btn-default").addEventListener("click", () => {
  widgets = DashStore.resetDefault();
  render();
  showToast("Default 4-widget layout restored");
});

document.getElementById("btn-clear").addEventListener("click", () => {
  if (confirm("Remove all widgets from the canvas?")) {
    widgets = [];
    persist();
    render();
  }
});

initQuickFilters();
render();
setupDragDrop();
