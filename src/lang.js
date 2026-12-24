// Nasa Tagalog ang lahat ng salita. T fills in the {names} inside a line.
export const T = (t, v) => (v ? String(t).replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)) : t);
