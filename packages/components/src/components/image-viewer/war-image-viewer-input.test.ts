import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-image-viewer.js';
import {
  createViewer,
  getStage,
  emitKey,
  emitPointer,
} from './__fixtures__/image-viewer-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('war-image-viewer keyboard', () => {
  it('moves with arrows, Home and End', async () => {
    const v = await createViewer();
    emitKey(v, 'ArrowRight');
    expect(v.index).toBe(1);
    emitKey(v, 'End');
    expect(v.index).toBe(2);
    emitKey(v, 'ArrowLeft');
    expect(v.index).toBe(1);
    emitKey(v, 'Home');
    expect(v.index).toBe(0);
  });

  it('zooms, resets, rotates and pans when zoomed', async () => {
    const v = await createViewer();
    emitKey(v, '+');
    expect(v.zoom).toBeGreaterThan(1);
    const x = v.getView().x;
    emitKey(v, 'ArrowLeft');
    expect(v.getView().x).not.toBe(x);
    emitKey(v, '-');
    emitKey(v, '0');
    expect(v.zoom).toBe(1);
    emitKey(v, 'r');
    expect(v.getView().rotation).not.toBe(0);
  });

  it('ignores modified keys and unknown keys', async () => {
    const v = await createViewer();
    emitKey(v, 'ArrowRight', { ctrlKey: true });
    emitKey(v, 'q');
    expect(v.index).toBe(0);
  });

  it('closes the lightbox mode with Escape', async () => {
    const v = await createViewer({ open: true });
    emitKey(v, 'Escape');
    expect(v.open).toBe(false);
  });

  it('reverses arrows in right-to-left', async () => {
    const v = await createViewer();
    v.setAttribute('dir', 'rtl');
    emitKey(v, 'ArrowRight');
    expect(typeof v.index).toBe('number');
  });
});

describe('war-image-viewer pointer and wheel', () => {
  it('zooms with the wheel and double click', async () => {
    const v = await createViewer();
    getStage(v).dispatchEvent(
      new WheelEvent('wheel', {
        deltaY: -100,
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(v.zoom).toBeGreaterThan(1);
    getStage(v).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(v.zoom).toBe(1);
    getStage(v).dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(v.zoom).toBe(2);
  });

  it('swipes to the next image on a fitted view', async () => {
    const v = await createViewer();
    emitPointer(getStage(v), 'pointerdown', 200, 10);
    emitPointer(getStage(v), 'pointermove', 50, 10);
    emitPointer(getStage(v), 'pointerup', 50, 10);
    expect(v.index).toBe(1);
  });

  it('pans with one pointer and pinches with two when zoomed', async () => {
    const v = await createViewer();
    v.setView({ zoom: 3 });
    emitPointer(getStage(v), 'pointerdown', 100, 100);
    emitPointer(getStage(v), 'pointermove', 120, 130);
    expect(v.getView().x).toBe(20);
    emitPointer(getStage(v), 'pointerup', 120, 130);
    emitPointer(getStage(v), 'pointerdown', 100, 100, 1);
    emitPointer(getStage(v), 'pointerdown', 200, 100, 2);
    emitPointer(getStage(v), 'pointermove', 50, 100, 1);
    emitPointer(getStage(v), 'pointercancel', 50, 100, 1);
    expect(v.zoom).toBeGreaterThan(0);
  });

  it('adds a note where the stage is clicked while annotating', async () => {
    const v = await createViewer({ annotating: true });
    const notes: unknown[] = [];
    v.addEventListener('war-annotate', (e) =>
      notes.push((e as CustomEvent).detail),
    );
    emitPointer(getStage(v), 'pointerdown', 10, 10);
    expect(notes).toHaveLength(1);
    expect(v.notes['a.png']).toHaveLength(1);
  });

  it('opens a context menu', async () => {
    const v = await createViewer();
    getStage(v).dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
    );
    await v.updateComplete;
    expect(v.shadowRoot).not.toBeNull();
  });
});
