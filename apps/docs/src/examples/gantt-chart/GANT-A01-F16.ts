import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F16',
  title: 'Responsive breakpoints',
  description:
    'Another layout while the chart is narrow, and the old one back when it grows.',
  expectedBehavior:
    'Narrow the container below the breakpoint: the action runs once. Widen it: your layout comes back.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'breakpoint',
      label: 'Breakpoint (px)',
      type: 'number',
      default: 800,
    },
    {
      name: 'action',
      label: 'Action',
      type: 'select',
      default: 'collapseGrid',
      options: ['collapseGrid', 'collapseTimeline', 'grid', 'none'].map(
        (value) => ({ value, label: value }),
      ),
    },
    {
      name: 'width',
      label: 'Container width (400 to 1600)',
      type: 'number',
      default: 1000,
    },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      layout: {
        collapsible: true,
        responsiveBreakpoints: [
          {
            width: Number(values['breakpoint']),
            action: values['action'] as 'grid',
            name: 'narrow',
          },
        ],
      },
    });
    const log = addStatus(chart);
    chart.onBreakpointChange = ({ previous, current }) => {
      log.textContent = `Breakpoint: ${previous || 'wide'} to ${current || 'wide'}`;
    };
    addButton(chart, 'Change the width', () => {
      chart.style.inlineSize = chart.style.inlineSize
        ? ''
        : `${Number(values['width']) - 300}px`;
    });
    chart.style.maxInlineSize = `${Number(values['width'])}px`;
  },
};

export default example;
