import type { Example } from '../../lib/examples.js';
import { calendarHeatmapAggregate, calendarHeatmapLegend, calendarHeatmapLevel, calendarHeatmapLevels, calendarHeatmapThresholds } from '@warlockcode/warui';
import { choice, readout } from '../../lib/calendar-demo.js';

const source = "import { calendarHeatmapLegend, calendarHeatmapThresholds } from '@warlockcode/warui';\nconst thresholds = calendarHeatmapThresholds(12, 4);\nconsole.log(calendarHeatmapLegend(thresholds));";

export default {
  featureId: "CALE-A04-F19",
  title: "Heatmap Scale, Thresholds & Legend",
  description: "Automatic or explicit thresholds and a legend that matches them.",
  expectedBehavior: "Auto thresholds divide the maximum into equal buckets; the legend labels each level range and always matches the thresholds.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: "Function",
      name: "calendarHeatmapThresholds",
      description: "Ascending thresholds for a maximum and a number of levels.",
      type: "(max, levels?) => number[]",
    },
    {
      kind: "Function",
      name: "calendarHeatmapLegend",
      description: "Legend entries (level, min, max, label).",
      type: "(thresholds) => WarCalendarHeatmapLegendItem[]",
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
    let levels = '4';
    const draw = () => {
      const t = calendarHeatmapThresholds(12, Number(levels));
      out.textContent = `thresholds ${t.join(', ')}\n${calendarHeatmapLegend(t).map((l) => `level ${l.level}: ${l.label}`).join('\n')}`;
    };
    target.append(choice(doc, 'levels', ['3', '4', '5'], levels, (v) => { levels = v; draw(); }), out);
    draw();
  },
} satisfies Example;
