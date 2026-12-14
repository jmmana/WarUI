export interface WarGridResourceTask {
  readonly id: string;
  readonly resource: string;
  readonly start: number;
  readonly duration: number;
}

/** Levels resources: tasks of the same resource that overlap are pushed after the previous one. */
export function levelGridResources(
  tasks: readonly WarGridResourceTask[],
  nonWorkingDays: readonly number[] = [],
): WarGridResourceTask[] {
  const nextWorking = (d: number) => {
    let x = d;
    while (nonWorkingDays.includes(x)) x++;
    return x;
  };
  const free = new Map<string, number>();
  return [...tasks]
    .sort((a, b) => a.start - b.start || a.id.localeCompare(b.id))
    .map((t) => {
      const start = nextWorking(Math.max(t.start, free.get(t.resource) ?? 0));
      free.set(t.resource, start + t.duration);
      return { ...t, start };
    });
}
