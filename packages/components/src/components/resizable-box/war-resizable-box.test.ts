import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-resizable-box.js';
import {
  boxClamp,
  boxConstrain,
  boxLengthToPixels,
  boxParseHandles,
  boxParseRatio,
} from './resizable-box-model.js';

const context = {
  rem: 16,
  em: 10,
  viewportWidth: 1000,
  viewportHeight: 500,
  parent: 400,
};
const free = {
  minWidth: 0,
  maxWidth: Infinity,
  minHeight: 0,
  maxHeight: Infinity,
  ratio: 0,
  stepSize: 0,
  snapPoints: [] as number[],
  snapThreshold: 8,
};

afterEach(() => document.body.replaceChildren());

describe('resizable box model', () => {
  it('converts CSS lengths', () => {
    expect(boxLengthToPixels('2rem', context)).toBe(32);
    expect(boxLengthToPixels('50%', context)).toBe(200);
    expect(boxLengthToPixels('10vw', context)).toBe(100);
    expect(boxLengthToPixels(300, context)).toBe(300);
    expect(boxLengthToPixels('abc', context)).toBeUndefined();
    expect(boxLengthToPixels(null, context)).toBeUndefined();
  });

  it('clamps, steps and snaps', () => {
    expect(boxClamp(5, 10, 20)).toBe(10);
    const bounded = { ...free, minWidth: 100, maxWidth: 300 };
    expect(boxConstrain(50, 50, bounded).width).toBe(100);
    expect(boxConstrain(500, 50, bounded).width).toBe(300);
    expect(boxConstrain(133, 50, { ...free, stepSize: 20 }).width).toBe(140);
    expect(boxConstrain(295, 0, { ...free, snapPoints: [300] }).width).toBe(
      300,
    );
  });

  it('keeps the aspect ratio inside the bounds', () => {
    const ratio = { ...free, ratio: 2, minWidth: 200, maxHeight: 80 };
    const size = boxConstrain(500, 500, ratio);
    expect(size.width / size.height).toBeCloseTo(2);
    // The minimum wins over the maximum, as in CSS.
    expect(size.width).toBe(200);
    expect(boxParseRatio('16/9')).toBeCloseTo(1.777, 2);
    expect(boxParseRatio('4:3')).toBeCloseTo(1.333, 2);
  });

  it('parses handles and filters them by axis', () => {
    expect(boxParseHandles('e s se', 'both')).toEqual(['e', 's', 'se']);
    expect(boxParseHandles('all', 'horizontal')).toEqual(['e', 'w']);
    expect(boxParseHandles('none', 'both')).toEqual([]);
    expect(boxParseHandles('x e', 'vertical')).toEqual([]);
  });
});

describe('war-resizable-box', () => {
  it('sets sizes at once and resets', async () => {
    const box = document.createElement('war-resizable-box');
    box.width = '300';
    box.height = '120';
    document.body.append(box);
    expect(box.style.inlineSize).toBe('300px');
    box.setSize(200, 100);
    expect(box.style.inlineSize).toBe('200px');
    box.resetSize();
    expect(box.style.inlineSize).toBe('300px');
    await box.updateComplete;
    expect(box.getHandles()).toEqual(['e', 's', 'se']);
  });

  it('saves the size under its storage key', () => {
    localStorage.clear();
    const box = document.createElement('war-resizable-box');
    box.storageKey = 'k';
    document.body.append(box);
    box.setSize(222, 111);
    expect(localStorage.getItem('war-resizable-box:k')).toContain('"width"');
    box.clearSavedSize();
    expect(localStorage.getItem('war-resizable-box:k')).toBeNull();
  });

  it('finishes a tap that ends before the drag feature loads', async () => {
    const box = document.createElement('war-resizable-box');
    const ended = vi.fn();
    box.addEventListener('war-resize-end', ended);
    document.body.append(box);
    await box.updateComplete;
    const handle = box.shadowRoot!.querySelector<HTMLElement>('.handle.se')!;
    const init = { pointerId: 7, bubbles: true, cancelable: true, button: 0 };
    handle.dispatchEvent(new PointerEvent('pointerdown', init));
    handle.dispatchEvent(new PointerEvent('pointerup', init));
    await vi.waitFor(() => expect(ended).toHaveBeenCalled());
    expect(box.hasAttribute('data-war-resizing')).toBe(false);
  });
});
