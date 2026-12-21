/** Adds the numeric values of a calculated member to its parent's total. */
export function updateTotal(total: unknown[] | undefined, vals: unknown[]) {
  if (!total) return;
  vals.forEach((x, vi) => {
    if (typeof x === 'number' && typeof total[vi] === 'number')
      total[vi] = total[vi] + x;
  });
}
