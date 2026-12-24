import type { WarGanttChart } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const options = (...values: string[]) =>
  values.map((value) => ({ value, label: value }));

const example: Example = {
  featureId: 'GANT-A23-F15',
  title: 'Right-to-left mirroring',
  description:
    'With `direction` or a `dir` on the page, the table moves to the right and time runs to the left.',
  expectedBehavior:
    'Outline marks and arrow buttons turn round; arrow keys and dragging follow the screen.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'direction',
      label: 'Direction',
      type: 'select',
      default: 'auto',
      options: options('auto', 'ltr', 'rtl'),
    },
    {
      name: 'page',
      label: 'dir="rtl" on the page',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'en',
      options: options('en', 'ar', 'he', 'fa', 'ur'),
    },
  ],
  sources: ganttChartSources(' direction="auto" dir="rtl"'),
  async render(target, values) {
    target.dir = values['page'] ? 'rtl' : 'ltr';
    const chart = await renderGanttChart(target, {
      direction: values['direction'] as WarGanttChart['direction'],
      lang: String(values['locale']),
    });
    const status = addStatus(chart);
    chart.addEventListener('war-direction-change', (event) => {
      const { direction } = (event as CustomEvent<{ direction: string }>)
        .detail;
      status.textContent = `Direction: ${direction}`;
    });
  },
};

export default example;
