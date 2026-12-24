import type { Example } from '../../lib/examples.js';
import {
  GANTT_LINKS,
  addButton,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A06-F11',
  title: 'Keyboard linking',
  description:
    'Focus a bar and press L, move to the successor and press Enter. S and F choose the ends, 1 to 4 the type, Escape leaves. Alt with up or down walks the links of the task; Delete removes the one reached. `linkKeyBindings` changes the keys and `focusLink(id)` goes to a link from code.',
  expectedBehavior:
    'Every step is announced. With "Use K and N" on, K starts a link and N walks them.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'own', label: 'Use K and N', type: 'checkbox', default: false },
    {
      name: 'keys',
      label: 'Keyboard linking',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: ganttChartSources('', ['linkKeyBindings']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      dependencies: GANTT_LINKS,
      keyboardLinking: values['keys'] !== false,
      ...(values['own'] === true
        ? { linkKeyBindings: { link: 'k', next: 'n' } }
        : {}),
    });
    addButton(chart, 'Go to the link from Design to Screens', () =>
      chart.focusLink('design-ui'),
    );
  },
};

export default example;
