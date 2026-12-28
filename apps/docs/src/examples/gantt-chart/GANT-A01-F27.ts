import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F27',
  title: 'Layout tokens',
  description: 'CSS custom properties and density change the sizes, live.',
  expectedBehavior:
    'Each value applies at once and both panes stay level. The splitter is never under 24px to press.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'density',
      label: 'Density',
      type: 'select',
      default: 'standard',
      options: ['compact', 'standard', 'comfortable'].map((value) => ({
        value,
        label: value,
      })),
    },
    { name: 'width', label: 'Splitter width (px)', type: 'number', default: 1 },
    {
      name: 'hit',
      label: 'Splitter hit area (px)',
      type: 'number',
      default: 24,
    },
    {
      name: 'tier',
      label: 'Header tier height (px, 0 is the density)',
      type: 'number',
      default: 0,
    },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      layout: { density: values['density'] as 'compact' },
    });
    const set = (name: string, value: unknown) => {
      if (Number(value) > 0)
        chart.style.setProperty(`--war-gantt-${name}`, `${Number(value)}px`);
    };
    set('splitter-width', values['width']);
    set('splitter-hit-area', values['hit']);
    set('header-tier-height', values['tier']);
  },
};

export default example;
