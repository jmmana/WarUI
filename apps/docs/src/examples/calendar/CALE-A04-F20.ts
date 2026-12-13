import type { Example } from '../../lib/examples.js';
import { calendarHeatmapAggregate, calendarHeatmapLegend, calendarHeatmapLevel, calendarHeatmapLevels, calendarHeatmapThresholds } from '@warlockcode/warui';
import { choice } from '../../lib/calendar-demo.js';

const source = "import { calendarHeatmapAggregate, calendarHeatmapLevels } from '@warlockcode/warui';\nconst fromEvents = calendarHeatmapLevels(calendarHeatmapAggregate(events), [2, 4]);\nconst fromData = calendarHeatmapLevels({ '2025-01-01': 5 }, [2, 4]);";

export default {
  featureId: "CALE-A04-F20",
  title: "Heatmap Data Sources: Event Aggregation vs External Dataset",
  description: "Heatmap levels from aggregated events or from an external date-to-value map.",
  expectedBehavior: "Both sources produce the same level map shape, so rendering does not depend on where the numbers came from.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarHeatmapLevels",
      description: "Maps a count map or record to day levels.",
      type: "(counts, thresholds) => Map<string, number>",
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
    let source = 'events';
    const draw = () => {
      const counts = source === 'events'
        ? calendarHeatmapAggregate([{ start: new Date(2025, 0, 1, 9) }, { start: new Date(2025, 0, 1, 11) }, { start: new Date(2025, 0, 2, 9) }])
        : { '2025-01-01': 5, '2025-01-02': 1 };
      out.textContent = [...calendarHeatmapLevels(counts, [2, 4])].map(([d, l]) => `${d}: level ${l}`).join('\n');
    };
    target.append(choice(doc, 'source', ['events', 'dataset'], source, (v) => { source = v; draw(); }), out);
    draw();
  },
} satisfies Example;
