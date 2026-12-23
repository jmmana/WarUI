import type {
  WarGanttChart,
  WarGanttDependency,
  WarGanttTask,
} from '@warlockcode/warui';
import type { Example } from './examples.js';

/** A small release plan; 2027-03-01 is a Monday. */
export const GANTT_TASKS: WarGanttTask[] = [
  { id: 'plan', name: 'Discovery' },
  {
    id: 'interviews',
    parentId: 'plan',
    name: 'Interviews',
    start: '2027-03-01',
    duration: 4,
    progress: 100,
    category: 'research',
    assignees: ['Ana'],
  },
  {
    id: 'scope',
    parentId: 'plan',
    name: 'Scope',
    start: '2027-03-05',
    duration: 2,
    progress: 80,
    category: 'research',
  },
  { id: 'build', name: 'Build' },
  {
    id: 'design',
    parentId: 'build',
    name: 'Design',
    start: '2027-03-09',
    duration: 5,
    progress: 40,
    category: 'design',
    assignees: ['Luis'],
    baselineStart: '2027-03-08',
    baselineEnd: '2027-03-12',
  },
  {
    id: 'api',
    parentId: 'build',
    name: 'Service API',
    start: '2027-03-16',
    duration: 8,
    category: 'code',
    assignees: ['Sam', 'Ana'],
    baselineStart: '2027-03-15',
    baselineEnd: '2027-03-23',
  },
  {
    id: 'ui',
    parentId: 'build',
    name: 'Screens',
    start: '2027-03-16',
    duration: 5,
    category: 'code',
  },
  {
    id: 'docs',
    parentId: 'build',
    name: 'Guides',
    start: '2027-03-16',
    duration: 3,
    category: 'design',
  },
  {
    id: 'test',
    name: 'Testing',
    start: '2027-03-26',
    duration: 5,
    category: 'code',
  },
  { id: 'release', name: 'Release', type: 'milestone', start: '2027-04-02' },
];

export const GANTT_LINKS: WarGanttDependency[] = [
  { from: 'interviews', to: 'scope' },
  { from: 'scope', to: 'design' },
  { from: 'design', to: 'api' },
  { from: 'design', to: 'ui' },
  { from: 'design', to: 'docs', type: 'SS', lag: 5 },
  { from: 'api', to: 'test' },
  { from: 'ui', to: 'test', type: 'FF', lag: 2 },
  { from: 'test', to: 'release' },
];

/** `count` linked tasks in groups of ten, to show how a long plan behaves. */
export function createLargePlan(count: number) {
  const tasks: WarGanttTask[] = [];
  const dependencies: WarGanttDependency[] = [];
  const first = Date.UTC(2027, 2, 1);
  for (let i = 0; i < count; i++) {
    const group = `g${Math.floor(i / 10)}`;
    if (i % 10 === 0) tasks.push({ id: group, name: `Phase ${i / 10 + 1}` });
    const start = new Date(first + (i % 120) * 86_400_000);
    tasks.push({
      id: `t${i}`,
      parentId: group,
      name: `Task ${i + 1}`,
      start: start.toISOString().slice(0, 10),
      duration: 1 + (i % 7),
      progress: (i * 7) % 100,
    });
    if (i % 10) dependencies.push({ from: `t${i - 1}`, to: `t${i}` });
  }
  return { tasks, dependencies };
}

const TAGS = {
  html: 'war-gantt-chart',
  react: 'WarGanttChart',
  angular: 'war-gantt-chart-angular',
  vue: 'WarGanttChart',
  blazor: 'WarGanttChart',
} as const;

/** The same markup for every framework; `objects` are properties bound from code. */
export function ganttChartSources(
  attributes = '',
  objects: readonly string[] = [],
): Example['sources'] {
  const { react, angular, vue, blazor, html } = TAGS;
  const names = ['tasks', 'dependencies', ...objects];
  const bind = (map: (name: string) => string) => names.map(map).join(' ');
  const script = names.map((name) => `  chart.${name} = ${name};`).join('\n');
  const pascal = (name: string) => name[0]!.toUpperCase() + name.slice(1);
  return {
    html: `<${html}${attributes}></${html}>\n<script type="module">\n  const chart = document.querySelector('${html}');\n${script}\n</script>`,
    react: `<${react} ${bind((n) => `${n}={${n}}`)}${attributes} />`,
    angular: `<${angular} ${bind((n) => `[${n}]="${n}"`)}${attributes}></${angular}>`,
    vue: `<${vue} ${bind((n) => `:${n}="${n}"`)}${attributes} />`,
    blazor: `<${blazor} ${bind((n) => `${pascal(n)}="${n}"`)}${attributes} />`,
  };
}

/** A line under a chart that screen readers announce when it changes. */
export function addStatus(chart: HTMLElement, text = ''): HTMLElement {
  const status = chart.ownerDocument.createElement('p');
  status.setAttribute('aria-live', 'polite');
  status.textContent = text;
  chart.after(status);
  return status;
}

/** A button under a chart. */
export function addButton(
  chart: HTMLElement,
  label: string,
  run: () => void,
): void {
  const button = chart.ownerDocument.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', run);
  chart.after(button);
}

/**
 * Puts a chart of the release plan in `target`. `prepare` runs before the chart
 * is added to the page, to listen for its first events.
 */
export async function renderGanttChart(
  target: HTMLElement,
  properties: Partial<WarGanttChart> = {},
  prepare?: (chart: WarGanttChart) => void,
): Promise<WarGanttChart> {
  await import('@warlockcode/warui/components/gantt-chart/war-gantt-chart');
  const chart = target.ownerDocument.createElement('war-gantt-chart');
  Object.assign(chart, {
    tasks: GANTT_TASKS,
    dependencies: GANTT_LINKS,
    today: '2027-03-11',
    ...properties,
  });
  prepare?.(chart);
  target.replaceChildren(chart);
  await chart.updateComplete;
  return chart;
}
