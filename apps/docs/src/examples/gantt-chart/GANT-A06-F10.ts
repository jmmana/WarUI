import type { Example } from '../../lib/examples.js';
import {
  createLargePlan,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A06-F10',
  title: 'Highlight under the pointer',
  description:
    'With `linkHoverHighlight` the link under the pointer, or the task, stands out with what it joins; `dimUnrelatedLinks` fades the rest and `linkTooltip` words the tooltip.',
  expectedBehavior:
    'Point at a link: its ends are outlined and a tooltip names them. Point at a task: incoming and outgoing links differ.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'hover',
      label: 'Highlight on hover',
      type: 'checkbox',
      default: true,
    },
    { name: 'dim', label: 'Dim unrelated', type: 'checkbox', default: true },
    { name: 'tip', label: 'Tooltip', type: 'checkbox', default: true },
  ],
  sources: ganttChartSources(' link-hover-highlight', ['onLinkHover']),
  async render(target, values) {
    const plan = createLargePlan(30);
    for (let at = 12; at < 30; at += 3)
      plan.dependencies.push({ from: `t${at - 11}`, to: `t${at}` });
    await renderGanttChart(target, {
      ...plan,
      today: '2027-03-01',
      linkHoverHighlight: values['hover'] !== false,
      dimUnrelatedLinks: values['dim'] !== false,
      ...(values['tip'] === false ? { linkTooltip: false as const } : {}),
    });
  },
};

export default example;
