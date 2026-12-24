import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A06-F25',
  title: 'Links from code',
  description:
    '`addLink()`, `updateLink()`, `removeLink()`, `getLinks()`, `getLinksForTask()` and `batchLinks()`, with `onBeforeLinkAdd` to refuse or change a link and `onLinkAdd` to save it.',
  expectedBehavior:
    'Each button changes the chart and writes what happened. A save that fails is taken back with `undo()`.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'fail',
      label: 'The server refuses',
      type: 'checkbox',
      default: false,
    },
    { name: 'batch', label: 'Batch mode', type: 'checkbox', default: true },
  ],
  sources: ganttChartSources(''),
  async render(target, values) {
    const chart = await renderGanttChart(target);
    const status = addStatus(chart, 'No calls yet');
    const say = (text: string) => (status.textContent = text);
    chart.onLinkAdd = (link) => {
      say(`Saving ${link.source} to ${link.target}…`);
      setTimeout(() => {
        if (!values['fail']) return say('Saved');
        chart.undo();
        say('Refused by the server: undone');
      }, 800);
    };
    addButton(chart, 'Links of Design', () => {
      const { incoming, outgoing } = chart.getLinksForTask('design');
      say(`In: ${incoming.length}, out: ${outgoing.length}`);
    });
    addButton(chart, 'Add two links', () => {
      const add = () => {
        chart.addLink({ source: 'docs', target: 'test' });
        chart.addLink({ source: 'docs', target: 'release' });
      };
      // One drawing and one step of history, or two of each.
      if (values['batch'] === false) add();
      else chart.batchLinks(add);
    });
    addButton(chart, 'Add a link', () =>
      chart.addLink({ source: 'ui', target: 'release' }),
    );
  },
};

export default example;
