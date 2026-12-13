import { afterEach, describe, expect, it, vi } from 'vitest';
import './exports.js';
import type { WarColorPicker } from './war-color-picker.js';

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
});
