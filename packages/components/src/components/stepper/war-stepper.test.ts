import { afterEach, describe, expect, it } from 'vitest';
import './war-stepper.js';
import { collapseSteps, marker, toResult } from './stepper-model.js';
import type { WarStepper } from './war-stepper.js';

async function mount(): Promise<WarStepper> {
  const element = document.createElement('war-stepper');
  element.label = 'Checkout';
  element.steps = [
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B', optional: true },
    { id: 'c', label: 'C' },
  ];
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('stepper model', () => {
  it('formats markers, collapses and reads validator answers', () => {
    expect(marker(4, 'roman', String)).toBe('IV');
    expect(marker(28, 'alpha', String)).toBe('AB');
    expect(collapseSteps(10, 5, 5)).toEqual([0, -1, 4, 5, 6, -1, 9]);
    expect(toResult('No', '').errors).toEqual([{ message: 'No' }]);
    expect(toResult({ warnings: ['w'] }, '').ok).toBe(true);
  });
});

describe('war-stepper', () => {
  it('validates, skips and finishes', async () => {
    const stepper = await mount();
    let ok = false;
    stepper.validators = { a: () => ok || 'Missing' };
    expect(await stepper.next()).toBe(false);
    expect(stepper.statusOf('a')).toBe('error');
    ok = true;
    expect(await stepper.next()).toBe(true);
    expect(await stepper.skip()).toBe(true);
    expect(stepper.getState().skipped).toEqual(['b']);
    expect(await stepper.finish()).toBe(true);
    expect(stepper.getState().completed).toEqual(['a', 'c']);
  });

  it('locks later steps when linear and restores a snapshot', async () => {
    const stepper = await mount();
    stepper.linear = true;
    expect(await stepper.goTo('c')).toBe(false);
    await stepper.next();
    const snapshot = stepper.getSnapshot();
    stepper.reset();
    await stepper.updateComplete;
    expect(stepper.restore(snapshot)).toBe(true);
    await stepper.updateComplete;
    expect(stepper.getState().id).toBe('b');
  });

  it('lets a newer navigation win over a slow guard', async () => {
    const stepper = await mount();
    stepper.steps = stepper.steps.map((step) => ({
      ...step,
      beforeLeave: ({ to }) =>
        new Promise<boolean>((done) =>
          setTimeout(() => done(true), to === 1 ? 30 : 1),
        ),
    }));
    await stepper.updateComplete;
    const slow = stepper.goTo(1);
    const fast = stepper.goTo(2);
    expect(await Promise.all([slow, fast])).toEqual([false, true]);
    expect(stepper.getState().id).toBe('c');
  });
});
