import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addStatus,
  GANTT_LINKS,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const LINKS = GANTT_LINKS.map((link, i) => ({ ...link, id: `l${i + 1}` }));

const example: Example = {
  featureId: 'GANT-A06-F09',
  title: 'Delete links',
  description:
    'Select a link and press Delete or Backspace, use its menu, or call `removeLink(id)`. `onBeforeLinkRemove` may refuse; `confirmLinkDelete` asks first.',
  expectedBehavior:
    'The link goes and is logged. The first link is protected and stays.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'confirm', label: 'Ask first', type: 'checkbox', default: false },
    { name: 'menu', label: 'Link menu', type: 'checkbox', default: true },
  ],
  sources: ganttChartSources(' link-context-menu'),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      dependencies: LINKS,
      confirmLinkDelete: values['confirm'] === true,
      linkContextMenu: values['menu'] !== false,
      onBeforeLinkRemove: (link) => link.id !== 'l1',
    });
    const status = addStatus(chart, 'Removed: nothing yet');
    chart.onLinkRemove = (link) => {
      status.textContent = `Removed: ${link.source} to ${link.target}`;
    };
    addButton(chart, 'Put the links back', () => (chart.dependencies = LINKS));
    addButton(chart, 'Remove the second link', () => chart.removeLink('l2'));
  },
};

export default example;
