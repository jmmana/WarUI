import { afterEach, describe, expect, it } from 'vitest';
import { $, create, settle } from './select-test-kit.js';
import { position } from './select-position.js';
import { haptic } from './select-touch.js';

afterEach(() => document.body.replaceChildren());
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const options = (el: Element) =>
  (el as unknown as { renderRoot: ParentNode }).renderRoot.querySelectorAll(
    '[role="option"]',
  );

describe('WarSelect docs demos run the behaviour they describe', () => {
  it('A24-F02 unstyled reflects', async () => {
    const el = await create();
    el.toggleAttribute('unstyled', true);
    await el.updateComplete;
    expect((el as unknown as { unstyled: boolean }).unstyled).toBe(true);
  });

  it('A24-F08 popup flips near the bottom edge', () => {
    const anchor = { top: 560, bottom: 590, left: 40, right: 240 };
    const input = {
      anchor,
      panel: { width: 200, height: 300 },
      viewport: { width: 800, height: 600 },
      side: 'bottom' as const,
      align: 'start' as const,
      offset: 4,
      rtl: false,
    };
    expect(position(input).side).toBe('top');
    expect(
      position({ ...input, anchor: { ...anchor, top: 20, bottom: 50 } }).side,
    ).toBe('bottom');
  });

  it('A24-F13 loads options and shows loading', async () => {
    const el = await create({
      options: [],
      loader: () =>
        new Promise((r) => setTimeout(() => r(['Alpha', 'Beta']), 100)),
    });
    el.show();
    await wait(30);
    await settle(el);
    expect($(el, 'trigger').getAttribute('aria-busy')).toBe('true');
    await wait(300);
    await settle(el);
    expect(options(el)).toHaveLength(2);
  });

  it('A24-F14 virtualises 10000 options', async () => {
    const el = await create({
      options: Array.from({ length: 10000 }, (_, i) => `Row ${i}`),
      virtual: true,
    });
    el.show();
    await settle(el);
    expect(options(el).length).toBeGreaterThan(0);
    expect(options(el).length).toBeLessThan(200);
  });

  it('A24-F24 lists server labels with counts', async () => {
    const el = await create({
      options: [
        { value: 'es', label: 'Spain (120)' },
        { value: 'pe', label: 'Peru (45)' },
      ],
    });
    el.show();
    await settle(el);
    expect([...options(el)].map((o) => o.textContent.trim())[0]).toContain(
      '(120)',
    );
  });

  it('A29-F11 part styles go through the CSSOM', async () => {
    const el = await create({
      partStyles: { trigger: { 'border-radius': '2px' } },
    });
    await settle(el);
    const trigger = (
      el as unknown as { renderRoot: ParentNode }
    ).renderRoot.querySelector<HTMLElement>('[part~="trigger"]');
    expect(trigger?.style.getPropertyValue('border-radius')).toBe('2px');
  });

  it('A29-F12 no method uses eval or new Function', async () => {
    const el = await create();
    const sources: string[] = [];
    for (
      let p = Object.getPrototypeOf(el) as object | null;
      p && p !== HTMLElement.prototype;
      p = Object.getPrototypeOf(p) as object | null
    )
      for (const key of Object.getOwnPropertyNames(p)) {
        const fn = Object.getOwnPropertyDescriptor(p, key)?.value as unknown;
        if (typeof fn === 'function') sources.push(String(fn));
      }
    expect(sources.length).toBeGreaterThan(5);
    expect(
      sources.filter((s) => /\beval\s*\(|new\s+Function\s*\(/.test(s)),
    ).toEqual([]);
  });

  it('A19-F21 haptic is a boolean and silent without the API', () => {
    expect(typeof haptic()).toBe('boolean');
  });

  it('A30-F27 streams open, change and close in order', async () => {
    const el = await create();
    const stream: string[] = [];
    for (const name of ['war-open', 'war-change', 'war-close'])
      el.addEventListener(name, () => stream.push(name));
    el.show();
    await settle(el);
    (el as unknown as { setValue(v: unknown): void }).setValue('Banana');
    el.hide();
    await settle(el);
    expect(stream).toEqual(['war-open', 'war-change', 'war-close']);
  });
});
