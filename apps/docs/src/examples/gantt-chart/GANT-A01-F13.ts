import type { Example } from '../../lib/examples.js';
import {
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A01-F13',
  title: 'Fill the parent',
  description: 'The chart takes the height of its parent and scrolls inside.',
  expectedBehavior:
    'The chart follows the parent. A flex child needs min-height: 0 on the way, and a parent without height is reported in development.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'height', label: 'Parent height', type: 'number', default: 450 },
    {
      name: 'parent',
      label: 'Parent layout',
      type: 'select',
      default: 'block',
      options: ['block', 'flex child', 'grid cell'].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  sources: ganttChartSources('', ['layout']),
  async render(target, values) {
    const document = target.ownerDocument;
    const box = document.createElement('div');
    box.style.cssText = `height:${Number(values['height'])}px;resize:vertical;overflow:auto`;
    const inner = document.createElement('div');
    if (values['parent'] === 'flex child') {
      box.style.display = 'flex';
      box.style.flexDirection = 'column';
      inner.style.cssText = 'flex:1;min-height:0';
    } else if (values['parent'] === 'grid cell') {
      box.style.display = 'grid';
      box.style.gridTemplateRows = 'minmax(0, 1fr)';
      inner.style.minHeight = '0';
    } else inner.style.height = '100%';
    box.append(inner);
    target.replaceChildren(box);
    await renderGanttChart(inner, { layout: { heightMode: 'fill' } });
  },
};

export default example;
