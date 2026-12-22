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

/** The same markup for every framework, with its own tag and data binding. */
export function ganttChartSources(attributes = ''): Example['sources'] {
  const { react, angular, vue, blazor, html } = TAGS;
  return {
    html: `<${html}${attributes}></${html}>\n<script type="module">\n  const chart = document.querySelector('${html}');\n  chart.tasks = tasks;\n  chart.dependencies = dependencies;\n</script>`,
    react: `<${react} tasks={tasks} dependencies={dependencies}${attributes} />`,
    angular: `<${angular} [tasks]="tasks" [dependencies]="dependencies"${attributes}></${angular}>`,
    vue: `<${vue} :tasks="tasks" :dependencies="dependencies"${attributes} />`,
    blazor: `<${blazor} Tasks="tasks" Dependencies="dependencies"${attributes} />`,
  };
}

/** Puts a chart of the release plan and a line for the last change in `target`. */
export async function renderGanttChart(
  target: HTMLElement,
  properties: Partial<WarGanttChart> = {},
): Promise<WarGanttChart> {
  await import('@warlockcode/warui/components/gantt-chart/war-gantt-chart');
  const document = target.ownerDocument;
  const chart = document.createElement('war-gantt-chart');
  const output = document.createElement('p');
  output.setAttribute('aria-live', 'polite');
  Object.assign(chart, {
    tasks: GANTT_TASKS,
    dependencies: GANTT_LINKS,
    today: '2027-03-11',
    ...properties,
  });
  chart.addEventListener('war-task-change', (event) => {
    const { task, start, end, progress, scheduled } = (event as CustomEvent)
      .detail;
    output.textContent = `${task.name}: ${start} to ${end}, ${progress}%. Successors moved: ${scheduled.length}`;
  });
  target.replaceChildren(chart, output);
  await chart.updateComplete;
  return chart;
}
