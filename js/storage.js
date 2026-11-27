// storage.js - current dashboard + saved dashboards (localStorage)
const DashStore = {
  DEFAULT_WIDGETS: [
    { type: "kpi", groupField: "region", metricField: "revenue", op: "sum" },
    { type: "bar", groupField: "region", metricField: "revenue", op: "sum" },
    { type: "line", groupField: "month", metricField: "revenue", op: "sum" },
    { type: "doughnut", groupField: "category", metricField: "revenue", op: "sum" }
  ],
  _read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  },
  getCurrent() {
    return this._read("cc_current", JSON.parse(JSON.stringify(this.DEFAULT_WIDGETS)));
  },
  setCurrent(w) { localStorage.setItem("cc_current", JSON.stringify(w)); },
  resetDefault() {
    const fresh = JSON.parse(JSON.stringify(this.DEFAULT_WIDGETS));
    this.setCurrent(fresh);
    return fresh;
  },
  getSaved() { return this._read("cc_saved", []); },
  save(name, widgets) {
    const list = this.getSaved();
    list.push({ id: Date.now(), name: name, widgets: JSON.parse(JSON.stringify(widgets)), savedAt: new Date().toLocaleString() });
    localStorage.setItem("cc_saved", JSON.stringify(list));
  },
  remove(id) {
    localStorage.setItem("cc_saved", JSON.stringify(this.getSaved().filter(d => d.id !== id)));
  },
  find(id) { return this.getSaved().find(d => d.id === id); }
};
