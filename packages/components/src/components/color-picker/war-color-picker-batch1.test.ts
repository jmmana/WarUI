import { afterEach, describe, expect, it, vi } from 'vitest';
import { html } from 'lit';
import './war-color-picker.js';
import './war-color-picker-disc.js';
import './war-color-picker-layout.js';
import './war-color-picker-overlay.js';
import './war-color-picker-responsive.js';
import './formats.js';
import type { WarColorPicker } from './war-color-picker.js';
import { parseColor, serializeColor } from './color.js';
import type {
  WarColorPickerPanel,
  WarColorPickerSlotContext,
  WarColorPickerValueEvent,
} from './types.js';

const initial = { h: 210, s: 60, v: 80, a: 1 };
const valueOf = (h: number, a = 1) => serializeColor({ ...initial, h, a });
async function mount(props: Partial<WarColorPicker> = {}) {
  const element = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(element, { defaultValue: initial }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
function surface(element: WarColorPicker, panel = 'area') {
  return element.shadowRoot!.querySelector<HTMLElement>(
    `[data-panel="${panel}"] [role="slider"]`,
  )!;
}
function key(element: HTMLElement, key = 'ArrowRight') {
  element.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );
}
function rect(element: HTMLElement, x = 0, y = 0, width = 200, height = 100) {
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({
    x,
    y,
    left: x,
    top: y,
    width,
    height,
    right: x + width,
    bottom: y + height,
    toJSON: () => ({}),
  });
}
function pointer(element: EventTarget, type: string, x: number, y: number) {
  element.dispatchEvent(
    new PointerEvent(type, {
      pointerId: 1,
      clientX: x,
      clientY: y,
      bubbles: true,
      composed: true,
    }),
  );
}
function panelNames(element: WarColorPicker) {
  return [
    ...element.shadowRoot!.querySelectorAll<HTMLElement>('[data-panel]'),
  ].map((p) => p.dataset.panel);
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker foundation features', () => {
  it('COLO-A01-F01 renders the default inline surfaces and preserves SV when hue changes', async () => {
    const e = await mount();
    expect(panelNames(e)).toEqual(['area', 'hue']);
    expect(e.shadowRoot!.querySelector('.trigger')).toBeNull();
    expect(surface(e).getAttribute('aria-valuenow')).toBe('60');
    expect(surface(e).getAttribute('aria-valuetext')).toContain(
      '80 percent value',
    );
    expect(surface(e, 'hue').getAttribute('aria-valuemax')).toBe('360');
    key(surface(e, 'hue'));
    await e.updateComplete;
    expect(parseColor(e.currentValue)!.s).toBeCloseTo(60, 0);
    expect(parseColor(e.currentValue)!.v).toBeCloseTo(80, 0);
    rect(surface(e));
    pointer(surface(e), 'pointerdown', 50, 25);
    pointer(document, 'pointerup', 50, 25);
    await e.updateComplete;
    expect(surface(e).getAttribute('aria-valuenow')).toBe('25');
    expect(surface(e).getAttribute('aria-valuetext')).toContain(
      '75 percent value',
    );
    expect(e.shadowRoot!.querySelector('style')!.textContent).toContain(
      'left: 25%',
    );
  });
  it('COLO-A01-F02 separates live input from single commits and restores rejected controlled values', async () => {
    const e = await mount({ format: 'hsv' });
    const input = vi.fn(),
      change = vi.fn();
    e.addEventListener('valueInput', input);
    e.addEventListener('valueChange', change);
    rect(surface(e));
    pointer(surface(e), 'pointerdown', 40, 30);
    pointer(document, 'pointermove', 60, 40);
    expect(input).toHaveBeenCalledTimes(2);
    expect(change).not.toHaveBeenCalled();
    pointer(document, 'pointerup', 60, 40);
    expect(change).toHaveBeenCalledTimes(1);
    expect(
      (change.mock.calls[0]![0] as CustomEvent<WarColorPickerValueEvent>).detail
        .format,
    ).toBe('hsv');
    change.mockClear();
    pointer(surface(e), 'pointerdown', 100, 40);
    pointer(document, 'pointerup', 60, 40);
    expect(change).not.toHaveBeenCalled();
    e.value = initial;
    await e.updateComplete;
    input.mockClear();
    change.mockClear();
    e.value = { ...initial, h: 120 };
    await e.updateComplete;
    expect(input).not.toHaveBeenCalled();
    expect(change).not.toHaveBeenCalled();
    key(surface(e, 'hue'));
    await e.updateComplete;
    expect(change).toHaveBeenCalledTimes(1);
    expect(parseColor(e.currentValue)!.h).toBe(120);
    e.addEventListener('valueChange', (event) => {
      e.value = (event as CustomEvent<WarColorPickerValueEvent>).detail.value;
    });
    key(surface(e, 'hue'));
    await e.updateComplete;
    expect(parseColor(e.currentValue)!.h).toBe(121);
  });
  it('COLO-A01-F03 snaps alpha, serializes opacity and commits once when alpha is hidden', async () => {
    const e = await mount({
      showAlpha: true,
      alphaStep: 0.1,
      defaultValue: { ...initial, a: 0.2 },
    });
    expect(e.currentValue.length).toBe(9);
    key(surface(e, 'alpha'));
    await e.updateComplete;
    expect(
      Number(surface(e, 'alpha').getAttribute('aria-valuenow')),
    ).toBeCloseTo(0.3);
    expect(surface(e, 'alpha').getAttribute('aria-valuetext')).toBe(
      '30 percent opacity',
    );
    expect(
      surface(e, 'alpha').querySelector('canvas')!.getAttribute('aria-hidden'),
    ).toBe('true');
    key(surface(e, 'alpha'), 'Home');
    await e.updateComplete;
    expect(parseColor(e.currentValue)!.a).toBe(0);
    const change = vi.fn();
    e.addEventListener('valueChange', change);
    e.showAlpha = false;
    await e.updateComplete;
    expect(change).toHaveBeenCalledTimes(1);
    expect(e.currentValue.length).toBe(7);
    expect(surface(e, 'alpha')).toBeNull();
    e.value = { ...initial, a: 0.2 };
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await e.updateComplete;
    expect(parseColor(e.currentValue)!.a).toBe(1);
    expect(warning).toHaveBeenCalled();
  });
  it('COLO-A01-F04 blocks disabled and readonly editing and cancels active gestures', async () => {
    const e = await mount({ showAlpha: true });
    const change = vi.fn(),
      input = vi.fn();
    e.addEventListener('valueChange', change);
    e.addEventListener('valueInput', input);
    e.readonly = true;
    await e.updateComplete;
    expect(surface(e).tabIndex).toBe(0);
    expect(surface(e).getAttribute('aria-readonly')).toBe('true');
    key(surface(e));
    pointer(surface(e), 'pointerdown', 10, 10);
    pointer(document, 'pointerup', 10, 10);
    expect(input).not.toHaveBeenCalled();
    expect(change).not.toHaveBeenCalled();
    e.readonly = false;
    await e.updateComplete;
    rect(surface(e));
    pointer(surface(e), 'pointerdown', 10, 10);
    e.disabled = true;
    await e.updateComplete;
    pointer(document, 'pointerup', 50, 50);
    expect(change).not.toHaveBeenCalled();
    expect(surface(e).tabIndex).toBe(-1);
    expect(surface(e).getAttribute('aria-disabled')).toBe('true');
    e.disabled = false;
    e.displayMode = 'popover';
    await e.updateComplete;
    e.show();
    await e.updateComplete;
    expect(e.isOpen).toBe(true);
    e.disabled = true;
    await e.updateComplete;
    expect(e.isOpen).toBe(false);
    e.show();
    expect(e.isOpen).toBe(false);
  });
  it('COLO-A01-F05 opens, focuses, closes and requests controlled open with reasons', async () => {
    const e = await mount({ displayMode: 'popover' });
    const events: string[] = [];
    e.addEventListener('openChange', (event) =>
      events.push((event as CustomEvent<{ reason: string }>).detail.reason),
    );
    const trigger = e.shadowRoot!.querySelector<HTMLButtonElement>('button')!;
    trigger.click();
    await e.updateComplete;
    expect(e.isOpen).toBe(true);
    expect(e.shadowRoot!.activeElement).toBe(surface(e));
    key(surface(e), 'Escape');
    await e.updateComplete;
    expect(e.isOpen).toBe(false);
    expect(e.shadowRoot!.activeElement).toBe(trigger);
    e.show();
    await e.updateComplete;
    pointer(document.body, 'pointerdown', 0, 0);
    await e.updateComplete;
    expect(e.isOpen).toBe(false);
    e.closeOnSelect = true;
    e.show();
    await e.updateComplete;
    key(surface(e));
    await e.updateComplete;
    expect(e.isOpen).toBe(false);
    expect(events).toEqual([
      'trigger',
      'escape',
      'programmatic',
      'outside',
      'programmatic',
      'select',
    ]);
    e.open = false;
    await e.updateComplete;
    e.toggle();
    await e.updateComplete;
    expect(e.isOpen).toBe(false);
    expect(events.at(-1)).toBe('programmatic');
  });
  it('COLO-A01-F06 commits valid input once, reports invalid text and restores on Escape', async () => {
    const e = await mount({ displayMode: 'popover', trigger: 'input' });
    const input = e.shadowRoot!.querySelector<HTMLInputElement>('input')!,
      change = vi.fn(),
      invalid = vi.fn();
    e.addEventListener('valueChange', change);
    e.addEventListener('invalidInput', invalid);
    input.value = `  ${valueOf(90).toUpperCase()}  `;
    input.dispatchEvent(new Event('input'));
    key(input, 'Enter');
    input.dispatchEvent(new Event('blur'));
    await e.updateComplete;
    expect(change).toHaveBeenCalledTimes(1);
    expect(e.currentValue).toBe(valueOf(90));
    input.value = 'not-a-color';
    input.dispatchEvent(new Event('input'));
    key(input, 'Enter');
    await e.updateComplete;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(invalid).toHaveBeenCalledTimes(1);
    expect(e.currentValue).toBe(valueOf(90));
    expect(
      e.shadowRoot!.getElementById(input.getAttribute('aria-describedby')!),
    ).not.toBeNull();
    key(input, 'Escape');
    await e.updateComplete;
    expect(input.value).toBe(valueOf(90));
    const short = '#' + [10, 11, 12].map((n) => n.toString(16)).join('');
    input.value = short;
    input.dispatchEvent(new Event('input'));
    input.dispatchEvent(new Event('blur'));
    await e.updateComplete;
    expect(e.currentValue.length).toBe(7);
    expect(parseColor(short)).toBeDefined();
    expect(parseColor(short + ';')).toBeUndefined();
    input.focus();
    input.setSelectionRange(2, 3);
    e.value = valueOf(30);
    await e.updateComplete;
    expect(input.selectionStart).toBe(2);
    expect(input.selectionEnd).toBe(3);
  });
  it('COLO-A01-F07 wires a custom trigger context and uses a separate anchor', async () => {
    let context: WarColorPickerSlotContext | undefined;
    const anchor = document.createElement('div');
    document.body.append(anchor);
    rect(anchor, 300, 100, 250, 30);
    const e = await mount({
      displayMode: 'popover',
      trigger: 'custom',
      anchorElement: anchor,
      triggerSlot: (c) => {
        context = c;
        return html`<button type="button">Paint</button>`;
      },
    });
    const trigger =
      e.shadowRoot!.querySelector<HTMLButtonElement>('.custom button')!;
    expect(e.triggerProps['aria-haspopup']).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(context!.value).toBe(e.currentValue);
    trigger.click();
    await e.updateComplete;
    await e.updateComplete;
    expect(context!.open).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(e.shadowRoot!.querySelector('style')!.textContent).toContain(
      'left: 300px',
    );
    e.hide();
    await e.updateComplete;
    expect(e.shadowRoot!.activeElement).toBe(trigger);
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    e.triggerSlot = () => html``;
    await e.updateComplete;
    e.show();
    expect(e.isOpen).toBe(false);
    expect(warning).toHaveBeenCalled();
  });
  it('COLO-A01-F08 presets preserve values and explicit panels override expanded defaults', async () => {
    const e = await mount();
    const original = e.currentValue;
    for (const size of ['compact', 'default', 'expanded'] as const) {
      e.size = size;
      await e.updateComplete;
      expect(e.currentValue).toBe(original);
      expect(surface(e).getAttribute('aria-valuenow')).toBe('60');
      expect(e.shadowRoot!.querySelector('style')!.textContent).toContain(
        `${size === 'compact' ? 180 : size === 'default' ? 240 : 320}px`,
      );
    }
    expect(panelNames(e)).toContain('inputs');
    expect(panelNames(e)).toContain('preview');
    e.panels = ['hue'];
    await e.updateComplete;
    expect(panelNames(e)).toEqual(['hue']);
    expect(WarColorPickerStyles()).toContain('min-height: 24px');
  });
  it('COLO-A01-F09 composes panels, deduplicates, falls back and supplies custom setters', async () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const e = await mount({ panels: ['hue', 'preview'] });
    const original = e.currentValue;
    expect(panelNames(e)).toEqual(['hue', 'preview']);
    expect(e.currentValue).toBe(original);
    e.panels = [];
    await e.updateComplete;
    expect(panelNames(e)).toEqual(['area', 'hue']);
    e.panels = ['alpha', 'alpha', 'unknown' as WarColorPickerPanel];
    await e.updateComplete;
    expect(panelNames(e)).toEqual(['alpha']);
    key(surface(e, 'alpha'), 'Home');
    await e.updateComplete;
    expect(parseColor(e.currentValue)!.a).toBe(0);
    expect(warning).toHaveBeenCalledTimes(3);
    let context: WarColorPickerSlotContext | undefined;
    e.panelSlots = {
      alpha: (c) => {
        context = c;
        return html`<button>Custom</button>`;
      },
    };
    await e.updateComplete;
    expect(context!.value).toBe(e.currentValue);
    context!.setValue({ ...initial, a: 0.5 });
    await e.updateComplete;
    expect(parseColor(e.currentValue)!.a).toBeCloseTo(0.5, 2);
  });
  it('COLO-A01-F10 orders DOM panels, appends omitted IDs and preserves panel focus', async () => {
    const e = await mount({ panels: ['area', 'hue', 'inputs', 'preview'] });
    const hue = surface(e, 'hue');
    hue.focus();
    e.panelOrder = ['inputs', 'alpha', 'hue'];
    await e.updateComplete;
    expect(panelNames(e)).toEqual(['inputs', 'hue', 'area', 'preview']);
    expect(e.shadowRoot!.activeElement).toBe(hue);
    expect(surface(e, 'hue')).toBe(hue);
    expect(
      e
        .shadowRoot!.querySelector('[data-panel="preview"]')!
        .hasAttribute('tabindex'),
    ).toBe(false);
  });
  it('COLO-A01-F11 reflects orientation, normalizes position and retains arrow mapping', async () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const e = await mount({
      sliderOrientation: 'vertical',
      showAlpha: true,
      format: 'hsv',
    });
    expect(surface(e, 'hue').getAttribute('aria-orientation')).toBe('vertical');
    expect(warning).toHaveBeenCalledTimes(1);
    key(surface(e, 'hue'), 'ArrowUp');
    key(surface(e, 'hue'), 'ArrowRight');
    await e.updateComplete;
    expect(parseColor(e.currentValue)!.h).toBe(212);
    rect(surface(e, 'hue'), 0, 0, 24, 100);
    pointer(surface(e, 'hue'), 'pointerdown', 12, 50);
    pointer(document, 'pointerup', 12, 50);
    await e.updateComplete;
    expect(parseColor(e.currentValue)!.h).toBe(180);
    e.sliderPosition = 'start';
    await e.updateComplete;
    expect(panelNames(e)).toEqual(['hue', 'alpha', 'area']);
    e.sliderOrientation = 'horizontal';
    e.sliderPosition = 'top';
    await e.updateComplete;
    expect(surface(e, 'hue').getAttribute('aria-orientation')).toBe(
      'horizontal',
    );
  });
  it('COLO-A01-F12 matches dropdown width, clamps narrow anchors and flips above collisions', async () => {
    const e = await mount({
      displayMode: 'dropdown',
      trigger: 'input',
      minPanelWidth: 220,
    });
    const trigger = e.shadowRoot!.querySelector<HTMLElement>('.trigger')!;
    rect(trigger, 20, 50, 350, 30);
    e.show();
    await e.updateComplete;
    await e.updateComplete;
    expect(e.shadowRoot!.querySelector('style')!.textContent).toContain(
      'width: 350px',
    );
    const panel = e.shadowRoot!.querySelector<HTMLElement>('.overlay')!;
    rect(panel, 20, 80, 350, 250);
    rect(trigger, 20, window.innerHeight - 40, 100, 30);
    window.dispatchEvent(new Event('resize'));
    await e.updateComplete;
    expect(e.shadowRoot!.querySelector('style')!.textContent).toContain(
      'width: 220px',
    );
    expect(panel.dataset.placement).toBe('top');
    expect(panel.getAttribute('role')).toBe('dialog');
    expect(panel.querySelector('.arrow')).toBeNull();
    key(surface(e), 'Escape');
    await e.updateComplete;
    expect(e.isOpen).toBe(false);
  });
});
import { pickerStyles } from './styles.js';
function WarColorPickerStyles() {
  return pickerStyles.cssText;
}
