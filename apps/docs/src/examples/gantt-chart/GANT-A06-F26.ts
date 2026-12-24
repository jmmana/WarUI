import type { Example } from '../../lib/examples.js';
import {
  createLargePlan,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

/** The plan of `createLargePlan` with two links for each task. */
function createLinkedPlan(count: number) {
  const plan = createLargePlan(count);
  for (const back of [2, 10, 11])
    for (let at = back; at < count; at++) {
      if (plan.dependencies.length >= count * 2) break;
      plan.dependencies.push({ from: `t${at - back}`, to: `t${at}` });
    }
  return plan;
}

const toOptions = (values: string[]) =>
  values.map((value) => ({ value, label: value }));

const example: Example = {
  featureId: 'GANT-A06-F26',
  title: 'Ten thousand links',
  description:
    'With `linkRenderer="canvas"` the connectors are painted on one canvas, `linkRenderBatchSize` a frame, and `performanceMetrics` reports each painting. Hover, selection and the keys work as with SVG.',
  expectedBehavior:
    'Scroll and point at the lines: they answer at once, and the panel shows the time of each painting and the frames a second.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'count',
      label: 'Tasks',
      type: 'select',
      options: toOptions(['500', '2000', '5000']),
      default: '5000',
    },
    {
      name: 'renderer',
      label: 'Renderer',
      type: 'select',
      options: toOptions(['canvas', 'svg']),
      default: 'canvas',
    },
    {
      name: 'routing',
      label: 'Routing style',
      type: 'select',
      options: toOptions(['orthogonal', 'straight', 'curved']),
      default: 'orthogonal',
    },
    { name: 'metrics', label: 'Metrics', type: 'checkbox', default: true },
  ],
  sources: ganttChartSources(' link-renderer="canvas" link-hover-highlight'),
  async render(target, values) {
    const panel = target.ownerDocument.createElement('output');
    panel.hidden = values['metrics'] === false;
    let painted = 'waiting';
    let rate = 0;
    const chart = await renderGanttChart(target, {
      ...createLinkedPlan(Number(values['count'] ?? 5000)),
      today: '2027-03-01',
      linkRenderer: values['renderer'] === 'svg' ? 'svg' : 'canvas',
      linkRouting: (values['routing'] ?? 'orthogonal') as 'orthogonal',
      linkHoverHighlight: true,
      performanceMetrics: ({ renderMs, drawn, total }) => {
        painted = `${drawn} of ${total} links in ${renderMs.toFixed(0)} ms`;
      },
    });
    target.append(panel);
    let frames = 0;
    let since = performance.now();
    const count = (now: number): void => {
      if (!chart.isConnected) return;
      frames++;
      if (now - since >= 500) {
        rate = Math.round((frames * 1000) / (now - since));
        [frames, since] = [0, now];
        panel.textContent = `${painted}, ${rate} frames a second`;
      }
      requestAnimationFrame(count);
    };
    requestAnimationFrame(count);
  },
};

export default example;
