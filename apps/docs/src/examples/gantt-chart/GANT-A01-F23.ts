import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addStatus,
  createLargePlan,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F23',
  title: 'Layout state',
  description:
    'Save the splitter, the collapsed pane, the mode and the scroll, and restore them.',
  expectedBehavior:
    'Save, change the layout and restore. With storage on, the layout comes back when the example is drawn again. Nothing is stored while it is off.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'persist',
      label: 'Keep in localStorage',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      ...createLargePlan(60),
      layout: {
        collapsible: true,
        persistLayout: Boolean(values['persist']),
        persistKey: 'war-gantt-example',
      },
    });
    const log = addStatus(chart);
    let saved = chart.getLayoutState();
    addButton(chart, 'Clear stored state', () =>
      localStorage.removeItem('war-gantt-example'),
    );
    addButton(chart, 'Restore state', () => void chart.setLayoutState(saved));
    addButton(chart, 'Save state', () => {
      saved = chart.getLayoutState();
      log.textContent = JSON.stringify(saved);
    });
  },
};

export default example;
