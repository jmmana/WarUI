import type { Example } from '../../lib/examples.js';
import {
  GANTT_LINKS,
  addButton,
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const LINKS = GANTT_LINKS.map((link, i) => ({ ...link, id: `l${i + 1}` }));

const example: Example = {
  featureId: 'GANT-A06-F08',
  title: 'Editing a link',
  description:
    'A double click on a link, or Enter with one selected, opens a form for its type, lag and unit; `openLinkEditor(id)` opens it from code. `onBeforeLinkUpdate` can refuse the change.',
  expectedBehavior:
    'Saving redraws the link and says what it was and what it is. Cancel or Escape leaves it alone.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'Editor',
      type: 'select',
      options: ['popover', 'dialog', 'none'].map((value) => ({
        value,
        label: value,
      })),
      default: 'popover',
    },
    { name: 'readOnly', label: 'Read-only', type: 'checkbox', default: false },
  ],
  sources: ganttChartSources('', ['onLinkUpdate']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      dependencies: LINKS,
      linkEditor: String(values['mode'] ?? 'popover') as 'popover',
      readOnlyLinks: values['readOnly'] === true,
      showLagLabels: true,
    });
    const status = addStatus(chart, 'Double-click a link.');
    chart.onLinkUpdate = ({ old, new: next }) => {
      status.textContent = `${old.type ?? 'FS'} ${old.lag ?? 0} became ${next.type ?? 'FS'} ${next.lag ?? 0}`;
    };
    addButton(chart, 'Edit the first link', () => chart.openLinkEditor('l1'));
  },
};

export default example;
