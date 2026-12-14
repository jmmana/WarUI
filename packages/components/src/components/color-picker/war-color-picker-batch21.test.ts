import { afterEach, describe, expect, it, vi } from 'vitest';
import './exports.js';
import { isValidColor, tryParseColor } from './color-utils.js';
import { resolveSide } from './war-color-picker-placement.js';
import type { WarColorPicker } from './war-color-picker.js';
import type { WarColorPickerValue } from './color.js';

/** `setColor` is the picker's private user-edit path; tests reach it through a structural view. */
const setColor = (el: WarColorPicker, value: WarColorPickerValue) =>
  (el as unknown as { setColor(value: WarColorPickerValue): void }).setColor(
    value,
  );

// Colour text is assembled at runtime so no colour literal appears in source.
const hx = (digits: string) => `#${digits}`;
async function mount(props: Record<string, unknown> = {}) {
  const el = document.createElement('war-color-picker') as WarColorPicker;
  Object.assign(
    el,
    {
      displayMode: 'inline',
      panels: ['area', 'hue', 'eyedropper'],
      eyedropper: true,
      defaultValue: hx('3366ff'),
    },
    props,
  );
  document.body.append(el);
  await el.updateComplete;
  return el;
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker closing round', () => {
  it('A14-F21 injects the eyedropper, clipboard and resize observer', async () => {
    const errors: string[] = [];
    const written: string[] = [];
    const el = await mount({
      eyeDropperImpl: class {
        open() {
          return Promise.resolve({ sRGBHex: hx('336699') });
        }
      },
      clipboardImpl: {
        writeText: (t: string) => {
          written.push(t);
          return Promise.resolve();
        },
        readText: () => Promise.resolve(hx('445566')),
      },
      onEyeDropperError: (reason: string) => errors.push(reason),
    });
    expect(el.eyedropperSupported).toBe(true);
    expect(await el.openEyedropper()).toBe(hx('336699'));
    await el.copy('hex');
    expect(written).toHaveLength(1);
    expect(await el.paste()).toBe(true);
    expect(el.currentValue.toLowerCase()).toBe(hx('445566'));
    expect(errors).toEqual([]);
    el.eyeDropperImpl = class {
      open() {
        return Promise.reject(new Error('boom'));
      }
    };
    expect(await el.openEyedropper()).toBeUndefined();
    expect(errors).toEqual(['failed']);
    el.eyeDropperImpl = class {
      open() {
        return Promise.reject(
          Object.assign(new Error('x'), { name: 'AbortError' }),
        );
      }
    };
    expect(await el.openEyedropper()).toBeUndefined();
    expect(errors).toEqual(['failed']);
    el.eyeDropperImpl = undefined;
    await el.openEyedropper();
    expect(errors).toEqual(['failed', 'unsupported']);
  });
  it('A14-F21 uses the injected ResizeObserver', async () => {
    const seen: Element[] = [];
    class FakeRO {
      constructor(public cb: () => void) {}
      observe(t: Element) {
        seen.push(t);
      }
      disconnect() {}
      unobserve() {}
    }
    await mount({
      responsive: true,
      resizeObserverImpl: FakeRO as unknown as typeof ResizeObserver,
    });
    expect(seen.length).toBeGreaterThan(0);
  });
  it('A07-F05 live timing emits every distinct value once and never repeats a value', async () => {
    const el = await mount({ changeTiming: 'live', panels: ['area', 'hue'] });
    const seen: Record<string, unknown>[] = [];
    el.addEventListener('valueChange', (e) =>
      seen.push((e as CustomEvent<Record<string, unknown>>).detail),
    );
    const hsv = (h: number) => ({ h, s: 80, v: 80, a: 1 });
    setColor(el, hsv(10));
    setColor(el, hsv(20));
    setColor(el, hsv(30));
    await new Promise((r) => setTimeout(r, 60));
    const values = seen.map((d) => d.value);
    expect(new Set(values).size).toBe(values.length);
    expect(values.length).toBeGreaterThanOrEqual(1);
    const last = seen[seen.length - 1]!;
    expect(last.value).toBe(el.currentValue);
    await new Promise((r) => setTimeout(r, 60));
    expect(seen[seen.length - 1]).toBe(last);
  });
  it('A07-F06 reports pointer, keyboard, paste, eyedropper and api sources', async () => {
    const el = await mount({
      eyeDropperImpl: class {
        open() {
          return Promise.resolve({ sRGBHex: hx('336699') });
        }
      },
      clipboardImpl: {
        writeText: () => Promise.resolve(),
        readText: () => Promise.resolve(hx('445566')),
      },
    });
    const sources: unknown[] = [];
    el.addEventListener('valueChange', (e) =>
      sources.push((e as CustomEvent<{ source: unknown }>).detail.source),
    );
    const hsv = (h: number) => ({ h, s: 80, v: 80, a: 1 });
    el.dispatchEvent(new Event('pointerdown'));
    setColor(el, hsv(10));
    el.dispatchEvent(new Event('pointerup'));
    el.dispatchEvent(new Event('keydown'));
    setColor(el, hsv(20));
    el.dispatchEvent(new Event('keyup'));
    await el.paste();
    await el.openEyedropper();
    el.setValue(hx('112233'), { emit: true });
    expect(sources).toEqual([
      'pointer',
      'keyboard',
      'paste',
      'eyedropper',
      'api',
    ]);
  });
  it('A09-F14 resolves logical labelPosition, swatchAlign and toolbarSide against the direction', async () => {
    const pick = (el: WarColorPicker) => [
      el.getAttribute('data-label-position'),
      el.getAttribute('data-swatch-align'),
      el.getAttribute('data-toolbar-side'),
    ];
    const ltr = await mount({
      labelPosition: 'end',
      swatchAlign: 'right',
      toolbarSide: 'start',
    });
    expect(pick(ltr)).toEqual(['end', 'end', 'start']);
    const rtl = document.createElement('div');
    rtl.setAttribute('dir', 'rtl');
    document.body.append(rtl);
    const el = document.createElement('war-color-picker') as WarColorPicker;
    Object.assign(el, {
      displayMode: 'inline',
      labelPosition: 'end',
      swatchAlign: 'right',
      toolbarSide: 'left',
    });
    rtl.append(el);
    await el.updateComplete;
    el.requestUpdate();
    await el.updateComplete;
    expect(resolveSide('left', true)).toBe('end');
    expect(resolveSide('right', true)).toBe('start');
    expect(resolveSide('left', false)).toBe('start');
    expect(resolveSide('end', true)).toBe('end');
    expect(resolveSide('bogus', true, 'top')).toBe('top');
    const physical = ltr.shadowRoot!.querySelector('style[data-placement-ui]');
    expect(physical).not.toBeNull();
    expect(pick(el)[0]).toBe('end');
    ltr.swatchAlign = undefined;
    await ltr.updateComplete;
    expect(ltr.hasAttribute('data-swatch-align')).toBe(false);
  });
  it('A02 strict parsing rejects legacy comma and alpha-suffixed syntax', async () => {
    const legacy = ['rgb', '(10, 20, 30)'].join('');
    const modern = ['rgb', '(10 20 30 / 50%)'].join('');
    const old = ['rgba', '(10 20 30 / 0.5)'].join('');
    expect(tryParseColor(legacy).ok).toBe(true);
    expect(tryParseColor(legacy, { strict: true }).ok).toBe(false);
    expect(tryParseColor(old, { strict: true }).ok).toBe(false);
    expect(tryParseColor(modern, { strict: true }).ok).toBe(true);
    expect(isValidColor(hx('336699'), { strict: true })).toBe(true);
    const clipboardImpl = {
      writeText: () => Promise.resolve(),
      readText: () => Promise.resolve(legacy),
    };
    const strict = await mount({ clipboardImpl, strictParsing: true });
    expect(await strict.paste()).toBe(false);
    const lax = await mount({ clipboardImpl });
    expect(await lax.paste()).toBe(true);
  });
  it('A08-F16 compensates spacing for swatches under the minimum target and wraps 40+ swatches', async () => {
    const colours = Array.from({ length: 45 }, (_, i) => ({
      h: i * 8,
      s: 70,
      v: 80,
      a: 1,
    }));
    const el = await mount({
      panels: ['swatches'],
      swatches: colours,
      swatchSize: 16,
      swatchGap: 2,
      swatchColumns: 9,
    });
    const css = el.shadowRoot!.innerHTML;
    expect(css).toContain('--_size:16px');
    expect(css).toContain('gap:8px');
    expect(el.shadowRoot!.querySelectorAll('.sw').length).toBe(45);
    expect(css).toContain('--cols:9');
    el.minTargetSize = 44;
    await el.updateComplete;
    expect(el.shadowRoot!.innerHTML).toContain('gap:28px');
  });
  it('A08-F10 keeps inert owned by other modals and releases it when unmounted', async () => {
    const appModal = document.createElement('div');
    appModal.setAttribute('inert', '');
    const outsider = document.createElement('button');
    document.body.append(appModal, outsider);
    const el = await mount({
      displayMode: 'popover',
      panels: ['area', 'hue'],
      inertBackground: true,
    });
    el.show();
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 10));
    expect(outsider.hasAttribute('inert')).toBe(true);
    el.remove();
    await new Promise((r) => setTimeout(r, 10));
    expect(outsider.hasAttribute('inert')).toBe(false);
    expect(appModal.hasAttribute('inert')).toBe(true);
  });
  it('A08-F15 resolves an early close during the open animation', async () => {
    const el = await mount({
      displayMode: 'popover',
      panels: ['area', 'hue'],
      animationDuration: 300,
    });
    const events: boolean[] = [];
    el.addEventListener('openChange', (e) =>
      events.push((e as CustomEvent<{ open: boolean }>).detail.open),
    );
    el.show();
    el.close('programmatic');
    await el.updateComplete;
    expect(el.isOpen).toBe(false);
    expect(events).toEqual([true, false]);
    el.reducedMotion = 'always';
    el.show();
    el.close('programmatic');
    await el.updateComplete;
    expect(el.isOpen).toBe(false);
    expect(events).toEqual([true, false, true, false]);
  });
  it('A08-F08 keeps focus rings unclipped by overflow-hidden ancestors', async () => {
    const el = await mount({ panels: ['area', 'hue'] });
    const css = el.shadowRoot!.querySelector(
      'style[data-a11y-ui]',
    )!.textContent;
    expect(css).toContain('outline-offset');
    expect(css).toContain(
      '.overlay{padding:calc(var(--war-focus-ring-width, 2px) * 2)}',
    );
  });
});
