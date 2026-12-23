import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import { getLassoKeys, getLassoRect, isLassoHit } from './lasso-geometry.js';
import { getLassoScrollStep } from './lasso-scroll.js';
import {
  createView,
  emitDrag,
  getItems,
  getKeys as keys,
  emitPointer,
} from './lasso-test-fixture.js';
import { PART_NAMES } from './themeparts.js';
import type { WarDataView } from './war-data-view.js';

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

describe('lasso geometry', () => {
  const lasso = getLassoRect({ x: 50, y: 25 }, { x: 0, y: 0 });

  it('takes any overlap, or only full cover in contain mode', () => {
    const item = { left: 0, top: 20, right: 40, bottom: 30 };
    expect(isLassoHit(lasso, item, 'touch')).toBe(true);
    expect(isLassoHit(lasso, item, 'contain')).toBe(false);
  });

  it('combines the hits with the selection before the drag', () => {
    expect(getLassoKeys([1], [2], 'replace')).toEqual([2]);
    expect(getLassoKeys([1], [1, 2], 'add')).toEqual([1, 2]);
    expect(getLassoKeys([1], [1, 2], 'toggle')).toEqual([2]);
  });

  it('scrolls only inside the edge zones', () => {
    const view = { top: 0, bottom: 200 };
    expect(getLassoScrollStep(100, view, 40, 'normal')).toBe(0);
    expect(getLassoScrollStep(190, view, 40, 'fast')).toBe(20);
    expect(getLassoScrollStep(5, view, 40, 'slow')).toBe(-4);
  });
});

describe('war-data-view lasso selection', () => {
  it('selects what the rectangle reaches and emits one change', async () => {
    const onSelectionChange = vi.fn();
    const onLassoStart = vi.fn();
    const onLassoEnd = vi.fn();
    const element = await setup({
      onSelectionChange,
      onLassoStart,
      onLassoEnd,
    });
    emitPointer(getItems(element), 'pointerdown', 150, 15);
    emitPointer(window, 'pointermove', 50, 45);
    const box = element.shadowRoot!.querySelector('[part="lasso"]')!;
    expect(box.getAttribute('aria-hidden')).toBe('true');
    expect(PART_NAMES).toContain(box.getAttribute('part'));
    expect(keys(element)).toEqual([1, 2]);
    expect(onSelectionChange).not.toHaveBeenCalled();
    emitPointer(window, 'pointerup', 50, 45);
    expect(element.shadowRoot!.querySelector('[part="lasso"]')).toBeNull();
    expect(keys(element)).toEqual([1, 2]);
    expect(onSelectionChange).toHaveBeenCalledTimes(1);
    expect(onLassoStart).toHaveBeenCalledWith({ keys: [] });
    await element.updateComplete;
    expect(
      element.shadowRoot!.querySelector('[role="status"]')!.textContent,
    ).toBe('2 items selected');
    expect(onLassoEnd).toHaveBeenCalledWith({
      keys: [1, 2],
      cancelled: false,
    });
  });

  it('leaves partly covered items out in contain mode', async () => {
    const element = await setup({ lassoIntersectMode: 'contain' });
    emitPointer(getItems(element), 'pointerdown', 150, 15);
    emitPointer(window, 'pointermove', -5, 45);
    emitPointer(window, 'pointerup', -5, 45);
    expect(keys(element)).toEqual([1]);
  });

  it('adds with Ctrl and toggles with Ctrl+Shift', async () => {
    const element = await setup();
    emitDrag(element, 1, 15);
    emitDrag(element, 35, 45, { ctrlKey: true });
    expect(keys(element)).toEqual([0, 2]);
    emitDrag(element, 35, 75, { ctrlKey: true, shiftKey: true });
    expect(keys(element)).toEqual([0, 3]);
  });

  it('toggles with Cmd alone when asked to', async () => {
    const element = await setup({ lassoModifierBehavior: 'toggle' });
    emitDrag(element, 1, 25);
    emitDrag(element, 15, 45, { metaKey: true });
    expect(keys(element)).toEqual([0, 2]);
  });

  it('restores the selection on Escape or a cancelled pointer', async () => {
    const onSelectionChange = vi.fn();
    const onLassoEnd = vi.fn();
    const element = await setup({ onSelectionChange, onLassoEnd });
    emitDrag(element, 1, 15);
    onSelectionChange.mockClear();
    emitPointer(getItems(element), 'pointerdown', 150, 35);
    emitPointer(window, 'pointermove', 50, 75);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(keys(element)).toEqual([0]);
    expect(onSelectionChange).not.toHaveBeenCalled();
    expect(onLassoEnd).toHaveBeenLastCalledWith({
      keys: [0],
      cancelled: true,
    });
    emitPointer(getItems(element), 'pointerdown', 150, 35);
    emitPointer(window, 'pointermove', 50, 75);
    emitPointer(window, 'pointercancel', 50, 75);
    expect(keys(element)).toEqual([0]);
  });

  it('treats a press under the threshold as a click that clears', async () => {
    const onLassoStart = vi.fn();
    const element = await setup({ onLassoStart, lassoThreshold: 10 });
    emitDrag(element, 1, 15);
    emitPointer(getItems(element), 'pointerdown', 150, 35);
    emitPointer(window, 'pointermove', 147, 36);
    emitPointer(window, 'pointerup', 147, 36);
    expect(keys(element)).toEqual([]);
    expect(onLassoStart).toHaveBeenCalledTimes(1);
  });

  it('takes its settings from attributes too', async () => {
    const element = await setup();
    element.setAttribute('lasso-intersect-mode', 'contain');
    emitDrag(element, 15, 45);
    expect(keys(element)).toEqual([]);
  });

  it('never selects items that cannot be selected', async () => {
    const element = await setup({
      selectionOptions: { isItemSelectable: (_, key) => key !== 2 },
    });
    emitDrag(element, 15, 65);
    expect(keys(element)).toEqual([1, 3]);
  });

  it('leaves touch to scrolling and ignores presses on items', async () => {
    const element = await setup();
    emitPointer(getItems(element), 'pointerdown', 150, 15, {
      pointerType: 'touch',
    });
    emitPointer(window, 'pointermove', 50, 45, { pointerType: 'touch' });
    const row = element.shadowRoot!.querySelector('[data-key="0"]')!;
    emitPointer(row, 'pointerdown', 1, 1);
    emitPointer(window, 'pointermove', 50, 90);
    expect(element.shadowRoot!.querySelector('[part="lasso"]')).toBeNull();
    expect(keys(element)).toEqual([]);
  });

  it('does nothing in single mode or once the option is off', async () => {
    const element = await setup({ selectionMode: 'single' });
    emitDrag(element, 15, 45);
    element.selectionMode = 'multiple';
    element.lassoSelection = false;
    emitDrag(element, 15, 45);
    expect(keys(element)).toEqual([]);
  });

  it('keeps a keyboard way to select the same range', async () => {
    const element = await setup({ selectionOptions: {} });
    const press = (key: number, init: KeyboardEventInit = {}) =>
      element
        .shadowRoot!.querySelector(`[data-key="${key}"]`)!
        .dispatchEvent(
          new KeyboardEvent('keydown', { key: ' ', bubbles: true, ...init }),
        );
    press(1);
    press(3, { shiftKey: true });
    expect(keys(element)).toEqual([1, 2, 3]);
  });

  it('scrolls while the pointer rests at the edge and stops on release', async () => {
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) =>
      frames.push(run),
    );
    const cancel = vi.fn();
    vi.stubGlobal('cancelAnimationFrame', cancel);
    const element = await setup({ autoScrollSpeed: 'fast' });
    const items = getItems(element);
    items.style.overflowY = 'auto';
    Object.defineProperty(items, 'scrollHeight', { value: 900 });
    Object.defineProperty(items, 'clientHeight', { value: 400 });
    emitPointer(items, 'pointerdown', 150, 100);
    emitPointer(window, 'pointermove', 50, 390);
    frames.pop()!(0);
    expect(items.scrollTop).toBe(20);
    emitPointer(window, 'pointerup', 50, 390);
    expect(cancel).toHaveBeenCalled();
  });

  it('keeps rows a virtual list dropped', async () => {
    const element = await setup();
    emitPointer(getItems(element), 'pointerdown', 150, 1);
    emitPointer(window, 'pointermove', 50, 25);
    element.shadowRoot!.querySelector('[data-key="0"]')!.remove();
    emitPointer(window, 'pointermove', 50, 45);
    emitPointer(window, 'pointerup', 50, 45);
    expect(keys(element)).toEqual([0, 1, 2]);
  });

  it('drops the drag and its listeners when the element is removed', async () => {
    const onSelectionChange = vi.fn();
    const element = await setup({ onSelectionChange });
    emitPointer(getItems(element), 'pointerdown', 150, 1);
    emitPointer(window, 'pointermove', 50, 25);
    element.remove();
    emitPointer(window, 'pointermove', 50, 90);
    emitPointer(window, 'pointerup', 50, 90);
    expect(keys(element)).toEqual([]);
    expect(onSelectionChange).not.toHaveBeenCalled();
  });
});
