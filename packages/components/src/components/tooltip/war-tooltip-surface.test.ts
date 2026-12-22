import { afterEach, expect, test, vi } from 'vitest';
import { WarTooltip } from './war-tooltip.js';

afterEach(() => document.body.replaceChildren());

type Surface = typeof import('./features/surface.js');

/** A tooltip class of its own, so each test controls when its engine arrives. */
function createTooltipClass(tag: string, load: () => Promise<Surface>) {
  const surface = { props: {}, load: vi.fn(load) };
  class LateTooltip extends WarTooltip {
    static override features = { ...WarTooltip.features, surface };
  }
  customElements.define(tag, LateTooltip);
  const tip = new LateTooltip();
  tip.content = 'Save the plan';
  tip.openDelay = 0;
  tip.append(document.createElement('button'));
  document.body.append(tip);
  const panel = () =>
    tip.shadowRoot!.querySelector<HTMLElement>('[part~=tooltip]')!;
  return { tip, load: surface.load, panel };
}

test('describes the trigger without downloading the engine', async () => {
  const { tip, load } = createTooltipClass(
    'late-tooltip-idle',
    () => import('./features/surface.js'),
  );
  await tip.updateComplete;
  const id = tip.querySelector('button')!.getAttribute('aria-describedby')!;
  expect(document.getElementById(id)?.textContent).toBe('Save the plan');
  expect(load).not.toHaveBeenCalled();
});

test('shows the first opening when the engine arrives', async () => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const { tip, panel } = createTooltipClass('late-tooltip-slow', async () => {
    await gate;
    return import('./features/surface.js');
  });
  await tip.updateComplete;
  expect(tip.show()).toBe(true);
  expect(tip.open).toBe(true);
  expect(panel().hidden).toBe(true);
  release();
  await vi.waitFor(() => expect(panel().hidden).toBe(false));
});

test('stays closed when hidden before the engine arrives', async () => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const { tip, panel } = createTooltipClass('late-tooltip-left', async () => {
    await gate;
    return import('./features/surface.js');
  });
  await tip.updateComplete;
  tip.show();
  tip.hide();
  release();
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(panel().hidden).toBe(true);
});

test('closes on a failed download and tries again on the next use', async () => {
  let isBroken = true;
  const { tip, panel, load } = createTooltipClass('late-tooltip-failed', () =>
    isBroken
      ? Promise.reject(new Error('offline'))
      : import('./features/surface.js'),
  );
  await tip.updateComplete;
  tip.show();
  await vi.waitFor(() => expect(tip.open).toBe(false));
  isBroken = false;
  tip.show();
  await vi.waitFor(() => expect(panel().hidden).toBe(false));
  expect(load).toHaveBeenCalledTimes(2);
});

test.each(['focusin', 'pointerenter', 'pointerdown'])(
  'starts the download on %s',
  async (type) => {
    const { tip, load } = createTooltipClass(
      `late-tooltip-${type}`,
      () => import('./features/surface.js'),
    );
    await tip.updateComplete;
    tip
      .querySelector('button')!
      .dispatchEvent(new Event(type, { bubbles: true }));
    await vi.waitFor(() => expect(load).toHaveBeenCalled());
  },
);
