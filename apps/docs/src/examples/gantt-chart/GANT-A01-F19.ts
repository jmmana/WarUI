import type { Example } from '../../lib/examples.js';
import {
  createLargePlan,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F19',
  title: 'Wheel and touch',
  description: 'What a wheel, a trackpad or a finger scrolls.',
  expectedBehavior:
    'Up and down moves both panes, sideways only the one under the pointer. With contain, the page stays still at the ends.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'chaining',
      label: 'scrollChaining',
      type: 'select',
      default: 'contain',
      options: ['contain', 'auto'].map((value) => ({ value, label: value })),
    },
    {
      name: 'lock',
      label: 'Axis lock for touch',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'shift',
      label: 'Shift with the wheel goes sideways',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    await renderGanttChart(target, {
      ...createLargePlan(60),
      layout: {
        scrollChaining: values['chaining'] as 'contain',
        touchPanAxisLock: Boolean(values['lock']),
        wheelBehavior: { shiftWheelHorizontal: Boolean(values['shift']) },
      },
    });
  },
};

export default example;
