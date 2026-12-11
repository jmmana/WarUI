import { afterEach, describe, expect, it } from 'vitest';
import { $, create, events, labels, settle } from './select-test-kit.js';

afterEach(() => document.body.replaceChildren());

const many = Array.from({ length: 300 }, (_, i) => `Row ${i + 1}`);
const people = [
  { id: 'a1', name: 'Zoë Müller', email: 'zoe@example.org' },
  { id: 'b2', name: 'Bruno Díaz', email: 'bruno@example.org' },
];

async function type(el: Awaited<ReturnType<typeof create>>, text: string) {
  el.search(text);
  await settle(el);
}

describe('WarSelect performance features', () => {
  it('SELE-A14-F11 searches precomputed normalized keys once', async () => {
    const el = await create({
      options: people,
      optionLabel: 'name',
      searchFields: ['name', 'email'],
      indexSearch: true,
      searchable: true,
    });
    const built = events(el, 'war-index-built');
    el.show();
    await settle(el);
    await type(el, 'zoe mul');
    expect(labels(el)).toEqual(['Zoë Müller']);
    await type(el, 'bruno');
    expect(labels(el)).toEqual(['Bruno Díaz']);
    expect(built).toHaveLength(1);
  });

  it('SELE-A14-F12 narrows the previous result for a longer query', async () => {
    const el = await create({
      options: many,
      searchable: true,
      incrementalFilter: true,
    });
    el.show();
    await settle(el);
    await type(el, 'row 1');
    const first = (el as unknown as { scanned: number }).scanned;
    await type(el, 'row 10');
    const second = (el as unknown as { scanned: number }).scanned;
    expect(first).toBeLessThanOrEqual(300);
    expect(second).toBeLessThan(300);
    expect(labels(el)[0]).toBe('Row 10');
  });

  it('SELE-A14-F14 renders unchanged rows once', async () => {
    const el = await create({
      options: many.slice(0, 20),
      memoizeOptions: true,
    });
    const rendered = events(el, 'war-option-render');
    el.show();
    await settle(el);
    const initial = rendered.length;
    expect(initial).toBeGreaterThan(0);
    el.requestUpdate();
    await settle(el);
    expect(rendered).toHaveLength(initial);
  });

  it('SELE-A14-F15 builds no options before the first open', async () => {
    const el = await create({ options: many, lazyTemplates: true });
    expect(el.shadowRoot!.querySelectorAll('[role=option]')).toHaveLength(0);
    el.show();
    await settle(el);
    expect(
      el.shadowRoot!.querySelectorAll('[role=option]').length,
    ).toBeGreaterThan(0);
  });

  it('SELE-A14-F04 measures rows and reports their heights', async () => {
    const el = await create({
      options: many,
      virtual: true,
      measureItems: true,
      estimatedItemHeight: 40,
    });
    const measured = events<{ index: number; height: number }>(
      el,
      'war-item-measured',
    );
    const row = HTMLElement.prototype;
    Object.defineProperty(row, 'offsetHeight', {
      configurable: true,
      get() {
        return (this as HTMLElement).getAttribute('role') === 'option' ? 60 : 0;
      },
    });
    try {
      el.show();
      await settle(el);
      expect(measured.length).toBeGreaterThan(0);
      expect(measured[0]).toMatchObject({ index: 0, height: 60 });
      expect($(el, 'listbox')).toBeTruthy();
    } finally {
      Reflect.deleteProperty(row, 'offsetHeight');
    }
  });

  it('SELE-A14-F06 pins group headers', async () => {
    const el = await create({
      options: [{ label: 'G', options: ['a', 'b'] }],
      stickyGroupHeaders: true,
    });
    expect(el.hasAttribute('sticky-group-headers')).toBe(true);
  });

  it('SELE-A14-F19 keeps the scroll position when options change', async () => {
    const el = await create({ options: many, preserveScrollOnUpdate: true });
    el.show();
    await settle(el);
    const list = $(el, 'listbox');
    list.scrollTop = 120;
    el.options = [...many];
    await settle(el);
    expect(list.scrollTop).toBe(120);
  });

  it('SELE-A14-F25 recalculates when the list is resized', async () => {
    const seen: ResizeObserverCallback[] = [];
    const original = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
      constructor(callback: ResizeObserverCallback) {
        seen.push(callback);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    try {
      const el = await create({ options: many, virtual: true });
      const resized = events(el, 'war-viewport-resize');
      el.show();
      await settle(el);
      for (const callback of seen)
        callback(
          [
            { contentRect: { width: 100, height: 100 } },
          ] as unknown as ResizeObserverEntry[],
          undefined as unknown as ResizeObserver,
        );
      expect(resized.length).toBeGreaterThan(0);
    } finally {
      globalThis.ResizeObserver = original;
    }
  });

  it('SELE-A14-F26 reports destruction and leaves no nodes behind', async () => {
    const el = await create({
      options: many,
      virtual: true,
      lazyTemplates: true,
    });
    const gone = events(el, 'war-destroy');
    el.show();
    await settle(el);
    el.remove();
    expect(gone).toHaveLength(1);
    expect(document.body.children).toHaveLength(0);
  });
});
