import type { Example } from '../../lib/examples.js';
import {
  addButton,
  createLargePlan,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A06-F18',
  title: 'Links to rows off screen',
  description:
    'A connector is drawn while any part of it is in view. With `offscreenLinkIndicators` a button at the edge stands for the end that is scrolled away; it, or `scrollToLinkEndpoint(id, end)`, goes there. A press on the button always jumps: the chart has no setting that turns that off.',
  expectedBehavior:
    'Scroll down: arrows at the top lead back to the predecessors. Pressing one scrolls to the task and focuses it.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'marks', label: 'Edge buttons', type: 'checkbox', default: true },
    {
      name: 'rows',
      label: 'Tasks',
      type: 'select',
      options: ['200', '2000'].map((value) => ({ value, label: value })),
      default: '2000',
    },
  ],
  sources: ganttChartSources(' offscreen-link-indicators'),
  async render(target, values) {
    const plan = createLargePlan(Number(values['rows'] ?? 2000));
    // Long links: each phase waits for the first task, far above.
    for (let at = 40; at < Number(values['rows'] ?? 2000); at += 40)
      plan.dependencies.push({ from: 't0', to: `t${at}` });
    const chart = await renderGanttChart(target, {
      ...plan,
      today: '2027-03-01',
      offscreenLinkIndicators: values['marks'] !== false,
    });
    addButton(chart, 'Go to where t0 to t80 ends', () =>
      chart.scrollToLinkEndpoint('t0-t80'),
    );
  },
};

export default example;
