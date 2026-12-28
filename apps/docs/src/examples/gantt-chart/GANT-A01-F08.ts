import type { Example } from '../../lib/examples.js';
import {
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F08',
  title: 'Header height',
  description:
    'The table header and the time header always have the same height.',
  expectedBehavior:
    'Change the time rows, the column groups or the fixed height: the first rows stay level. The measured heights are written under the chart.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'tiers', label: 'Time rows (1 to 4)', type: 'number', default: 2 },
    {
      name: 'groups',
      label: 'Group the columns',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'height',
      label: 'Fixed height (0 is automatic)',
      type: 'number',
      default: 0,
    },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      columns: [
        { field: 'name', width: 200 },
        { field: 'start', group: 'Dates', width: 110 },
        { field: 'end', group: 'Dates', width: 110 },
      ],
      layout: {
        timelineHeaderTiers: Number(values['tiers']),
        gridHeaderRows: values['groups'] ? 2 : 1,
        headerHeight: Number(values['height']) || undefined,
      },
    });
    const log = addStatus(chart);
    chart.onHeaderLayout = ({ gridHeight, timelineHeight }) => {
      log.textContent = `Headers: ${gridHeight}px and ${timelineHeight}px`;
    };
  },
};

export default example;
