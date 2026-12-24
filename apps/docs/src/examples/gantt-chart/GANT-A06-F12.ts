import type { Example } from '../../lib/examples.js';
import {
  GANTT_LINKS,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A06-F12',
  title: 'Connector routing',
  description:
    '`linkRouting` draws elbows, straight lines or curves; `linkCornerRadius`, `linkArrowSize` and `linkStubLength` set their sizes. A link that goes back in time runs between the rows.',
  expectedBehavior:
    'The connectors are drawn again at once. A radius of 0 gives sharp corners and arrows point into their bar.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'routing',
      label: 'Routing',
      type: 'select',
      options: ['orthogonal', 'straight', 'curved'].map((value) => ({
        value,
        label: value,
      })),
      default: 'orthogonal',
    },
    { name: 'radius', label: 'Corner radius', type: 'number', default: 4 },
    { name: 'arrow', label: 'Arrow size', type: 'number', default: 6 },
    { name: 'stub', label: 'Stub length', type: 'number', default: 10 },
  ],
  sources: ganttChartSources(' link-routing="curved"'),
  async render(target, values) {
    await renderGanttChart(target, {
      // The last link goes back: Testing asks the milestone to start it.
      dependencies: [
        ...GANTT_LINKS.slice(0, -1),
        { from: 'release', to: 'docs' },
      ],
      linkRouting: String(values['routing'] ?? 'orthogonal') as 'orthogonal',
      linkCornerRadius: Number(values['radius'] ?? 4),
      linkArrowSize: Number(values['arrow'] ?? 6),
      linkStubLength: Number(values['stub'] ?? 10),
    });
  },
};

export default example;
