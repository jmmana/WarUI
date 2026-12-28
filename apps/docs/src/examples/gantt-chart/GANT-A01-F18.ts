import type { Example } from '../../lib/examples.js';
import {
  addStatus,
  createLargePlan,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F18',
  title: 'Scrollbar gutter',
  description:
    'Both panes keep the same height whichever of them scrolls sideways.',
  expectedBehavior:
    'The last row is in view and level in both panes. The measured scrollbar size is written under the chart.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'table',
      label: 'Table overflows',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'lane',
      label: 'Timeline overflows',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'overlay',
      label: 'Simulate overlay scrollbars',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'gutter',
      label: 'scrollbarGutter',
      type: 'select',
      default: 'auto',
      options: ['auto', 'stable'].map((value) => ({ value, label: value })),
    },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      ...createLargePlan(30),
      splitterPosition: values['table'] ? 220 : 700,
      splitterUnit: 'px',
      columns: values['table']
        ? [{ field: 'name' }, { field: 'start' }, { field: 'end' }]
        : [{ field: 'name' }],
      timelineRange: values['lane']
        ? undefined
        : { start: '2027-03-01', end: '2027-03-12' },
      layout: { scrollbarGutter: values['gutter'] as 'auto' },
    });
    if (values['overlay']) {
      // Scrollbars that take no room, as on a phone.
      const style = document.createElement('style');
      style.textContent = '* { scrollbar-width: none }';
      chart.shadowRoot!.append(style);
    }
    const log = addStatus(chart);
    chart.onScrollbarMeasure = ({ width, height }) => {
      log.textContent = `Scrollbar: ${width}px wide, ${height}px high`;
    };
  },
};

export default example;
