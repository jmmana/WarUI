import type { Example } from '../../lib/examples.js';
import {
  addStatus,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

/** What the page keeps, only because the box asks for it. */
let kept: 'gantt' | 'table' = 'gantt';

const COLUMNS: Readonly<Record<string, readonly string[]>> = {
  all: [],
  dates: ['name', 'start', 'end', 'duration'],
  links: ['name', 'predecessors', 'successors', 'status'],
};

const example: Example = {
  featureId: 'GANT-A22-F26',
  title: 'Table view',
  description:
    'The same schedule as an editable tree grid. Enter, F2 or a double click edits a cell, Escape gives up, and dependency cells open a picker. Changes go through the same events and undo as the Gantt. Use it when a list reads better than a timeline.',
  expectedBehavior:
    'The toolbar switches with two pressed buttons. The task in focus and the selection stay, and every edit shows in both views. The chart keeps no choice of its own: this page does, in memory, when asked.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'allowTableMode',
      label: 'Allow table mode',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'columns',
      label: 'Table columns',
      type: 'select',
      default: 'all',
      options: Object.keys(COLUMNS).map((value) => ({ value, label: value })),
    },
    {
      name: 'remember',
      label: 'Remember view mode (host callback)',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: ganttChartSources('', ['view', 'tableView']),
  async render(target, values) {
    const remember = values['remember'] === true;
    if (!remember) kept = 'gantt';
    let status: HTMLElement | undefined;
    const chart = await renderGanttChart(target, {
      view: {
        allowTableMode: values['allowTableMode'] === true,
        mode: kept,
      },
      tableView: {
        columns: COLUMNS[String(values['columns'])]!.map((field) => ({
          field,
        })),
      },
      onViewModeChange: ({ mode }) => {
        if (remember) kept = mode;
        if (status) status.textContent = `View mode: ${mode}`;
      },
    });
    status = addStatus(chart, `View mode: ${kept}`);
  },
};

export default example;
