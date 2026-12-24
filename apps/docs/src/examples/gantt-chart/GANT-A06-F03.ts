import type { WarGanttLink, WarGanttTask } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const TASKS: WarGanttTask[] = [
  { id: 'pour', name: 'Pour concrete', start: '2027-03-01', duration: 4 },
  { id: 'frame', name: 'Frame walls', start: '2027-03-09', duration: 6 },
  { id: 'order', name: 'Order fixtures', start: '2027-03-12', duration: 3 },
  { id: 'fit', name: 'Fit fixtures', start: '2027-03-17', duration: 3 },
];

const example: Example = {
  featureId: 'GANT-A06-F03',
  title: 'Lag and lead',
  description:
    '`lag` delays the successor, or lets it start early when negative (a lead), in `lagUnit` hours, days or weeks. The chart schedules in whole working days.',
  expectedBehavior:
    'The label of the first link follows the value; with scheduling on the successor moves. Screen readers hear “3 days lag” or “2 days lead”.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'lag',
      label: 'Lag (-5 to 5)',
      type: 'number',
      default: 3,
      min: -5,
      max: 5,
    },
    {
      name: 'unit',
      label: 'Lag unit',
      type: 'select',
      default: 'day',
      options: ['hour', 'day', 'week'].map((value) => ({
        value,
        label: value,
      })),
    },
    { name: 'labels', label: 'Lag labels', type: 'checkbox', default: true },
    { name: 'auto', label: 'Scheduling', type: 'checkbox', default: false },
  ],
  sources: ganttChartSources(' show-lag-labels', ['links']),
  async render(target, values) {
    const lagUnit = values['unit'] as NonNullable<WarGanttLink['lagUnit']>;
    const links: WarGanttLink[] = [
      { source: 'pour', target: 'frame', lag: Number(values['lag']), lagUnit },
      { source: 'frame', target: 'order', lag: -2 },
      { source: 'order', target: 'fit' },
    ];
    await renderGanttChart(target, {
      tasks: TASKS,
      dependencies: [],
      links,
      showLagLabels: values['labels'] !== false,
      autoSchedule: values['auto'] === true,
    });
  },
};

export default example;
