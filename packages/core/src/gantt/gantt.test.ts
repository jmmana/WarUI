import { describe, expect, it } from 'vitest';
import {
  buildGanttGraph,
  buildGanttModel,
  computeCriticalPath,
  createWorkCalendar,
  dayKey,
  fitScale,
  moveSpan,
  parseDay,
  patchTasks,
  resizeSpan,
  scheduleSuccessors,
  ticks,
  timelineRange,
  visibleNodes,
  weekDay,
  type GanttDependency,
  type GanttTask,
} from './index.js';

const day = (key: string) => parseDay(key)!;
const calendar = createWorkCalendar();
/** 2027-03-01 is a Monday. */
const TASKS: GanttTask[] = [
  { id: 'p', name: 'Phase' },
  {
    id: 'a',
    name: 'A',
    parentId: 'p',
    start: '2027-03-01',
    duration: 5,
    progress: 100,
  },
  {
    id: 'b',
    name: 'B',
    parentId: 'p',
    start: '2027-03-08',
    duration: 5,
    progress: 0,
  },
  { id: 'c', name: 'C', parentId: 'p', start: '2027-03-01', duration: 2 },
  { id: 'm', name: 'Done', start: '2027-03-15', type: 'milestone' },
];
const LINKS: GanttDependency[] = [
  { from: 'a', to: 'b' },
  { from: 'b', to: 'm' },
  { from: 'c', to: 'm' },
];
const build = (deps = LINKS) => {
  const model = buildGanttModel(TASKS, calendar);
  return { model, graph: buildGanttGraph(model, deps) };
};
const keys = (span: { start: number; end: number }) => [
  dayKey(span.start),
  dayKey(span.end - 1),
];

describe('days and calendar', () => {
  it('parses dates and rejects impossible ones', () => {
    expect(dayKey(day('2027-03-01'))).toBe('2027-03-01');
    expect(weekDay(day('2027-03-01'))).toBe(1);
    expect(parseDay('2027-02-30')).toBeUndefined();
    expect(parseDay('soon')).toBeUndefined();
    expect(parseDay(new Date(2027, 2, 1))).toBe(day('2027-03-01'));
  });

  it('counts working days around weekends and holidays', () => {
    const own = createWorkCalendar({ holidays: ['2027-03-03'] });
    const from = own.ordinal(day('2027-03-01'));
    expect(own.ordinal(day('2027-03-08')) - from).toBe(4);
    expect(dayKey(own.dayAt(from + 2))).toBe('2027-03-04');
    expect(own.isWorking(day('2027-03-06'))).toBe(false);
  });

  it('is its own inverse over several years', () => {
    const own = createWorkCalendar({
      nonWorkingDays: [5, 6],
      holidays: ['2027-01-03', '2027-01-04', '2028-02-29'],
    });
    for (let d = day('2026-12-01'); d < day('2028-04-01'); d++)
      if (own.isWorking(d)) expect(own.dayAt(own.ordinal(d))).toBe(d);
  });

  it('moves and resizes on working days', () => {
    const span = { start: day('2027-03-04'), end: day('2027-03-06') };
    expect(keys(moveSpan(calendar, span, 1))).toEqual([
      '2027-03-05',
      '2027-03-08',
    ]);
    expect(keys(moveSpan(calendar, span, 2))).toEqual([
      '2027-03-08',
      '2027-03-09',
    ]);
    expect(keys(resizeSpan(calendar, span, 'end', 1))).toEqual([
      '2027-03-04',
      '2027-03-08',
    ]);
    expect(keys(resizeSpan(calendar, span, 'end', -5))).toEqual([
      '2027-03-04',
      '2027-03-04',
    ]);
    expect(keys(resizeSpan(calendar, span, 'start', 9))).toEqual([
      '2027-03-05',
      '2027-03-05',
    ]);
  });
});

describe('tree', () => {
  it('reads flat and nested input alike and rolls up summaries', () => {
    const { model } = build();
    const phase = model.byId.get('p')!;
    expect(phase.type).toBe('summary');
    expect(keys(phase)).toEqual(['2027-03-01', '2027-03-12']);
    expect(phase.progress).toBe(42);
    expect(model.nodes.map((n) => n.wbs)).toEqual([
      '1',
      '1.1',
      '1.2',
      '1.3',
      '2',
    ]);
    const nested = buildGanttModel(
      [{ id: 'p', name: 'Phase', children: [{ id: 'x', name: 'X' }] }],
      calendar,
    );
    expect(nested.byId.get('x')!.level).toBe(2);
    expect(visibleNodes(nested, new Set(['p'])).map((n) => n.id)).toEqual([
      'p',
    ]);
  });

  it('survives parent loops and repeated ids', () => {
    const model = buildGanttModel(
      [
        { id: 'a', name: 'A', parentId: 'b' },
        { id: 'b', name: 'B', parentId: 'a' },
        { id: 'a', name: 'again' },
      ],
      calendar,
    );
    expect(model.nodes).toHaveLength(2);
  });

  it('patches nested tasks without touching the others', () => {
    const tasks = [
      { id: 'p', name: 'P', children: [{ id: 'x', name: 'X' }] },
      { id: 'y', name: 'Y' },
    ];
    const next = patchTasks(tasks, new Map([['x', { name: 'Z' }]]));
    expect(next[0]!.children![0]!.name).toBe('Z');
    expect(next[1]).toBe(tasks[1]);
    expect(tasks[0]!.children![0]!.name).toBe('X');
  });
});

describe('dependencies', () => {
  it('rejects circles, including through a parent', () => {
    const circle = [...LINKS, { from: 'm', to: 'a' }];
    expect(build(circle).graph.rejected).toEqual([{ from: 'm', to: 'a' }]);
    expect(build([{ from: 'a', to: 'p' }]).graph.links).toHaveLength(0);
    expect(build([{ from: 'p', to: 'a' }]).graph.links).toHaveLength(0);
    expect(build([{ from: 'a', to: 'nope' }]).graph.rejected).toHaveLength(1);
  });

  it('pushes successors, keeping working durations, and never pulls them', () => {
    const { model, graph } = build();
    const a = { start: day('2027-03-03'), end: day('2027-03-10') };
    const moved = scheduleSuccessors(
      calendar,
      model,
      graph,
      new Map([['a', a]]),
    );
    expect(keys(moved.get('b')!)).toEqual(['2027-03-10', '2027-03-16']);
    expect(dayKey(moved.get('m')!.start)).toBe('2027-03-17');
    expect(moved.has('c')).toBe(false);
    const early = { start: day('2027-02-22'), end: day('2027-02-27') };
    expect(
      scheduleSuccessors(calendar, model, graph, new Map([['a', early]])).size,
    ).toBe(0);
  });

  it('honours every link type and lag', () => {
    const run = (type: 'SS' | 'FF' | 'SF', lag = 0) => {
      const { model, graph } = build([{ from: 'a', to: 'c', type, lag }]);
      const a = { start: day('2027-03-08'), end: day('2027-03-13') };
      const next = scheduleSuccessors(
        calendar,
        model,
        graph,
        new Map([['a', a]]),
      );
      return keys(next.get('c')!);
    };
    expect(run('SS', 1)).toEqual(['2027-03-09', '2027-03-10']);
    expect(run('FF')).toEqual(['2027-03-11', '2027-03-12']);
    expect(run('SF', 3)).toEqual(['2027-03-09', '2027-03-10']);
  });

  it('pushes the tasks of a successor summary together', () => {
    const { model, graph } = build([{ from: 'm', to: 'p' }]);
    const m = { start: day('2027-03-08'), end: day('2027-03-08') };
    const moved = scheduleSuccessors(
      calendar,
      model,
      graph,
      new Map([['m', m]]),
    );
    expect(dayKey(moved.get('a')!.start)).toBe('2027-03-08');
    expect(dayKey(moved.get('b')!.start)).toBe('2027-03-15');
  });

  it('finds the critical path and the slack', () => {
    const { model, graph } = build();
    const path = computeCriticalPath(calendar, model, graph);
    expect([...path.critical].sort()).toEqual(['a', 'b', 'm', 'p']);
    expect(path.slack.get('c')).toBe(8);
  });
});

describe('scale', () => {
  it('lists periods and pads the range', () => {
    const range = timelineRange(
      'month',
      day('2027-03-10'),
      day('2027-04-02'),
      0,
    );
    expect(dayKey(range.start)).toBe('2027-02-01');
    expect(dayKey(range.end)).toBe('2027-07-01');
    expect(ticks('quarter', day('2027-02-10'), day('2027-04-02'))).toHaveLength(
      2,
    );
    expect(
      ticks('week', day('2027-03-03'), day('2027-03-09'), 0)[0]!.start,
    ).toBe(day('2027-02-28'));
  });

  it('picks a scale that fits', () => {
    expect(fitScale(20, 640).scale).toBe('day');
    expect(fitScale(720, 900).scale).toBe('quarter');
  });
});
