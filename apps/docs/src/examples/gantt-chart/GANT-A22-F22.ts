import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A22-F22',
  title: 'Forced colors and high contrast',
  description:
    'In forced colors bars keep a border, progress uses Highlight and nothing depends on a picture behind. To try it in Chrome or Edge: DevTools, More tools, Rendering, Emulate CSS media feature forced-colors.',
  expectedBehavior:
    'The high contrast theme uses only system colours, so it follows the light or dark scheme. Progress stays visible as a fill or, outlined, as a thick lower edge.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'highContrast',
      label: 'High contrast theme',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'scheme',
      label: 'System colour scheme',
      type: 'select',
      default: 'light',
      options: ['light', 'dark'].map((value) => ({ value, label: value })),
    },
    {
      name: 'strategy',
      label: 'Forced colors strategy',
      type: 'select',
      default: 'system',
      options: ['system', 'outline-only'].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  sources: ganttChartSources('', ['theme', 'criticalPath']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      criticalPath: true,
      theme: {
        highContrast: values['highContrast'] === true,
        forcedColorsStrategy: values['strategy'] as 'system',
      },
    });
    chart.style.colorScheme = String(values['scheme']);
  },
};

export default example;
