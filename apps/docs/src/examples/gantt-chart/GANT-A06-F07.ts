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
  featureId: 'GANT-A06-F07',
  title: 'Select a link',
  description:
    'A press on a connector selects it; `selectLink()` does the same from code and scrolls to it. One link is selected at a time.',
  expectedBehavior:
    'The line under the chart names the selected link; pressing elsewhere or Escape clears it.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'selection',
      label: 'Link selection',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'pick',
      label: 'Select link by id',
      type: 'select',
      default: 'none',
      options: ['none', ...LINKS.map((link) => link.id)].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  sources: ganttChartSources(''),
  async render(target, values) {
    let text = 'Selected: none';
    let status: HTMLElement | undefined;
    const say = (next: string) => {
      text = next;
      if (status) status.textContent = text;
    };
    const chart = await renderGanttChart(
      target,
      {
        dependencies: LINKS,
        linkSelection: values['selection'] !== false,
        onLinkSelect: ({ source, target, type, lag }) =>
          say(
            `Selected: ${source} to ${target}, type ${String(type ?? 'FS')}, lag ${lag ?? 0}`,
          ),
        onLinkDeselect: () => say('Selected: none'),
      },
      (element) =>
        element.addEventListener(
          'war-ready',
          () => {
            const pick = String(values['pick'] ?? 'none');
            if (pick !== 'none') element.selectLink(pick);
          },
          { once: true },
        ),
    );
    status = addStatus(chart, text);
    addButton(chart, 'Clear selection', () => chart.selectLink(''));
  },
};

export default example;
