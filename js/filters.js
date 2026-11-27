// filters.js - shared filter state, kept in localStorage so every page sees it
const Filters = {
  get() {
    try {
      const f = JSON.parse(localStorage.getItem("cc_filters")) || {};
      return { region: f.region || "All", category: f.category || "All", rep: f.rep || "All" };
    } catch (e) {
      return { region: "All", category: "All", rep: "All" };
    }
  },
  set(f) {
    const cur = this.get();
    localStorage.setItem("cc_filters", JSON.stringify(Object.assign(cur, f)));
  },
  reset() {
    localStorage.setItem("cc_filters", JSON.stringify({ region: "All", category: "All", rep: "All" }));
  },
  apply(rows) {
    const f = this.get();
    return rows.filter(r =>
      (f.region === "All" || r.region === f.region) &&
      (f.category === "All" || r.category === f.category) &&
      (f.rep === "All" || r.rep === f.rep)
    );
  },
  describe() {
    const f = this.get();
    return "Region = " + f.region + ", Category = " + f.category + ", Rep = " + f.rep;
  }
};
