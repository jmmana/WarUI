import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addStatus,
  createLargePlan,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

/** Writes the rows in the page next to the rows there are. */
function showCount(chart: HTMLElement, status: HTMLElement, total: number) {
  requestAnimationFrame(() => {
    const rows = chart.shadowRoot?.querySelectorAll(
      '[role=treegrid] [role=row][data-id]',
    ).length;
    status.textContent = `Rows in the page: ${rows} of ${total}`;
  });
}

const example: Example = {
  featureId: 'GANT-A21-F01',
  title: 'Row virtualization',
  description: 'Only the rows in view are in the page, at any number of tasks.',
  expectedBehavior:
    'The count of rows in the page stays close to what fits; without virtualization it equals the total.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'enabled',
      label: 'Row virtualization',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'size',
      label: 'Tasks',
      type: 'select',
      default: '10000',
      options: ['1000', '10000', '50000'].map((value) => ({
        value,
        label: value,
      })),
    },
    {
      name: 'rowHeight',
      label: 'Row height',
      type: 'number',
      default: 32,
      min: 24,
      max: 56,
    },
  ],
  sources: ganttChartSources(' row-height="32"', ['virtualization']),
  async render(target, values) {
    const enabled = values['enabled'] === true;
    const draw = async () => {
      const { tasks, dependencies } = createLargePlan(Number(values['size']));
      const chart = await renderGanttChart(target, {
        tasks,
        dependencies,
        rowHeight: Number(values['rowHeight']),
        virtualization: { rows: { enabled } },
      });
      const status = addStatus(chart);
      showCount(chart, status, tasks.length);
      chart.onVisibleRangeChange = () => showCount(chart, status, tasks.length);
    };
    if (enabled || values['size'] !== '50000') return draw();
    const warning = target.ownerDocument.createElement('p');
    warning.textContent =
      'Warning: 50,000 rows without virtualization can freeze the page.';
    target.replaceChildren(warning);
    addButton(warning, 'Render anyway', () => void draw());
  },
};

export default example;
