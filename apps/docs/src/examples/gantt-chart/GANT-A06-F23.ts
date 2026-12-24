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
  featureId: 'GANT-A06-F23',
  title: 'Who may change which link',
  description:
    '`canLinkFrom`, `canLinkTo`, `isLinkEditable` and `isLinkDeletable` decide per task and per link; `readOnlyLinks` stops every change, `undo()` and `redo()` of one too. `force` overrides them from code.',
  expectedBehavior:
    'Design has no connectors to drag from, and the link from Interviews cannot be deleted.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'readOnly',
      label: 'Read-only links',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: ganttChartSources(''),
  async render(target, values) {
    const locked = new Set(['design']);
    const chart = await renderGanttChart(target, {
      dependencies: LINKS,
      readOnlyLinks: values['readOnly'] === true,
      showConnectorHandles: 'always',
      canLinkFrom: (task) => !locked.has(task.id),
      isLinkDeletable: (link) => link.id !== 'l1',
      isLinkEditable: (link) => link.id !== 'l1',
    });
    const status = addStatus(
      chart,
      'Locked: links from Design, and the first link.',
    );
    addButton(chart, 'Lock selected task', () => {
      if (!chart.selectedId)
        return void (status.textContent = 'Select a task first.');
      locked.add(chart.selectedId);
      // A new function, so that the chart draws the handles again.
      chart.canLinkFrom = (task) => !locked.has(task.id);
      status.textContent = `Locked: links from ${[...locked].join(', ')}, and the first link.`;
    });
  },
};

export default example;
