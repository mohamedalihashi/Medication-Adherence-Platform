/**
 * Build last N months labels and zero-filled buckets for aggregation charts.
 */
export const lastMonths = (count = 6) => {
  const months = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      name: d.toLocaleString('en', { month: 'short' }),
      year: d.getFullYear(),
      month: d.getMonth() + 1,
    });
  }
  return months;
};

export const mapMonthlyAgg = (aggRows, months, valueKey = 'count') => {
  const map = Object.fromEntries(aggRows.map((r) => [`${r._id.year}-${String(r._id.month).padStart(2, '0')}`, r[valueKey]]));
  return months.map((m) => ({ name: m.name, value: map[m.key] || 0 }));
};

export const startOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const endOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};
