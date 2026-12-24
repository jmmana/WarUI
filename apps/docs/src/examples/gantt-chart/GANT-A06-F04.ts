import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A06-F04',
  title: 'Calendar-aware lag',
  description:
    'A lag counts working days, or every day with `lagMode: "elapsed"` on the link or `defaultLagMode` on the chart. `calendar` gives the days off and the holidays.',
  expectedBehavior:
    'Design ends on a Friday. With a working lag of 2 the successor starts on Wednesday; elapsed, on Monday; a holiday on Monday moves both.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'Lag mode',
      type: 'select',
      options: ['working', 'elapsed'].map((value) => ({
        value,
        label: value,
      })),
      default: 'working',
    },
    { name: 'holiday', label: 'Monday off', type: 'checkbox', default: false },
    { name: 'lag', label: 'Lag', type: 'number', default: 2 },
  ],
  sources: ganttChartSources(' show-lag-labels', ['calendar']),
  async render(target, values) {
    await renderGanttChart(target, {
      tasks: [
        { id: 'design', name: 'Design', start: '2027-03-01', duration: 5 },
        { id: 'build', name: 'Build', start: '2027-03-06', duration: 3 },
      ],
      dependencies: [
        { from: 'design', to: 'build', lag: Number(values['lag'] ?? 2) },
      ],
      calendar: {
        nonWorkingDays: [0, 6],
        holidays: values['holiday'] === true ? ['2027-03-08'] : [],
      },
      defaultLagMode: values['mode'] === 'elapsed' ? 'elapsed' : 'working',
      showLagLabels: true,
      autoSchedule: true,
    });
  },
};

export default example;
