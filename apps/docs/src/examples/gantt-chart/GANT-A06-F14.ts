import type { Example } from '../../lib/examples.js';
import {
  GANTT_LINKS,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

/** One colour picker for each type, under the chart. */
function addPickers(chart: HTMLElement) {
  const row = chart.ownerDocument.createElement('p');
  for (const type of ['FS', 'SS', 'FF', 'SF']) {
    const label = chart.ownerDocument.createElement('label');
    const input = chart.ownerDocument.createElement('input');
    input.type = 'color';
    input.addEventListener('input', () =>
      chart.style.setProperty(
        `--war-gantt-link-${type.toLowerCase()}-color`,
        input.value,
      ),
    );
    label.append(`${type} colour `, input);
    row.append(label, ' ');
  }
  chart.after(row);
}

const example: Example = {
  featureId: 'GANT-A06-F14',
  title: 'Link styles',
  description:
    'Each connector has the class `war-gantt-link--fs` (or `ss`, `ff`, `sf`). Colour, width and dashes come from CSS variables, `linkClass` adds classes and `style` on a link styles one. In forced colours the system colours win.',
  expectedBehavior:
    'Picking a colour repaints the links of that type. External links are dashed, so colour is not the only sign. Under high contrast the example sets no colours, and in forced colours the system ones win.',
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
      name: 'theme',
      label: 'Theme',
      type: 'select',
      options: ['light', 'dark', 'high-contrast'].map((value) => ({
        value,
        label: value,
      })),
      default: 'light',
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
    const theme = String(values['theme'] ?? 'light');
    target.setAttribute('data-war-theme', theme);
    // Under high contrast the page sets no colours of its own.
    if (theme !== 'high-contrast') addPickers(chart);
    const sheet = chart.ownerDocument.createElement('style');
    sheet.textContent =
      values['dash'] === false
        ? ''
        : 'war-gantt-chart::part(external) { stroke-dasharray: 6 4; }';
    chart.before(sheet);
  },
};

export default example;
