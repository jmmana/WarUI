/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment */
/** Remembers the selection and recent items in localStorage (`storageKey`). */
type Host = Record<string, any>;

const restored = new WeakSet<object>();

/** Reads the saved selection; once per host unless `force`. */
export function restore(host: Host, force = false): void {
  if (!host.storageKey || (!force && restored.has(host))) return;
  restored.add(host);
  try {
    const saved = JSON.parse(
      localStorage.getItem(`war-dropdown:${host.storageKey}`) ?? 'null',
    ) as { value?: string; values?: string[]; recent?: string[] } | null;
    if (!saved) return;
    host.value = saved.value ?? host.value;
    host.values = saved.values ?? host.values;
    host.recentIds = saved.recent ?? [];
  } catch {
    /* storage disabled or corrupt */
  }
}

export function save(host: Host): void {
  if (!host.storageKey) return;
  try {
    localStorage.setItem(
      `war-dropdown:${host.storageKey}`,
      JSON.stringify({
        value: host.value,
        values: host.values,
        recent: host.recentIds,
      }),
    );
  } catch {
    /* storage disabled */
  }
}
