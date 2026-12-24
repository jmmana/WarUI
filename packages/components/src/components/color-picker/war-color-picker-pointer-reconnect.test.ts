import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-pointer.js';
import type { WarColorPicker } from './war-color-picker.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

async function mount() {
  const el = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(el, {
    displayMode: 'inline',
    panels: ['area', 'hue'],
    defaultValue: { h: 210, s: 70, v: 60 },
    wheelAdjust: true,
    wheelStep: 5,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}

/** Takes the element out and puts it back twice, with an update each time. */
async function move(el: WarColorPicker) {
  for (let i = 0; i < 2; i++) {
    el.remove();
    document.body.append(el);
    el.requestUpdate();
    await el.updateComplete;
  }
}

const slider = (el: WarColorPicker, panel: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(
    `[data-panel="${panel}"] [role="slider"]`,
  )!;
const hue = (el: WarColorPicker) =>
  Number(slider(el, 'hue').getAttribute('aria-valuenow'));

function turn(el: WarColorPicker) {
  slider(el, 'hue').dispatchEvent(
    new WheelEvent('wheel', {
      deltaY: -100,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  return el.updateComplete;
}

function point(target: EventTarget, type: string, x: number) {
  target.dispatchEvent(
    new PointerEvent(type, {
      pointerId: 1,
      clientX: x,
      clientY: 50,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
}

/** A press, one move and the release on the area; returns what was reported. */
async function drag(el: WarColorPicker) {
  const log: string[] = [];
  el.onDragStart = () => log.push('start');
  el.onDragMove = () => log.push('move');
  el.onDragEnd = () => log.push('end');
  const area = slider(el, 'area');
  vi.spyOn(area, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, 200, 100),
  );
  point(area, 'pointerdown', 100);
  point(document, 'pointermove', 120);
  point(document, 'pointerup', 120);
  // The end is reported after the value is committed.
  await Promise.resolve();
  return log;
}

/** Counts the listeners added to the document and not yet removed. */
function watchDocument() {
  const live = new Map<string, Set<unknown>>();
  const add = document.addEventListener.bind(document);
  const remove = document.removeEventListener.bind(document);
  vi.spyOn(document, 'addEventListener').mockImplementation((type, fn, o) => {
    live.set(type, (live.get(type) ?? new Set()).add(fn));
    add(type, fn, o);
  });
  vi.spyOn(document, 'removeEventListener').mockImplementation(
    (type, fn, o) => {
      live.get(type)?.delete(fn);
      remove(type, fn, o);
    },
  );
  return () => [...live.values()].reduce((n, set) => n + set.size, 0);
}

describe('war-color-picker pointer layer after a reconnection', () => {
  it('steps once per wheel notch', async () => {
    const el = await mount();
    await move(el);
    const before = hue(el);
    await turn(el);
    expect(hue(el)).toBe(before + 5);
  });

  it('reports one drag once', async () => {
    const el = await mount();
    await move(el);
    expect(await drag(el)).toEqual(['start', 'move', 'end']);
  });

  it('drags before any update has run after the reconnection', async () => {
    const el = await mount();
    el.remove();
    document.body.append(el);
    expect(await drag(el)).toEqual(['start', 'move', 'end']);
  });

  it('leaves no document listener while out, and adds them once', async () => {
    const count = watchDocument();
    const el = await mount();
    const connected = count();
    el.remove();
    expect(count()).toBe(0);
    document.body.append(el);
    await move(el);
    expect(count()).toBe(connected);
    el.remove();
    expect(count()).toBe(0);
  });
});
