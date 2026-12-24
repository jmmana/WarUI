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
  featureId: 'GANT-A06-F24',
  title: 'Undo and redo of links',
  description:
    'A link added, changed or removed, with the dates it moved, is one step of `undo()` and `redo()`, or Ctrl or Cmd with Z.',
  expectedBehavior:
    'Deleting a link and undoing brings it back with its id and lag; a new change empties redo.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    { name: 'history', label: 'History', type: 'checkbox', default: true },
  ],
  sources: ganttChartSources(' auto-schedule'),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      dependencies: LINKS,
      autoSchedule: true,
      undoRedo: values['history'] !== false,
    });
    const status = addStatus(chart, 'Undo: no, redo: no');
    chart.onHistoryChange = ({ canUndo, canRedo }) => {
      const say = (can: boolean) => (can ? 'yes' : 'no');
      status.textContent = `Undo: ${say(canUndo)}, redo: ${say(canRedo)}`;
    };
    addButton(chart, 'Redo', () => chart.redo());
    addButton(chart, 'Undo', () => chart.undo());
    addButton(chart, 'Delete the second link', () => chart.removeLink('l2'));
  },
};

export default example;
