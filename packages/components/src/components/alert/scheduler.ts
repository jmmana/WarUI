/** Caps how many alerts run their enter sequence at once. */
const waiting: { key: object; run: () => void }[] = [];
const active = new Set<object>();

export function requestOpenSlot(
  key: object,
  limit: number,
  run: () => void,
): boolean {
  if (!(limit > 0) || active.has(key)) return true;
  if (active.size < limit) {
    active.add(key);
    return true;
  }
  if (!waiting.some((entry) => entry.key === key)) waiting.push({ key, run });
  return false;
}

export function releaseOpenSlot(key: object): void {
  const queued = waiting.findIndex((entry) => entry.key === key);
  if (queued >= 0) waiting.splice(queued, 1);
  if (!active.delete(key)) return;
  const next = waiting.shift();
  if (next) {
    active.add(next.key);
    next.run();
  }
}

const reported = new Set<string>();
/** Logs a missing platform API once. */
export function reportMissing(api: string): void {
  if (reported.has(api)) return;
  reported.add(api);
  console.warn(`war-alert: ${api} is unavailable; using a fallback.`);
}
