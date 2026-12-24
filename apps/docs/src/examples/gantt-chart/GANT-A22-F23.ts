import type { WarGanttTask } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  GANTT_LINKS,
  GANTT_TASKS,
  ganttChartSources,
  renderGanttChart,
} from '../../lib/gantt-chart-example.js';

const STATUSES = ['on-track', 'at-risk', 'late'];

// "Design" starts on the day "Scope" still works: one scheduling conflict.
const TASKS: WarGanttTask[] = GANTT_TASKS.map((task, i) => {
  if (!task.start) return task;
  const status = STATUSES[i % STATUSES.length]!;
  const start = task.id === 'design' ? '2027-03-08' : task.start;
  return { ...task, start, status };
});

/** How colours reach an eye that misses some, as matrices of red to blue. */
const VISIONS: Readonly<Record<string, string>> = {
  protanopia: '.57 .43 0 0 0 .56 .44 0 0 0 0 .24 .76 0 0 0 0 0 1 0',
  deuteranopia: '.63 .38 0 0 0 .7 .3 0 0 0 0 .3 .7 0 0 0 0 0 1 0',
  tritanopia: '.95 .05 0 0 0 0 .43 .57 0 0 0 .48 .53 0 0 0 0 0 1 0',
  achromatopsia: '.3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0',
};

/** Puts the filter of a simulation next to the chart and applies it. */
function applyVision(chart: HTMLElement, vision: string): void {
  const matrix = VISIONS[vision];
  if (!matrix) return;
  const id = `vision-${vision}`;
  chart.insertAdjacentHTML(
    'afterend',
    `<svg width="0" height="0" aria-hidden="true"><filter id="${id}"><feColorMatrix type="matrix" values="${matrix}"/></filter></svg>`,
  );
  chart.style.filter = `url(#${id})`;
}

const example: Example = {
  featureId: 'GANT-A22-F23',
  title: 'Signs besides colour',
  description:
    'Every status has a pattern, an icon and a name; critical bars have a double border, conflicts a dashed one, and the selected row a check mark, and a category is written after its bar. The legend says what each means. Choose a simulation to check it; Chrome and Edge also have one in DevTools, Rendering.',
  expectedBehavior:
    'In grey every state can still be told apart. "Design" starts too early for its link from "Scope", so it shows a conflict.',
  element: 'war-gantt-chart',
  status: 'stable',
  controls: [
    {
      name: 'vision',
      label: 'Colour blindness simulation',
      type: 'select',
      default: 'none',
      options: ['none', ...Object.keys(VISIONS)].map((value) => ({
        value,
        label: value,
      })),
    },
    { name: 'patterns', label: 'Patterns', type: 'checkbox', default: true },
    { name: 'icons', label: 'Icons', type: 'checkbox', default: true },
    {
      name: 'statusText',
      label: 'Status as text',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: ganttChartSources('', ['theme', 'a11y', 'legend']),
  async render(target, values) {
    const chart = await renderGanttChart(target, {
      tasks: TASKS,
      dependencies: GANTT_LINKS,
      criticalPath: true,
      showBaseline: true,
      legend: { visible: true },
      theme: {
        statusPatterns: values['patterns'] === true,
        statusIcons: values['icons'] === true,
      },
      a11y: { showStatusText: values['statusText'] === true },
    });
    applyVision(chart, String(values['vision']));
    chart.style.setProperty('--war-gantt-height', '480px');
  },
};

export default example;
