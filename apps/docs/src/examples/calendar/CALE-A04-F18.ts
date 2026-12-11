import type { Example } from '../../lib/examples.js';
import { calendarHeatmapAggregate, calendarHeatmapLegend, calendarHeatmapLevel, calendarHeatmapLevels, calendarHeatmapThresholds } from '@warlockcode/warui';
import { choice, readout } from '../../lib/calendar-demo.js';

const source = "import { calendarHeatmapAggregate, calendarHeatmapLevel } from '@warlockcode/warui';\nconst counts = calendarHeatmapAggregate(events);\nconst level = calendarHeatmapLevel(counts.get('2025-01-01') ?? 0, [3, 6, 9]);";

export default {
  featureId: "CALE-A04-F18",
  title: "Heatmap / Density Rendering",
  description: "Per-day event counts turned into density levels.",
  expectedBehavior: "Each day gets a level 0-4 from its event count; days without events stay at level 0.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarHeatmapAggregate",
      description: "Counts events per ISO day, spanning multi-day events.",
      type: "(events) => Map<string, number>",
    },
    {
      kind: "Function",
      name: "calendarHeatmapLevel",
      description: "Level of a value for ascending thresholds.",
      type: "(value, thresholds) => number",
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const out = doc.createElement('pre');
    out.setAttribute('aria-label', 'Result');
    const events = Array.from({ length: 40 }, (_, i) => ({ start: new Date(2025, 0, 1 + ((i * 7) % 14), 9) }));
    const counts = calendarHeatmapAggregate(events);
    out.textContent = [...counts].sort().map(([day, n]) => `${day}: ${n} -> level ${calendarHeatmapLevel(n, [2, 4, 6])}`).join('\n');
    target.append(out);
  },
} satisfies Example;
