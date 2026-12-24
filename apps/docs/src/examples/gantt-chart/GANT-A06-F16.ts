import type { Example } from '../../lib/examples.js';
import {
  GANTT_LINKS,
  addButton,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A06-F16',
  title: 'Loop report',
  description:
    '`validateDependencies()` lists every loop, 100 at most, and marks its links; `onDependencyIssues` tells them as the data arrives. `cycleLinkClass` adds a class of yours, which "Highlight issues" uses to thicken them; the warning dashes of a loop stay either way.',
  expectedBehavior:
    'Two loops are listed and drawn as warnings. A button selects the first link of its loop; "Fix the loops" clears the warnings.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'auto', label: 'Check on load', type: 'checkbox', default: true },
    {
      name: 'highlight',
      label: 'Highlight issues',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: ganttChartSources('', ['onDependencyIssues']),
  async render(target, values) {
    const loops = [
      { from: 'scope', to: 'interviews' },
      { from: 'test', to: 'api' },
    ];
    const list = target.ownerDocument.createElement('ul');
    list.setAttribute('aria-label', 'Dependency loops');
    const show = ({ cycles }: { cycles: { linkIds: string[] }[] }) => {
      list.replaceChildren(
        ...cycles.map(({ linkIds }) => {
          const item = target.ownerDocument.createElement('li');
          addButton(item, linkIds.join(', '), () =>
            chart.selectLink(linkIds[0]!),
          );
          return item;
        }),
      );
    };
    const chart = await renderGanttChart(target, {
      dependencies: [...GANTT_LINKS, ...loops],
      cycleLinkClass: values['highlight'] === false ? undefined : 'issue',
      ...(values['auto'] === false ? {} : { onDependencyIssues: show }),
    });
    chart.after(list);
    const sheet = chart.ownerDocument.createElement('style');
    sheet.textContent = 'war-gantt-chart::part(issue) { stroke-width: 4; }';
    chart.before(sheet);
    addButton(chart, 'Check the dependencies', () =>
      show(chart.validateDependencies()),
    );
    addButton(chart, 'Fix the loops', () => (chart.dependencies = GANTT_LINKS));
  },
};

export default example;
