import type { Example } from '../../lib/examples.js';
import {
  GANTT_LINKS,
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const example: Example = {
  featureId: 'GANT-A06-F06',
  title: 'Drop target validation',
  description:
    'While a link is drawn, by dragging or with keys, the target is marked and a refusal says why. Repeated links, a task to itself and loops are always refused (the chart has no setting that allows duplicates); `validateLink` adds your rule and `linkValidationMessage` words it.',
  expectedBehavior:
    'Dragging from a bar, a valid target gets a solid outline and a refused one a dashed outline with the reason. Nothing may wait for Testing.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'rule', label: 'Custom rule', type: 'checkbox', default: true },
  ],
  sources: ganttChartSources('', ['validateLink', 'onLinkValidate']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      dependencies: GANTT_LINKS,
      ...(values['rule'] === false
        ? {}
        : {
            validateLink: (_from, to) =>
              to.id !== 'test' || 'Testing is locked',
          }),
    });
    const status = addStatus(chart, 'Checked: nothing yet');
    chart.onLinkValidate = ({ link, valid, reason }) => {
      status.textContent = `${link.source} to ${link.target}: ${valid ? 'accepted' : reason}`;
    };
  },
};

export default example;
