import { describe, expect, it } from 'vitest';
import { createClickPopups, placePopup } from './click-popups.js';

const viewport = () => ({ width: 800, height: 600 });
const cell = { kind: 'cell' as const, rowId: 'r1', columnId: 'a' };
const header = { kind: 'header' as const, columnId: 'a' };
describe('GRID-A22-F32 click popups', () => {
  it('anchors below the target and stays in the viewport, flipping and mirroring', () => {
    expect(
      placePopup(
        { left: 100, top: 100, width: 80, height: 20 },
        { width: 240, height: 160 },
        { width: 800, height: 600 },
      ),
    ).toEqual({ left: 100, top: 120 });
    expect(
      placePopup(
        { left: 700, top: 560, width: 80, height: 20 },
        { width: 240, height: 160 },
        { width: 800, height: 600 },
      ),
    ).toEqual({ left: 560, top: 400 });
    expect(
      placePopup(
        { left: 300, top: 0, width: 100, height: 20 },
        { width: 240, height: 100 },
        { width: 800, height: 600 },
        true,
      ).left,
    ).toBe(160);
  });
  it('keeps one popup at a time unless stacking, and closes on outside click or Escape', async () => {
    const log: string[] = [];
    const p = createClickPopups({
      viewport,
      onPopupOpen: () => void log.push('open'),
      onPopupClose: () => void log.push('close'),
    });
    await p.openPopup(cell, { left: 0, top: 0, width: 10, height: 10 }, 'A');
    await p.openPopup(header, { left: 0, top: 0, width: 10, height: 10 }, 'B');
    expect(p.open()).toHaveLength(1);
    expect(log).toEqual(['open', 'close', 'open']);
    p.escape();
    expect(p.open()).toHaveLength(0);
    const stack = createClickPopups({ viewport, stacking: true });
    await stack.openPopup(cell, { left: 0, top: 0, width: 1, height: 1 }, 'A');
    await stack.openPopup(
      header,
      { left: 0, top: 0, width: 1, height: 1 },
      'B',
    );
    expect(stack.open()).toHaveLength(2);
  });
  it('shows loading for promised content, handles errors and closes when the target is gone', async () => {
    let gone = false;
    const p = createClickPopups({
      viewport,
      exists: () => !gone,
      closeOnScroll: true,
    });
    const pending = p.openPopup(
      cell,
      { left: 0, top: 0, width: 1, height: 1 },
      Promise.resolve('Loaded'),
    );
    expect(p.open()[0]).toMatchObject({ loading: true, content: null });
    await pending;
    expect(p.open()[0]).toMatchObject({ loading: false, content: 'Loaded' });
    await p.openPopup(
      header,
      { left: 0, top: 0, width: 1, height: 1 },
      Promise.reject(new Error('offline')),
    );
    expect(p.open()[0]).toMatchObject({ error: 'offline' });
    gone = true;
    p.refresh();
    expect(p.open()).toHaveLength(0);
    gone = false;
    await p.openPopup(cell, { left: 0, top: 0, width: 1, height: 1 }, 'A');
    p.scroll();
    expect(p.open()).toHaveLength(0);
  });
});
