import { afterEach, describe, expect, it } from 'vitest';
import './war-splitter.js';
import { moveDivider, resolveSizes, snapPosition } from './splitter-model.js';
import type { WarSplitter } from './war-splitter.js';

const free = { min: 0, max: 1000, fixed: false };

async function mount(): Promise<WarSplitter> {
  const element = document.createElement('war-splitter');
  for (const size of ['25%', '']) {
    const pane = document.createElement('div');
    if (size) pane.dataset.size = size;
    pane.dataset.collapsible = '';
    element.append(pane);
  }
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => document.body.replaceChildren());

describe('splitter model', () => {
  it('resolves, pushes and snaps', () => {
    expect(
      resolveSizes(['100px', '1fr', '3fr'], [free, free, free], 500),
    ).toEqual([100, 100, 300]);
    const limits = [free, { ...free, min: 50 }, free];
    expect(moveDivider([100, 100, 100], limits, 0, 80)).toEqual([180, 50, 70]);
    expect(moveDivider([100, 100, 100], limits, 0, 80, false)).toEqual([
      150, 50, 100,
    ]);
    expect(snapPosition(245, ['50%'], 500, 10)).toBe(250);
  });
});

describe('war-splitter', () => {
  it('resizes, collapses and undoes', async () => {
    const splitter = await mount();
    expect(splitter.getState().percent).toEqual([25, 75]);
    splitter.nudge(0, 59.4);
    await splitter.updateComplete;
    expect(splitter.getState().percent).toEqual([35, 65]);
    splitter.undo();
    await splitter.updateComplete;
    expect(splitter.getState().percent).toEqual([25, 75]);
    splitter.collapse(0);
    await splitter.updateComplete;
    expect(splitter.getState().percent).toEqual([0, 100]);
    splitter.expand(0);
    await splitter.updateComplete;
    expect(splitter.getState().percent).toEqual([25, 75]);
  });

  it('honours vetoes and locked dividers', async () => {
    const splitter = await mount();
    splitter.addEventListener('war-resize-start', (e) => e.preventDefault(), {
      once: true,
    });
    expect(splitter.nudge(0, 10)).toBe(false);
    splitter.disabled = true;
    expect(splitter.nudge(0, 10)).toBe(false);
  });
});

describe('safe areas and keyboard avoidance', () => {
  function fakeViewport(height: number, offsetTop = 0) {
    const target = new EventTarget() as EventTarget & {
      height: number;
      offsetTop: number;
    };
    target.height = height;
    target.offsetTop = offsetTop;
    Object.defineProperty(window, 'visualViewport', {
      configurable: true,
      value: target,
    });
    return target;
  }

  it('follows the on-screen keyboard and lets go when it closes', async () => {
    const viewport = fakeViewport(window.innerHeight);
    const splitter = await mount();
    splitter.keyboardAvoidance = true;
    await splitter.updateComplete;
    expect(splitter.keyboardInset()).toBe(0);
    viewport.height = window.innerHeight - 300;
    viewport.dispatchEvent(new Event('resize'));
    expect(splitter.keyboardInset()).toBe(300);
    expect(splitter.style.getPropertyValue('--_keyboard')).toBe('300px');
    viewport.height = window.innerHeight;
    viewport.dispatchEvent(new Event('resize'));
    expect(splitter.style.getPropertyValue('--_keyboard')).toBe('0px');
  });

  it('does nothing without the attribute and takes the offset as pixels', async () => {
    const viewport = fakeViewport(window.innerHeight - 200);
    const splitter = await mount();
    expect(splitter.keyboardInset()).toBe(0);
    splitter.safeAreaOffset = 12;
    splitter.safeAreas = true;
    await splitter.updateComplete;
    expect(splitter.style.getPropertyValue('--_offset')).toBe('12px');
    expect(viewport.height).toBe(window.innerHeight - 200);
  });
});
