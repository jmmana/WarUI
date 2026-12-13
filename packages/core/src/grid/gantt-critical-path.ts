export interface WarGridGanttTask {
  readonly id: string;
  readonly duration: number;
  readonly dependsOn?: readonly string[];
}

/** Schedules tasks by dependencies (finish-to-start) and returns the critical path. */
export function scheduleGridGantt(tasks: readonly WarGridGanttTask[]) {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  const start = new Map<string, number>();
  const visiting = new Set<string>();
  const finish = (id: string): number => {
    if (start.has(id)) return start.get(id)! + byId.get(id)!.duration;
    if (visiting.has(id)) throw new Error(`Dependency cycle at ${id}`);
    visiting.add(id);
    const t = byId.get(id);
    if (!t) throw new Error(`Unknown task ${id}`);
    start.set(id, Math.max(0, ...(t.dependsOn ?? []).map(finish)));
    visiting.delete(id);
    return start.get(id)! + t.duration;
  };
  const end = Math.max(0, ...tasks.map((t) => finish(t.id)));
  const critical: string[] = [];
  let cur = tasks.find((t) => start.get(t.id)! + t.duration === end);
  while (cur) {
    critical.unshift(cur.id);
    const s = start.get(cur.id)!;
    cur = (cur.dependsOn ?? [])
      .map((d) => byId.get(d)!)
      .find((d) => start.get(d.id)! + d.duration === s && s > 0);
  }
  return { start: Object.fromEntries(start), end, criticalPath: critical };
}
