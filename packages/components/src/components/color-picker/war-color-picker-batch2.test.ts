import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-disc.js';
import './war-color-picker-layout.js';
import './war-color-picker-overlay.js';
import './war-color-picker-responsive.js';
import './formats.js';
import { parseColor } from './color.js';
import {
  svToTriangle,
  triangleWeights,
  weightsToSv,
} from './war-color-picker-disc.js';
import type { WarColorPicker } from './war-color-picker.js';

const initial = { h: 210, s: 60, v: 80, a: 1 };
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
function key(element: HTMLElement, key = 'ArrowRight', shiftKey = false) {
  element.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      shiftKey,
      bubbles: true,
      composed: true,
    }),
  );
}
function button(element: WarColorPicker, action: string) {
  return element.shadowRoot!.querySelector<HTMLButtonElement>(
    `[data-action="${action}"]`,
  )!;
}
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker area A01 layout modes', () => {
  it('COLO-A01-F13 confirms or discards drafts in a modal', async () => {
    const other = document.createElement('div');
    document.body.append(other);
    const e = await mount({ displayMode: 'modal', commitMode: 'confirm' });
    const draft = vi.fn(),
      change = vi.fn();
    e.addEventListener('draftChange', draft);
    e.addEventListener('valueChange', change);
    e.show();
    await e.updateComplete;
    const dialog = e.shadowRoot!.querySelector('[role="dialog"]')!;
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(other.hasAttribute('inert')).toBe(true);
    const before = e.currentValue;
    key(surface(e, 'hue'));
    await e.updateComplete;
    expect(draft).toHaveBeenCalledTimes(1);
    expect(change).not.toHaveBeenCalled();
    button(e, 'cancel').click();
    await e.updateComplete;
    expect(e.currentValue).toBe(before);
    expect(change).not.toHaveBeenCalled();
    expect(other.hasAttribute('inert')).toBe(false);
    e.show();
    await e.updateComplete;
    button(e, 'apply').click();
    await e.updateComplete;
    expect(change).not.toHaveBeenCalled();
    e.show();
    await e.updateComplete;
    key(surface(e, 'hue'));
    button(e, 'apply').click();
    await e.updateComplete;
    expect(change).toHaveBeenCalledTimes(1);
    expect(e.isOpen).toBe(false);
  });
  it('COLO-A01-F13 live mode commits immediately and Escape discards a draft', async () => {
    const e = await mount({ displayMode: 'modal' });
    const change = vi.fn();
    e.addEventListener('valueChange', change);
    e.show();
    await e.updateComplete;
    key(surface(e, 'hue'));
    expect(change).toHaveBeenCalledTimes(1);
    expect(button(e, 'apply')).toBeNull();
    e.hide();
    e.commitMode = 'confirm';
    e.show();
    await e.updateComplete;
    const kept = e.currentValue;
    key(surface(e, 'hue'));
    surface(e, 'hue').dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        composed: true,
      }),
    );
    await e.updateComplete;
    expect(change).toHaveBeenCalledTimes(1);
    expect(e.currentValue).toBe(kept);
  });
  it('COLO-A01-F14 renders a bottom sheet that only the grab handle dismisses', async () => {
    const e = await mount({
      displayMode: 'bottom-sheet',
      sheetHeight: 'half',
    });
    e.show();
    await e.updateComplete;
    const sheet = e.shadowRoot!.querySelector<HTMLElement>('.bottom-sheet')!;
    expect(sheet.dataset.sheetHeight).toBe('half');
    const grab = e.shadowRoot!.querySelector<HTMLElement>('[data-grab]')!;
    const swipe = (target: EventTarget, from: number, to: number) => {
      target.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 2,
          clientY: from,
          bubbles: true,
        }),
      );
      target.dispatchEvent(
        new PointerEvent('pointerup', {
          pointerId: 2,
          clientY: to,
          bubbles: true,
        }),
      );
    };
    swipe(surface(e), 10, 200);
    expect(e.isOpen).toBe(true);
    swipe(grab, 10, 20);
    expect(e.isOpen).toBe(true);
    swipe(grab, 10, 200);
    await e.updateComplete;
    expect(e.isOpen).toBe(false);
    e.dismissOnSwipe = false;
    e.show();
    await e.updateComplete;
    swipe(e.shadowRoot!.querySelector('[data-grab]')!, 10, 200);
    expect(e.isOpen).toBe(true);
    button(e, 'close').click();
    await e.updateComplete;
    expect(e.isOpen).toBe(false);
  });
  it('COLO-A01-F15 flips, shifts and exposes the resolved placement', async () => {
    const e = await mount({
      displayMode: 'popover',
      trigger: 'swatch',
      placement: 'bottom-start',
      offset: 4,
    });
    const anchor = e.shadowRoot!.querySelector<HTMLElement>('.trigger')!;
    const box = (left: number, top: number, w: number, h: number) =>
      ({
        left,
        top,
        width: w,
        height: h,
        right: left + w,
        bottom: top + h,
        x: left,
        y: top,
        toJSON: () => ({}),
      }) as DOMRect;
    vi.spyOn(anchor, 'getBoundingClientRect').mockReturnValue(
      box(100, 700, 32, 32),
    );
    vi.stubGlobal('innerHeight', 768);
    vi.stubGlobal('innerWidth', 1024);
    const proto = HTMLElement.prototype;
    vi.spyOn(proto, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this.classList.contains('overlay')
        ? box(0, 0, 240, 200)
        : box(0, 0, 0, 0);
    });
    anchor.getBoundingClientRect = () => box(100, 700, 32, 32);
    e.show();
    await e.updateComplete;
    const overlay = () => e.shadowRoot!.querySelector<HTMLElement>('.overlay')!;
    expect(overlay().dataset.placement).toBe('top');
    e.flip = false;
    e.shift = true;
    await e.updateComplete;
    window.dispatchEvent(new Event('resize'));
    await e.updateComplete;
    expect(overlay().dataset.placement).toBe('bottom');
    expect(e.shadowRoot!.querySelector('style')!.textContent).toContain(
      'top: 560px',
    );
    e.placement = 'end';
    e.portalTarget = 'inline';
    await e.updateComplete;
    window.dispatchEvent(new Event('resize'));
    await e.updateComplete;
    expect(overlay().dataset.placement).toBe('end');
    expect(overlay().dataset.portal).toBe('inline');
  });
  function disc(element: WarColorPicker) {
    const node = element.shadowRoot!.querySelector<HTMLElement>('.disc')!;
    vi.spyOn(node, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 200,
      right: 200,
      bottom: 200,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    return node;
  }
  function drag(node: HTMLElement, x: number, y: number) {
    for (const [target, type] of [
      [node, 'pointerdown'],
      [document, 'pointerup'],
    ] as const)
      target.dispatchEvent(
        new PointerEvent(type, {
          pointerId: 3,
          clientX: x,
          clientY: y,
          bubbles: true,
          composed: true,
        }),
      );
  }
  it('COLO-A01-F16 maps wheel angle to hue, radius to saturation and hides the hue panel', async () => {
    const e = await mount({ variant: 'wheel' });
    expect(e.shadowRoot!.querySelector('[data-panel="hue"]')).toBeNull();
    const node = disc(e);
    drag(node, 200, 100);
    await e.updateComplete;
    const right = parseColor(e.currentValue)!;
    expect(right.h).toBeCloseTo(90, 0);
    expect(right.s).toBeCloseTo(100, 0);
    drag(node, 100, 150);
    await e.updateComplete;
    const below = parseColor(e.currentValue)!;
    expect(below.h).toBeCloseTo(180, 0);
    expect(below.s).toBeCloseTo(50, 0);
    const wheel = e.shadowRoot!.querySelector<HTMLElement>(
      '[data-surface="wheel"]',
    )!;
    key(wheel);
    await e.updateComplete;
    expect(wheel.getAttribute('aria-roledescription')).toBe('2D color wheel');
    const before = e.currentValue;
    e.variant = 'ring';
    await e.updateComplete;
    expect(e.currentValue).toBe(before);
    e.variant = 'wheel';
    e.wheelValueSlider = false;
    await e.updateComplete;
    expect(e.shadowRoot!.querySelector('[data-surface="value"]')).toBeNull();
  });
  it('COLO-A01-F17 keeps ring and triangle independent and converts losslessly', async () => {
    const e = await mount({ variant: 'triangle' });
    const node = disc(e);
    const before = e.currentValue;
    drag(node, 100, 8);
    await e.updateComplete;
    const ringHue = parseColor(e.currentValue)!;
    expect(ringHue.h).toBeCloseTo(0, 0);
    expect(parseColor(before)!.s).toBeCloseTo(parseColor(e.currentValue)!.s, 0);
    expect(
      e.shadowRoot!.querySelectorAll('[role="slider"][tabindex="0"]').length,
    ).toBeGreaterThanOrEqual(2);
    for (const [s, v] of [
      [100, 100],
      [0, 100],
      [40, 70],
    ] as const) {
      const p = svToTriangle(s, v, 1);
      const back = weightsToSv(triangleWeights(p.x, p.y, 1), 0);
      expect(back.s).toBeCloseTo(s, 5);
      expect(back.v).toBeCloseTo(v, 5);
    }
    const outside = weightsToSv(triangleWeights(5, 5, 1), 10);
    expect(outside.v).toBeGreaterThanOrEqual(0);
    e.triangleRotation = 'fixed';
    await e.updateComplete;
    expect(e.shadowRoot!.querySelector('.disc')).not.toBeNull();
  });
  it('COLO-A01-F18 inscribes the square in the ring and clamps thickness', async () => {
    const e = await mount({ variant: 'ring', ringThickness: 1 });
    const node = disc(e);
    drag(node, 100, 100);
    await e.updateComplete;
    const centre = parseColor(e.currentValue)!;
    expect(centre.s).toBeCloseTo(50, 0);
    expect(centre.v).toBeCloseTo(50, 0);
    drag(node, 100, 4);
    await e.updateComplete;
    expect(parseColor(e.currentValue)!.h).toBeCloseTo(0, 0);
    expect(parseColor(e.currentValue)!.s).toBeCloseTo(50, 0);
    const thumb = () =>
      e
        .shadowRoot!.querySelector('style')!
        .textContent.match(/thumb\.inner \{\s*left: ([\d.]+)%/)![1];
    e.value = { h: 0, s: 100, v: 100 };
    await e.updateComplete;
    const thin = Number(thumb());
    e.ringThickness = 60;
    await e.updateComplete;
    expect(Number(thumb())).not.toBe(thin);
    const aria = e.shadowRoot!.querySelector('[data-surface="inner"]')!;
    expect(aria.getAttribute('aria-roledescription')).toBe('2D color area');
  });
  it('COLO-A01-F19 applies keyboard steps and locks the dragged axis', async () => {
    const e = await mount({ keyboardStep: 2, largeStep: 24, format: 'hsv' });
    const hue = () => parseColor(e.currentValue)!.h;
    const start = hue();
    key(surface(e, 'hue'));
    expect(hue()).toBeCloseTo(start + 2, 0);
    key(surface(e, 'hue'), 'ArrowRight', true);
    expect(hue()).toBeCloseTo(start + 26, 0);
    key(surface(e, 'hue'), 'PageDown');
    expect(hue()).toBeCloseTo(start + 2, 0);
    key(surface(e, 'hue'), 'End');
    expect(parseColor(e.currentValue)!.h).toBeLessThanOrEqual(360);
    const box = surface(e);
    const rects = vi.spyOn(box, 'getBoundingClientRect');
    rects.mockReturnValue({
      left: 0,
      top: 0,
      width: 200,
      height: 100,
      right: 200,
      bottom: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    const fire = (type: string, x: number, y: number, shiftKey: boolean) =>
      (type === 'pointerdown' ? box : document).dispatchEvent(
        new PointerEvent(type, {
          pointerId: 4,
          clientX: x,
          clientY: y,
          shiftKey,
          bubbles: true,
          composed: true,
        }),
      );
    fire('pointerdown', 100, 50, false);
    fire('pointermove', 160, 20, true);
    const locked = parseColor(e.currentValue)!;
    expect(locked.s).toBeCloseTo(80, 0);
    expect(locked.v).toBeCloseTo(50, 0);
    fire('pointermove', 160, 20, false);
    expect(parseColor(e.currentValue)!.v).toBeCloseTo(80, 0);
    fire('pointerup', 160, 20, false);
    e.axisLockModifier = 'none';
    expect(getComputedStyle(box).touchAction).toBeDefined();
  });
  it('COLO-A01-F20 sizes fluidly and emits one resize event per frame', async () => {
    const callbacks: (() => void)[] = [];
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: () => void) {
          callbacks.push(cb);
        }
        observe() {}
        disconnect() {}
      },
    );
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      frames.push(cb);
      return frames.length;
    });
    const e = await mount({
      responsive: true,
      aspectRatio: '4:3',
      minSize: 150,
      maxSize: 400,
    });
    const css = e.shadowRoot!.querySelector('style')!.textContent;
    expect(css).toContain('min-width: 150px');
    expect(css).toContain('max-width: 400px');
    expect(css).toContain('aspect-ratio: 1.3333');
    const seen = vi.fn();
    e.addEventListener('pickerResize', seen);
    let width = 300;
    vi.spyOn(e, 'getBoundingClientRect').mockImplementation(
      () => ({ width, height: 200 }) as DOMRect,
    );
    callbacks.forEach((cb) => cb());
    callbacks.forEach((cb) => cb());
    expect(frames).toHaveLength(1);
    frames.shift()!(0);
    expect(seen).toHaveBeenCalledTimes(1);
    width = 150;
    callbacks.forEach((cb) => cb());
    frames.shift()!(0);
    await e.updateComplete;
    expect(seen).toHaveBeenCalledTimes(2);
    expect(
      e.shadowRoot!.querySelector('.panel')!.getAttribute('data-density'),
    ).toBe('compact');
    expect(surface(e).getAttribute('aria-valuenow')).toBe('60');
    vi.unstubAllGlobals();
  });
  it('COLO-A01-F21 switches display mode by media rules and keeps state', async () => {
    const listeners: (() => void)[] = [];
    const state = { narrow: false };
    vi.stubGlobal('matchMedia', (query: string) => ({
      get matches() {
        return query.includes('max-width') && state.narrow;
      },
      addEventListener: (_: string, cb: () => void) => listeners.push(cb),
      removeEventListener: () => {},
    }));
    const e = await mount({
      displayMode: 'popover',
      adaptiveRules: {
        default: 'popover',
        'max-width:600px': 'bottom-sheet',
      },
    });
    const seen = vi.fn();
    e.addEventListener('displayModeChange', seen);
    e.show();
    await e.updateComplete;
    key(surface(e, 'hue'));
    const value = e.currentValue;
    state.narrow = true;
    listeners.forEach((cb) => cb());
    await e.updateComplete;
    expect(e.displayMode).toBe('bottom-sheet');
    expect(e.currentValue).toBe(value);
    expect(e.isOpen).toBe(true);
    expect((seen.mock.calls[0]![0] as CustomEvent).detail).toEqual({
      previous: 'popover',
      next: 'bottom-sheet',
      rule: 'max-width:600px',
    });
    state.narrow = false;
    listeners.forEach((cb) => cb());
    expect(e.displayMode).toBe('popover');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    e.adaptiveRules = { x: 'nope' } as never;
    await e.updateComplete;
    expect(warn).toHaveBeenCalled();
    expect(e.displayMode).toBe('popover');
    vi.unstubAllGlobals();
  });
});
