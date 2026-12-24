import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A22-F24',
  title: 'Reduced motion',
  description:
    'With a duration, bars and rows move, dates scroll smoothly and the today line pulses. Asking the system for less motion turns all of it off at once. The value "never" ignores that wish: use it only when your user asks.',
  expectedBehavior:
    'With reduced motion every change is instant and the today line is still. The line under the chart reports each change of the system setting.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'reducedMotion',
      label: 'Reduced motion',
      type: 'select',
      default: 'auto',
      options: ['auto', 'always', 'never'].map((value) => ({
        value,
        label: value,
      })),
    },
    {
      name: 'duration',
      label: 'Duration (ms)',
      type: 'number',
      default: 300,
    },
  ],
  sources: ganttChartSources('', ['a11y', 'animation']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      a11y: { reducedMotion: values['reducedMotion'] as 'auto' },
      animation: { duration: Number(values['duration']) },
    });
    const status = addStatus(chart);
    chart.onMotionPreferenceChange = ({ reducedMotion }) => {
      status.textContent = `Reduced motion: ${reducedMotion ? 'on' : 'off'}`;
    };
    addButton(chart, 'Go to today', () => chart.scrollToToday());
    addButton(chart, 'Collapse all', () => chart.collapseAll());
    addButton(chart, 'Expand all', () => chart.expandAll());
  },
};

export default example;
