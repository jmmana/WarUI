import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createChart,
  getEvents,
  getOne,
  syncChart,
} from './war-gantt-chart-accept-helpers.js';
import type { WarGanttChart } from './war-gantt-chart.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

const settle = async (element: WarGanttChart) => {
  await new Promise((resolve) => setTimeout(resolve, 20));
  await syncChart(element);
};

/** A system whose motion setting the test can change. */
function mockSystem() {
  const query = Object.assign(new EventTarget(), { matches: false });
  vi.spyOn(window, 'matchMedia').mockReturnValue(
    query as unknown as MediaQueryList,
  );
  return {
    change(matches: boolean) {
      query.matches = matches;
      query.dispatchEvent(new Event('change'));
    },
  };
}

const has = (element: WarGanttChart, name: string) =>
  getOne(element, '.root').classList.contains(name);

describe('reduced motion (A22-F24)', () => {
  it('moves only when a duration is asked for', async () => {
    const element = await createChart();
    await settle(element);
    expect(has(element, 'animate')).toBe(false);
    element.animation = { duration: 200 };
    await settle(element);
    expect(has(element, 'animate')).toBe(true);
    expect(getOne(element, '.root').style.getPropertyValue('--motion')).toBe(
      '200ms',
    );
  });

  it('follows the system at once and says so', async () => {
    const system = mockSystem();
    const onChange = vi.fn();
    const element = await createChart({
      animation: { duration: 200 },
      onMotionPreferenceChange: onChange,
    });
    await settle(element);
    const events = getEvents(element, 'war-motion-preference-change');
    system.change(true);
    expect(has(element, 'reduced')).toBe(true);
    expect(has(element, 'animate')).toBe(false);
    expect(onChange).toHaveBeenCalledWith({ reducedMotion: true });
    expect(events).toEqual([{ reducedMotion: true }]);
  });

  it('obeys `always`, and `never` only when asked', async () => {
    mockSystem().change(true);
    const element = await createChart({
      animation: { duration: 100 },
      a11y: { reducedMotion: 'never' },
    });
    await settle(element);
    expect(has(element, 'animate')).toBe(true);
    element.a11y = { reducedMotion: 'always' };
    await settle(element);
    expect(has(element, 'reduced')).toBe(true);
  });

  it('jumps to a date unless motion is on', async () => {
    const element = await createChart({ animation: { duration: 100 } });
    await settle(element);
    const pane = getOne(element, '.timeline-pane');
    const spy = vi.spyOn(pane, 'scrollTo');
    void element.scrollToDate('2027-03-10');
    expect(spy).toHaveBeenLastCalledWith(
      expect.objectContaining({ behavior: 'smooth' }),
    );
    element.a11y = { reducedMotion: 'always' };
    await settle(element);
    void element.scrollToDate('2027-03-20');
    expect(spy).toHaveBeenLastCalledWith(
      expect.objectContaining({ behavior: 'auto' }),
    );
  });
});

describe('forced colors and high contrast (A22-F22)', () => {
  it('switches the theme, the strategy and the opt-out at run time', async () => {
    const element = await createChart({ theme: { highContrast: true } });
    await settle(element);
    expect(has(element, 'high-contrast')).toBe(true);
    element.theme = { forcedColorsStrategy: 'outline-only' };
    element.a11y = { respectForcedColors: false };
    await settle(element);
    expect(has(element, 'high-contrast')).toBe(false);
    expect(has(element, 'outline-only')).toBe(true);
    expect(has(element, 'ignore-forced')).toBe(true);
  });
});
