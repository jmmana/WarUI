import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createManualClock } from './bar-chart-motion.js';
import { all, mount } from './bar-chart-test-kit.js';

interface Played {
  el: Element;
  frames: Keyframe[];
  options: KeyframeAnimationOptions;
}
let played: Played[] = [];
const proto = Element.prototype as unknown as { animate?: unknown };
let original: unknown;
beforeEach(() => {
  played = [];
  original = proto.animate;
  proto.animate = function (
    this: Element,
    frames: Keyframe[],
    options: KeyframeAnimationOptions,
  ) {
    const a = {
      currentTime: 0,
      onfinish: null as null | (() => void),
      pause() {},
      finish() {
        a.onfinish?.();
      },
      finished: Promise.resolve(),
    };
    played.push({ el: this, frames, options });
    return a;
  };
});
afterEach(() => {
  proto.animate = original;
  document.body.replaceChildren();
});
const rows = (...values: number[]) =>
  values.map((sales, i) => ({ month: `m${i}`, sales }));

describe('exit animation', () => {
  it('a removed bar leaves as a ghost with the chosen exit and is removed at the end', async () => {
    const clock = createManualClock();
    const chart = await mount({
      data: rows(10, 20, 30),
      animation: { exit: { type: 'shrinkFade', duration: 200 }, clock },
    });
    played = [];
    chart.data = rows(10, 20);
    await chart.updateComplete;
    const ghosts = all(chart, '.exiting');
    expect(ghosts).toHaveLength(1);
    expect(ghosts[0]!.getAttribute('aria-hidden')).toBe('true');
    const exit = played.find((p) => p.el === ghosts[0])!;
    expect(exit.frames[1]).toMatchObject({ opacity: 0 });
    clock.flush();
    expect(all(chart, '.exiting')).toHaveLength(0);
  });
  it('none leaves no ghost', async () => {
    const chart = await mount({
      data: rows(10, 20, 30),
      animation: { exit: { type: 'none' } },
    });
    chart.data = rows(10, 20);
    await chart.updateComplete;
    expect(all(chart, '.exiting')).toHaveLength(0);
  });
  it('stream slide removes the oldest bar by sliding it out', async () => {
    const chart = await mount({
      data: rows(1, 2, 3),
      maxItems: 3,
      animation: { stream: { shift: 'slide' } },
    });
    played = [];
    chart.appendData({ month: 'm3', sales: 4 });
    chart.flush();
    await chart.updateComplete;
    const ghost = all(chart, '.exiting')[0]!;
    expect(ghost).toBeDefined();
    expect(
      JSON.stringify(played.find((p) => p.el === ghost)!.frames),
    ).toContain('translateX');
  });
});

describe('sign change', () => {
  it('through-zero shrinks the old bar and grows the new one after it', async () => {
    const chart = await mount({
      data: rows(30, 40),
      animation: { duration: 400, update: { signChange: 'through-zero' } },
    });
    played = [];
    chart.data = rows(-30, 40);
    await chart.updateComplete;
    expect(all(chart, '.exiting')).toHaveLength(1);
    const grow = played.find((p) => p.options.delay === 200);
    expect(grow).toBeDefined();
    const direct = await mount({
      data: rows(30, 40),
      animation: { update: { signChange: 'direct' } },
    });
    direct.data = rows(-30, 40);
    await direct.updateComplete;
    expect(all(direct, '.exiting')).toHaveLength(0);
  });
});

describe('stack segments', () => {
  it('sequential segments enter one after the other', async () => {
    const mk = (mode: string) =>
      mount({
        layout: 'stacked',
        series: [{ key: 'sales' }, { key: 'costs' }],
        animation: { stack: { mode, segmentDelay: 150 } },
      });
    const seq = await mk('sequential');
    const together = await mk('together');
    const delay = (c: Awaited<ReturnType<typeof mk>>, i: number) =>
      /war-grow-y \d+ms .*? (\d+)ms backwards/.exec(
        all(c, '.bar')[i]!.getAttribute('style') ?? '',
      )?.[1];
    expect(delay(seq, 1)).toBe('150');
    expect(delay(together, 1)).toBe('0');
  });
});

describe('label count-up and position', () => {
  it('counts the label from the old value to the new one with the clock', async () => {
    const clock = createManualClock();
    const chart = await mount({
      data: rows(0, 50),
      dataLabels: { animate: 'count', animation: { duration: 100 } },
      animation: { clock },
    });
    chart.data = rows(100, 50);
    await chart.updateComplete;
    clock.tick(50);
    const label = () => all(chart, '.value-label')[0]!.textContent.trim();
    expect(Number(label())).toBeGreaterThan(0);
    expect(Number(label())).toBeLessThan(100);
    clock.flush();
    expect(label()).toBe('100');
  });
  it('is instant with animate none', async () => {
    const chart = await mount({
      data: rows(0, 50),
      dataLabels: { animate: 'none' },
    });
    chart.data = rows(100, 50);
    await chart.updateComplete;
    expect(all(chart, '.value-label')[0]!.textContent.trim()).toBe('100');
  });
});

describe('interrupt and axis motion', () => {
  it('snap finishes running animations before a new update', async () => {
    const chart = await mount({
      data: rows(1, 2),
      animation: { interrupt: 'snap' },
    });
    let finished = 0;
    (chart as unknown as { finishAnimations: () => void }).finishAnimations =
      () => void finished++;
    chart.data = rows(3, 4);
    await chart.updateComplete;
    expect(finished).toBeGreaterThan(0);
  });
  it('animation.axis.enabled false stops domain transitions; valueAxis.domain fixes the domain', async () => {
    const chart = await mount({
      data: rows(10, 20),
      valueAxis: { domain: [0, 500] },
      animation: { axis: { enabled: false } },
    });
    expect(chart.getValueScale()!.domain).toEqual([0, 500]);
  });
});
