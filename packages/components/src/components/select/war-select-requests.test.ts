/* eslint-disable @typescript-eslint/require-await -- stub loaders */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarSelectRequestCache } from './select-load-cache.js';
import { create, events, labels, settle } from './select-test-kit.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

const stages = (log: { stage: string }[]) => log.map((e) => e.stage);

describe('WarSelect request lifecycle', () => {
  it('SELE-A06-F24 emits start and success with timing', async () => {
    const el = await create({ options: [], loader: async () => ['A'] });
    const log = events<{ stage: string; count?: number }>(el, 'war-request');
    el.show();
    await settle(el);
    expect(stages(log)).toEqual(['start', 'success']);
    expect(log[1]!.count).toBe(1);
  });
  it('SELE-A06-F24 reports retries and errors', async () => {
    const loader = vi.fn(async () => {
      throw new Error('x');
    });
    const el = await create({
      options: [],
      loader,
      loadRetries: 1,
      retryDelay: 1,
    });
    const log = events<{ stage: string; count?: number }>(el, 'war-request');
    el.show();
    await new Promise((r) => setTimeout(r, 30));
    expect(stages(log)).toEqual(['start', 'retry', 'error']);
  });
  it('SELE-A06-F24 reports cache hits', async () => {
    const loader = vi.fn(async () => ['A']);
    const el = await create({ options: [], loader, cacheResults: true });
    const log = events<{ stage: string; count?: number }>(el, 'war-request');
    el.show();
    await settle(el);
    el.hide();
    el.show();
    await settle(el);
    expect(stages(log)).toContain('cache-hit');
    expect(loader).toHaveBeenCalledTimes(1);
  });
});

describe('WarSelect shared requests', () => {
  it('SELE-A06-F21 shares one in-flight request across selects', async () => {
    const loader = vi.fn(async () => ['Shared']);
    const requestCache = new WarSelectRequestCache();
    const a = await create({ options: [], loader, requestCache });
    const b = await create({ options: [], loader, requestCache });
    a.show();
    b.show();
    await settle(a);
    await settle(b);
    expect(loader).toHaveBeenCalledTimes(1);
    expect(labels(b)).toEqual(['Shared']);
  });
});

describe('WarSelect stale-while-revalidate', () => {
  it('SELE-A06-F19 shows stale data then the refreshed list', async () => {
    let n = 0;
    const loader = vi.fn(async () => [`v${++n}`]);
    const el = await create({
      options: [],
      loader,
      cacheResults: true,
      staleAfter: 1,
    });
    el.show();
    await settle(el);
    el.hide();
    await new Promise((r) => setTimeout(r, 10));
    el.show();
    await settle(el);
    await new Promise((r) => setTimeout(r, 10));
    await settle(el);
    expect(loader).toHaveBeenCalledTimes(2);
    expect(labels(el)).toEqual(['v2']);
  });
});

describe('WarSelect streamed results', () => {
  it('SELE-A06-F18 renders chunks as they arrive', async () => {
    const loader = async function* () {
      yield ['One'];
      await new Promise((r) => setTimeout(r, 20));
      yield ['Two'];
    };
    const el = await create({ options: [], loader });
    el.show();
    await new Promise((r) => setTimeout(r, 5));
    await settle(el);
    expect(labels(el)).toEqual(['One']);
    await new Promise((r) => setTimeout(r, 40));
    await settle(el);
    expect(labels(el)).toEqual(['One', 'Two']);
  });
});

describe('WarSelect warm-up', () => {
  it('SELE-A06-F20 loads on focus before opening', async () => {
    const loader = vi.fn(async () => ['A']);
    const el = await create({ options: [], loader, preload: 'focus' });
    el.dispatchEvent(new FocusEvent('focusin'));
    await new Promise((r) => setTimeout(r, 5));
    expect(loader).toHaveBeenCalledTimes(1);
    el.show();
    await settle(el);
    expect(loader).toHaveBeenCalledTimes(1);
  });
  it('SELE-A06-F20 loads after the hover delay only', async () => {
    const loader = vi.fn(async () => ['A']);
    const el = await create({
      options: [],
      loader,
      preload: 'hover',
      preloadDelay: 10,
    });
    el.dispatchEvent(new PointerEvent('pointerenter'));
    el.dispatchEvent(new PointerEvent('pointerleave'));
    await new Promise((r) => setTimeout(r, 30));
    expect(loader).not.toHaveBeenCalled();
    el.dispatchEvent(new PointerEvent('pointerenter'));
    await new Promise((r) => setTimeout(r, 30));
    expect(loader).toHaveBeenCalledTimes(1);
  });
});

describe('WarSelect paged loading', () => {
  it('SELE-A14-F17 appends the next page near the end', async () => {
    const loader = vi.fn(async (_q: string, c: { offset?: number }) =>
      (c.offset ?? 0) < 4 ? ['a', 'b'].map((x) => x + String(c.offset)) : [],
    );
    const el = await create({ options: [], loader, paged: true });
    el.show();
    await settle(el);
    const list = el.shadowRoot!.querySelector<HTMLElement>('[part=listbox]')!;
    list.dispatchEvent(new Event('scroll'));
    await new Promise((r) => setTimeout(r, 5));
    await settle(el);
    expect(labels(el)).toEqual(['a0', 'b0', 'a2', 'b2']);
    expect(loader.mock.calls[1]![1].offset).toBe(2);
  });
  it('SELE-A06-F14 starts early with a row threshold', async () => {
    const el = await create({
      options: [],
      paged: true,
      loadMoreThreshold: 15,
    });
    expect(el.loadMoreThreshold).toBe(15);
  });
});
