/** Render statistics collector behind the debug overlay. */
export function createGridDebugStats() {
  const renders = new Map<string, number>();
  let last = 0;
  return {
    recordRender(componentId: string, durationMs = 0) {
      renders.set(componentId, (renders.get(componentId) ?? 0) + 1);
      last = durationMs;
    },
    getRenderStats() {
      const entries = [...renders].map(([id, count]) => ({ id, count }));
      return {
        total: entries.reduce((s, e) => s + e.count, 0),
        lastMs: last,
        hot: entries
          .sort((a, b) => b.count - a.count || a.id.localeCompare(b.id))
          .slice(0, 3),
      };
    },
    reset() {
      renders.clear();
      last = 0;
    },
  };
}
