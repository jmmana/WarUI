import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import {
  createFrames,
  createView,
  emitDrag,
  getItems,
  getKeys as keys,
  emitPointer,
} from './lasso-test-fixture.js';
import type { WarDataView } from './war-data-view.js';

let flush: () => void;
beforeEach(() => {
  flush = createFrames();
});

async function setup(props: Partial<WarDataView> = {}): Promise<WarDataView> {
  const element = createView(props);
  await element.updateComplete;
  await element.updateComplete;
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('war-data-view lasso in a real page', () => {
  it('starts only on real empty space, never on headers or controls', async () => {
    const element = await setup();
    emitDrag(element, 1, 15);
    const items = getItems(element);
    const header = document.createElement('div');
    header.setAttribute('part', 'group-header');
    header.innerHTML = '<button>Collapse</button>';
    const link = document.createElement('a');
    link.href = '#x';
    items.append(header, link);
    for (const target of [header, header.firstElementChild!, link]) {
      emitPointer(target, 'pointerdown', 150, 45);
      emitPointer(window, 'pointerup', 150, 45);
    }
    expect(keys(element)).toEqual([0]);
  });

  it('ignores a press on the scrollbar of the list', async () => {
    const element = await setup();
    emitDrag(element, 1, 15);
    const items = getItems(element);
    Object.defineProperties(items, {
      clientWidth: { value: 140 },
      clientHeight: { value: 400 },
    });
    emitPointer(items, 'pointerdown', 145, 45);
    emitPointer(window, 'pointerup', 145, 45);
    expect(keys(element)).toEqual([0]);
  });

  it('ends a drag whose release was lost', async () => {
    const onLassoEnd = vi.fn();
    const element = await setup({ onLassoEnd });
    emitPointer(getItems(element), 'pointerdown', 150, 1);
    emitPointer(window, 'pointermove', 50, 25);
    emitPointer(window, 'pointermove', 50, 90, { buttons: 0 });
    expect(keys(element)).toEqual([0, 1]);
    emitPointer(getItems(element), 'pointerdown', 150, 35);
    emitPointer(window, 'pointermove', 50, 75);
    window.dispatchEvent(new Event('blur'));
    expect(keys(element)).toEqual([0, 1]);
    expect(onLassoEnd).toHaveBeenLastCalledWith({
      keys: [0, 1],
      cancelled: true,
    });
  });

  it('blocks text selection only while it drags', async () => {
    const element = await setup();
    const select = () => {
      const event = new Event('selectstart', { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };
    emitPointer(getItems(element), 'pointerdown', 150, 1);
    emitPointer(window, 'pointermove', 50, 25);
    expect(select()).toBe(true);
    expect(getItems(element).style.userSelect).toBe('none');
    element.remove();
    expect(select()).toBe(false);
    expect(getItems(element).style.userSelect).toBe('');
  });

  it('updates at most once a frame', async () => {
    const element = await setup();
    const read = vi.spyOn(
      element as unknown as { visibleKeys(): unknown[] },
      'visibleKeys',
    );
    emitPointer(getItems(element), 'pointerdown', 150, 1);
    read.mockClear();
    for (let y = 20; y < 60; y += 5) emitPointer(window, 'pointermove', 50, y);
    expect(read).not.toHaveBeenCalled();
    flush();
    expect(read).toHaveBeenCalledTimes(1);
  });
});
