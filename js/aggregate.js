// aggregate.js - generic groupBy / sum / avg / count / min / max
const Aggregate = {
  groupBy(rows, field) {
    const groups = {};
    rows.forEach(r => { (groups[r[field]] = groups[r[field]] || []).push(r); });
    return groups;
  },
  sum(rows, f) { return rows.reduce((t, r) => t + (Number(r[f]) || 0), 0); },
  average(rows, f) { return rows.length ? this.sum(rows, f) / rows.length : 0; },
  count(rows) { return rows.length; },
  min(rows, f) { return rows.length ? Math.min(...rows.map(r => Number(r[f]))) : 0; },
  max(rows, f) { return rows.length ? Math.max(...rows.map(r => Number(r[f]))) : 0; },

  // group rows and reduce each group to one number -> [{label, value}]
  aggregateBy(rows, o) {
    const groups = this.groupBy(rows, o.groupField);
    return Object.keys(groups).map(key => ({
      label: key,
      value: o.op === "count" ? this.count(groups[key]) : this[o.op](groups[key], o.metricField)
    }));
  },
  // one number for the whole dataset (used by KPI card)
  total(rows, o) {
    return o.op === "count" ? this.count(rows) : this[o.op](rows, o.metricField);
  }
};
