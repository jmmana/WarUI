import type { Example } from '../../lib/examples.js';
import {
  createLargePlan,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A06-F22',
  title: 'Dependency chains',
  description:
    '`highlightChain` lights up everything the selected task depends on, or that depends on it, `chainDepth` links away at most; `getDependencyChain(id)` lists it.',
  expectedBehavior:
    'The last task of the first phase is selected: its chain stands out and the rest fades. Choosing another task moves it.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'direction',
      label: 'Direction',
      type: 'select',
      options: ['upstream', 'downstream', 'both', 'none'].map((value) => ({
        value,
        label: value,
      })),
      default: 'upstream',
    },
    {
      name: 'depth',
      label: 'Depth',
      type: 'select',
      options: ['all', '1', '3', '0'].map((value) => ({ value, label: value })),
      default: 'all',
    },
    { name: 'dim', label: 'Dim the rest', type: 'checkbox', default: true },
  ],
  sources: ganttChartSources(' highlight-chain="upstream"'),
  async render(target, values) {
    const plan = createLargePlan(40);
    for (let at = 10; at < 40; at += 10)
      plan.dependencies.push({ from: `t${at - 1}`, to: `t${at + 5}` });
    const depth = String(values['depth'] ?? 'all');
    const chart = await renderGanttChart(target, {
      ...plan,
      today: '2027-03-01',
      highlightChain: String(values['direction'] ?? 'upstream') as 'upstream',
      dimUnrelatedLinks: values['dim'] !== false,
      ...(depth === 'all' ? {} : { chainDepth: Number(depth) }),
    });
    chart.selectedId = 't9';
  },
};

export default example;
