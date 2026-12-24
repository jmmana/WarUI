// MARK-A10-F02 and F04: when a debounced preview renders, and what each render reports.
import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import { setDevMode } from '../../base/dev-warn.js';
import { mdMake, mdPreview, mdRecord, mdType } from './md-test-kit.js';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  setDevMode(false);
  document.body.replaceChildren();
});

async function make(props: Record<string, unknown> = {}) {
  const el = await mdMake({
    defaultValue: 'a',
    mode: 'split',
    previewUpdate: 'debounce',
    previewDebounceMs: 100,
    ...props,
  });
  const renders = mdRecord(el, 'war-previewrender');
  return { el, renders };
}

const shown = (el: Element) => mdPreview(el).textContent.trim();

describe('debounced preview', () => {
  it('renders after a pause, not before', async () => {
    vi.useFakeTimers();
    const { el, renders } = await make();
    const plans = mdRecord(el, 'war-previewschedule');
    await mdType(el, 'ab');
    vi.advanceTimersByTime(99);
    expect(renders).toHaveLength(0);
    vi.advanceTimersByTime(1);
    expect(renders).toHaveLength(1);
    expect(plans[0]!.detail).toEqual({ delayMs: 100 });
  });

  it('renders within the maximum wait while the typing goes on', async () => {
    vi.useFakeTimers();
    const { el, renders } = await make({ previewMaxWaitMs: 250 });
    for (let i = 0; i < 5; i++) {
      await mdType(el, `a${'b'.repeat(i + 1)}`);
      vi.advanceTimersByTime(60);
    }
    expect(renders).toHaveLength(1);
  });

  it('uses the pause when the maximum wait is shorter, and warns', async () => {
    vi.useFakeTimers();
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { el, renders } = await make({ previewMaxWaitMs: 10 });
    await mdType(el, 'ab');
    vi.advanceTimersByTime(99);
    expect(renders).toHaveLength(0);
    vi.advanceTimersByTime(1);
    expect(renders).toHaveLength(1);
    expect(warn).toHaveBeenCalled();
  });

  it('renders at most once a frame with no pause', async () => {
    vi.useFakeTimers();
    const { el, renders } = await make({ previewDebounceMs: 0 });
    await mdType(el, 'ab');
    await mdType(el, 'abc');
    expect(renders).toHaveLength(0);
    vi.advanceTimersByTime(20);
    expect(renders).toHaveLength(1);
    expect(shown(el)).toBe('abc');
  });

  it('flushes at once, also a value set by the program', async () => {
    vi.useFakeTimers();
    const { el, renders } = await make();
    el.value = 'next';
    el.refreshPreview();
    expect(shown(el)).toBe('next');
    await el.updateComplete;
    vi.advanceTimersByTime(500);
    expect(renders).toHaveLength(1);
  });

  it('renders nothing once the editor is removed', async () => {
    vi.useFakeTimers();
    const { el, renders } = await make({ previewDebounceMs: 0 });
    await mdType(el, 'ab');
    el.remove();
    vi.advanceTimersByTime(500);
    expect(renders).toHaveLength(0);
  });
});

describe('render lifecycle', () => {
  it('reports the start and the end of each render in pairs', async () => {
    const { el, renders } = await make({ previewUpdate: 'immediate' });
    const starts = mdRecord(el, 'war-previewstart');
    const busy: boolean[] = [];
    el.addEventListener('war-previewstart', () => busy.push(el.isRendering()));
    el.addEventListener('war-previewrender', () => busy.push(el.isRendering()));
    await mdType(el, 'ab');
    await mdType(el, 'abc');
    expect(starts.map((e) => e.detail['version'])).toEqual(
      renders.map((e) => e.detail['version']),
    );
    expect(busy).toEqual([true, false, true, false]);
    expect(renders[0]!.detail['durationMs']).toBeGreaterThanOrEqual(0);
    expect(el.isRendering()).toBe(false);
  });

  it('keeps the last preview after a failure and recovers', async () => {
    const { el, renders } = await make({ previewUpdate: 'immediate' });
    const errors = mdRecord(el, 'war-previewerror');
    const before = renders.length;
    el.extensions = { containers: true };
    el.registerContainer('boom', () => {
      throw new Error('no box');
    });
    await mdType(el, ':::boom\ntext\n:::');
    expect(errors.at(-1)!.detail).toMatchObject({ value: ':::boom\ntext\n:::' });
    expect((errors.at(-1)!.detail['error'] as Error).message).toBe('no box');
    expect(el.isRendering()).toBe(false);
    expect(renders).toHaveLength(before);
    expect(shown(el)).toBe('a');
    await mdType(el, 'back');
    expect(shown(el)).toBe('back');
  });
});
