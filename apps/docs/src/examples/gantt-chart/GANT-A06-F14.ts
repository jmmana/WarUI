import type { Example } from '../../lib/examples.js';
import {
  GANTT_LINKS,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A06-F14',
  title: 'Link styles',
  description:
    'Each connector has the class `war-gantt-link--fs` (or `ss`, `ff`, `sf`). Colour, width and dashes come from CSS variables, `linkClass` adds classes and `style` on a link styles one. In forced colours the system colours win.',
  expectedBehavior:
    'Start-to-start links take their own colour. External links are dashed, so colour is not the only sign.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'dash',
      label: 'Dash external links',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'colour',
      label: 'Start-to-start colour',
      type: 'select',
      options: ['primary', 'success', 'danger'].map((value) => ({
        value,
        label: value,
      })),
      default: 'success',
    },
  ],
  sources: ganttChartSources('', ['linkClass']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      dependencies: GANTT_LINKS.map((link) =>
        link.to === 'test' ? { ...link, style: 'stroke-width: 3' } : link,
      ),
      linkClass: (link) => (link.target === 'test' ? 'external' : undefined),
    });
    const colour = String(values['colour'] ?? 'success');
    chart.style.setProperty(
      '--war-gantt-link-ss-color',
      `var(--war-color-${colour})`,
    );
    const sheet = chart.ownerDocument.createElement('style');
    sheet.textContent =
      values['dash'] === false
        ? ''
        : 'war-gantt-chart::part(external) { stroke-dasharray: 6 4; }';
    chart.before(sheet);
  },
};

export default example;
