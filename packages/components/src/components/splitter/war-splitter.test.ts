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
    await splitter.undo();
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

async function three(attributes: string[]): Promise<WarSplitter> {
  const element = document.createElement('war-splitter');
  for (const attribute of attributes) element.setAttribute(attribute, '');
  for (const title of ['One', 'Two', 'Three']) {
    const pane = document.createElement('div');
    pane.dataset.title = title;
    pane.textContent = title;
    element.append(pane);
  }
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const names = (splitter: WarSplitter): string[] =>
  [...(splitter.shadowRoot?.querySelectorAll('.pane') ?? [])].map(
    (pane) =>
      pane
        .querySelector('.head strong, .head [aria-selected="true"]')
        ?.textContent?.trim() ?? '',
  );

describe('splitter docking by drop', () => {
  it('splits on an edge and tabs in the middle', async () => {
    const splitter = await three(['dockable']);
    const events: string[] = [];
    splitter.addEventListener('war-dock', (event) =>
      events.push((event as CustomEvent<{ zone: string }>).detail.zone),
    );
    expect(await splitter.dock(2, 0, 'start')).toBe(true);
    await splitter.updateComplete;
    expect(names(splitter)).toEqual(['Three', 'One', 'Two']);
    expect(await splitter.dock(1, 0, 'tab')).toBe(true);
    await splitter.updateComplete;
    const tabs = splitter.shadowRoot!.querySelectorAll('[role="tab"]');
    expect(tabs).toHaveLength(2);
    expect(names(splitter)).toHaveLength(2);
    (tabs[1] as HTMLElement).click();
    await splitter.updateComplete;
    expect(
      splitter
        .shadowRoot!.querySelector('[role="tab"][aria-selected="true"]')
        ?.textContent?.trim(),
    ).toBe('Two');
    expect(events).toEqual(['start', 'tab']);
    expect(await splitter.dock(0, 0, 'tab')).toBe(false);
  });
});

describe('splitter floating panes', () => {
  it('detaches, keeps its position and returns to its place', async () => {
    const splitter = await three(['floatable']);
    expect(await splitter.float(1, 40, 30)).toBe(true);
    await splitter.updateComplete;
    const float = splitter.shadowRoot!.querySelector<HTMLElement>('.float')!;
    expect(float.getAttribute('role')).toBe('dialog');
    expect(float.getAttribute('aria-label')).toBe('Two');
    expect(splitter.floating).toEqual([{ pane: 1, x: 40, y: 30 }]);
    expect(names(splitter)).toEqual(['One', 'Three']);
    splitter.moveFloat(1, 100, 80);
    expect(splitter.floating[0]).toEqual({ pane: 1, x: 100, y: 80 });
    float.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }),
    );
    expect(splitter.floating[0]!.x).toBe(110);
    expect(await splitter.unfloat(1)).toBe(true);
    await splitter.updateComplete;
    expect(splitter.shadowRoot!.querySelector('.float')).toBeNull();
    expect(names(splitter)).toEqual(['One', 'Two', 'Three']);
    expect(await splitter.float(9)).toBe(false);
  });

  it('returns with Escape', async () => {
    const splitter = await three(['floatable']);
    await splitter.float(0);
    await splitter.updateComplete;
    splitter
      .shadowRoot!.querySelector('.float')!
      .dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      );
    await splitter.updateComplete;
    expect(splitter.floating).toEqual([]);
  });
});
