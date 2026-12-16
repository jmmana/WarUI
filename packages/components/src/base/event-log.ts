/** Keeps the last 50 events a component fired, for tests and debugging; the `war-` prefix is added here. */
export function logEvent(
  log: { type?: string; name?: string; detail: unknown; at: number }[],
  name: string,
  detail: unknown,
  at: number,
  key: 'type' | 'name' = 'type',
): void {
  log.push({ [key]: `war-${name}`, detail, at });
  if (log.length > 50) log.shift();
}
