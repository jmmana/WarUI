// MARK-A10-F06 and F07: which pane leads, how often the other follows, and the lock.
import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import { mdMake, mdPreview, mdRecord, mdTextarea } from './md-test-kit.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

/** A pane 100 high over 1100 of content, counting what is written to it. */
function setRoom(el: HTMLElement) {
  const state = { top: 0, writes: 0 };
  Object.defineProperties(el, {
    scrollHeight: { configurable: true, get: () => 1100 },
    clientHeight: { configurable: true, get: () => 100 },
    scrollTop: {
      configurable: true,
      get: () => state.top,
      set: (top: number) => {
        state.top = top;
        state.writes++;
      },
    },
  });
  return state;
}

async function make() {
  const el = await mdMake({
    defaultValue: 'a\n\nb',
    mode: 'split',
    syncScrollMode: 'proportional',
  });
  vi.useFakeTimers();
  const area = mdTextarea(el);
  const pane = mdPreview(el).parentElement!;
  const source = setRoom(area);
  const preview = setRoom(pane);
  const scroll = (from: HTMLElement, top: number) => {
    from.scrollTop = top;
    from.dispatchEvent(new Event('scroll'));
  };
  const frame = () => vi.advanceTimersByTime(20);
  return { el, area, pane, source, preview, scroll, frame };
}

describe('scroll sync', () => {
  it('moves the follower once a frame and reports it', async () => {
    const { el, area, preview, scroll, frame } = await make();
    const synced = mdRecord(el, 'war-previewscrollsync');
    scroll(area, 100);
    scroll(area, 500);
    expect(preview.writes).toBe(0);
    frame();
    expect(preview).toMatchObject({ top: 500, writes: 1 });
    expect(synced.map((e) => e.detail)).toEqual([
      { origin: 'source', line: expect.any(Number) as number, top: 500 },
    ]);
  });

  it('follows the preview and never answers its own scroll', async () => {
    const { area, pane, source, preview, scroll, frame } = await make();
    scroll(pane, 300);
    frame();
    expect(source.top).toBe(300);
    const before = preview.writes;
    area.dispatchEvent(new Event('scroll'));
    frame();
    expect(preview.writes).toBe(before);
    scroll(area, 700);
    frame();
    expect(preview.top).toBe(700);
  });

  it('leaves both panes alone while locked, also after a mode change', async () => {
    const { el, area, preview, scroll, frame } = await make();
    const changes = mdRecord(el, 'war-scrollsyncchange');
    el.syncScrollLocked = true;
    await el.updateComplete;
    scroll(area, 500);
    frame();
    expect(preview.writes).toBe(0);
    el.setMode('source');
    el.setMode('split');
    await el.updateComplete;
    expect(el.syncScrollLocked).toBe(true);
    el.syncScrollLocked = false;
    await el.updateComplete;
    expect(changes.map((e) => e.detail)).toEqual([
      { locked: true, direction: 'both' },
      { locked: false, direction: 'both' },
    ]);
  });

  it('keeps to its direction, and none stops it', async () => {
    const { el, area, pane, source, preview, scroll, frame } = await make();
    el.syncScrollDirection = 'source-to-preview';
    await el.updateComplete;
    scroll(pane, 300);
    frame();
    expect(source.writes).toBe(0);
    el.syncScrollDirection = 'none';
    await el.updateComplete;
    const before = preview.writes;
    scroll(area, 200);
    frame();
    expect(preview.writes).toBe(before);
  });

  it('does not take the focus', async () => {
    const { area, scroll, frame } = await make();
    const focused = document.activeElement;
    scroll(area, 500);
    frame();
    expect(document.activeElement).toBe(focused);
  });
});
