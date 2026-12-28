import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F05',
  title: 'Keyboard splitter',
  description: 'The splitter takes the focus and moves with the keyboard.',
  expectedBehavior:
    'Arrows move by the step; Shift with an arrow, PageUp and PageDown move by the large step; Home and End jump to the limits.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'step', label: 'Step', type: 'number', default: 10 },
    { name: 'large', label: 'Large step', type: 'number', default: 50 },
    {
      name: 'label',
      label: 'Accessible name',
      type: 'text',
      default: 'Resize task grid',
    },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      layout: {
        splitterKeyboardStep: Number(values['step']),
        splitterKeyboardLargeStep: Number(values['large']),
        splitterAriaLabel: String(values['label']),
      },
    });
    addStatus(
      chart,
      'Arrows: step. Shift+arrow, PageUp, PageDown: large step. Home, End: limits.',
    );
    addButton(chart, 'Focus the splitter', () =>
      chart.shadowRoot?.querySelector<HTMLElement>('.splitter')?.focus(),
    );
  },
};

export default example;
