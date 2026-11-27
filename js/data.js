// data.js - bundled dataset, random generator and the active-dataset store
const REGIONS = ["North", "South", "East", "West", "Central"];
const CATEGORIES = ["Electronics", "Apparel", "Home & Kitchen", "Sports", "Books"];
const REPS = ["Aarav Mehta", "Diya Sharma", "Kabir Singh", "Ishita Rao", "Vivaan Nair"];

function makeRow(id, date, region, category, rep, units, price) {
  return { id, date, month: date.slice(0, 7), region, category, rep, units, revenue: units * price };
}

// fixed sample data (matches data/sample.json)
function bundledDataset() {
  const rows = [];
  const start = new Date("2026-01-01");
  for (let i = 0; i < 80; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i * 3);
    rows.push(makeRow(i + 1, d.toISOString().slice(0, 10),
      REGIONS[i % 5],
      CATEGORIES[(i * 2 + Math.floor(i / 5)) % 5],
      REPS[(i * 3 + Math.floor(i / 7)) % 5],
      5 + (i * 7) % 40,
      400 + (i * 53) % 1600));
  }
  return rows;
}

// random data generated in the browser
function randomDataset(n) {
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const rows = [];
  for (let i = 0; i < n; i++) {
    const d = new Date("2026-01-01");
    d.setDate(d.getDate() + Math.floor(Math.random() * 240));
    rows.push(makeRow(i + 1, d.toISOString().slice(0, 10), pick(REGIONS), pick(CATEGORIES),
      pick(REPS), 1 + Math.floor(Math.random() * 60), 200 + Math.floor(Math.random() * 2000)));
  }
  return rows.sort((a, b) => (a.date < b.date ? -1 : 1));
}

const DataStore = {
  get() {
    try { return JSON.parse(localStorage.getItem("cc_data")) || bundledDataset(); }
    catch (e) { return bundledDataset(); }
  },
  label() { return localStorage.getItem("cc_data_label") || "Bundled sample dataset (80 rows)"; },
  set(rows, label) {
    localStorage.setItem("cc_data", JSON.stringify(rows));
    localStorage.setItem("cc_data_label", label);
  },
  reset() { this.set(bundledDataset(), "Bundled sample dataset (80 rows)"); },
  async loadBundledJson() {
    try {
      const res = await fetch("data/sample.json");
      if (res.ok) {
        const rows = await res.json();
        this.set(rows, "Bundled sample.json (" + rows.length + " rows)");
        return rows;
      }
    } catch (e) {}
    const fallback = bundledDataset();
    this.set(fallback, "Bundled sample dataset (80 rows)");
    return fallback;
  }
};
