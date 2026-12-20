// ------------------------------------------------------------------ arrays

export function moveInArray<T>(
  items: readonly T[],
  from: number,
  to: number,
): T[] {
  const copy = [...items];
  if (from < 0 || from >= copy.length) return copy;
  const target = Math.min(Math.max(0, to), copy.length - 1);
  const [moved] = copy.splice(from, 1);
  copy.splice(target, 0, moved!);
  return copy;
}


/** Moves several indexes together, keeping their relative order, to a drop slot in the original list. */
export function moveMany<T>(
  items: readonly T[],
  indexes: readonly number[],
  slot: number,
): T[] {
  const sorted = [...new Set(indexes)]
    .filter((i) => i >= 0 && i < items.length)
    .sort((a, b) => a - b);
  if (!sorted.length) return [...items];
  const moving = sorted.map((i) => items[i]!);
  const before = sorted.filter((i) => i < slot).length;
  const rest = items.filter((_, i) => !sorted.includes(i));
  const at = Math.min(rest.length, Math.max(0, slot - before));
  rest.splice(at, 0, ...moving);
  return rest;
}


export function insertAt<T>(items: readonly T[], index: number, value: T): T[] {
  const copy = [...items];
  copy.splice(Math.min(Math.max(0, index), copy.length), 0, value);
  return copy;
}


export function removeAt<T>(
  items: readonly T[],
  indexes: readonly number[],
): T[] {
  const drop = new Set(indexes);
  return items.filter((_, i) => !drop.has(i));
}
