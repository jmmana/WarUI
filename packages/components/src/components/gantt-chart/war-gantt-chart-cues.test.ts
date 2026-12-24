import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createChart,
  getAll,
  getBar,
  getOne,
  syncChart,
  TASKS,
} from './war-gantt-chart-accept-helpers.js';
import type { WarGanttChart } from './war-gantt-chart.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
  setDevMode(false);
});

const settle = async (element: WarGanttChart) => {
  await new Promise((resolve) => setTimeout(resolve, 30));
  await syncChart(element);
};

const STATUSES = [
  { ...TASKS[0]!, status: 'on-track' },
  { ...TASKS[1]!, status: 'late' },
  { ...TASKS[2]!, status: 'blocked' },
];

describe('cues without colour (A22-F23)', () => {
  it('writes each category besides its colour', async () => {
    const element = await createChart({
      tasks: [{ ...TASKS[0]!, category: 'research' }, ...TASKS.slice(1)],
      legend: { visible: true },
    });
    await settle(element);
    expect(getBar(element, 'a').getAttribute('aria-label')).toContain(
      'research',
    );
    expect(getOne(element, '.after .note').textContent).toContain('research');
    expect(getOne(element, '.legend').textContent).toContain('research');
  });

  it('walks the statuses once for the same tasks', async () => {
    let reads = 0;
    const tasks = Array.from({ length: 300 }, (_, at) => ({
      id: `t${at}`,
      name: `Task ${at}`,
      start: '2027-03-01',
      duration: 2,
      get status() {
        reads++;
        return 'blocked';
      },
    }));
    const element = await createChart({ tasks, legend: { visible: true } });
    await settle(element);
    expect(getAll(element, '.bar .pattern').length).toBeGreaterThan(1);
    reads = 0;
    element.requestUpdate();
    await settle(element);
    // Only the bars on screen are read, never the whole project.
    expect(reads).toBeGreaterThan(0);
    expect(reads).toBeLessThan(tasks.length);
  });

  it('gives each status a pattern, an icon and words by default', async () => {
    const element = await createChart({ tasks: STATUSES });
    await settle(element);
    expect(getBar(element, 'a').querySelector('.pattern')).toBeNull();
    expect(
      getBar(element, 'b').querySelector('.pattern.diagonal'),
    ).not.toBeNull();
    expect(getBar(element, 'a').querySelector('.sign')).not.toBeNull();
    expect(getBar(element, 'b').getAttribute('aria-label')).toContain('Late');
    // A status of the application gets a pattern and an icon of its own.
    expect(getBar(element, 'm').querySelector('.sign')).not.toBeNull();
  });

  it('writes the status and the delay as text when asked', async () => {
    const element = await createChart({
      tasks: [
        {
          ...STATUSES[1]!,
          baselineStart: '2027-03-01',
          baselineEnd: '2027-03-05',
        },
      ],
      showBaseline: true,
      a11y: { showStatusText: true },
    });
    await settle(element);
    const note = getOne(element, '.note').textContent.replace(/\s+/g, ' ');
    expect(note).toContain('+2 d');
    expect(note).toContain('Late');
  });

  it('lists every meaning in a focusable legend tied to the chart', async () => {
    const element = await createChart({
      tasks: STATUSES,
      dependencies: [{ from: 'a', to: 'b' }],
      criticalPath: true,
      legend: { visible: true },
    });
    await settle(element);
    const legend = getOne(element, 'ul.legend');
    expect(legend.tabIndex).toBe(0);
    const items = getAll(element, '.legend li').map((li) =>
      li.textContent.replace('✓', '').trim(),
    );
    expect(items).toEqual([
      'blocked',
      'Late',
      'On track',
      'Critical task',
      'Conflict with a link',
      'Selected',
    ]);
    expect(getOne(element, '.canvas').getAttribute('aria-describedby')).toBe(
      'legend',
    );
    // b starts before a ends.
    expect(getBar(element, 'b').classList.contains('conflict')).toBe(true);
    expect(getBar(element, 'b').querySelector('.sign')).not.toBeNull();
  });

  it('warns when patterns and icons are both off', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const element = await createChart({
      tasks: STATUSES,
      theme: { statusPatterns: false, statusIcons: false },
    });
    await settle(element);
    expect(getBar(element, 'b').querySelector('.pattern, .sign')).toBeNull();
    expect(String(warn.mock.calls)).toContain('colour is the only sign');
  });
});
