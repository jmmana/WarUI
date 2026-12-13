import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-a11y.js';
import type { WarColorPicker } from './war-color-picker.js';

const hsv = (h: number, s = 80, v = 80, a = 1) => ({ h, s, v, a });
async function mount(props: Record<string, unknown> = {}) {
  const el = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(
    el,
    { displayMode: 'inline', panels: ['area', 'hue', 'alpha'] },
    props,
  );
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const q = (el: WarColorPicker, s: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(s);
const slider = (el: WarColorPicker, panel: string) =>
  q(el, `[data-panel="${panel}"] [role="slider"]`);
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker area A08 accessibility', () => {
  it('COLO-A08-F01 exposes the hue strip as one named slider with an integer range', async () => {
    const el = await mount({ value: hsv(210.4) });
    const hue = slider(el, 'hue')!;
    expect(hue.getAttribute('role')).toBe('slider');
    expect(hue.getAttribute('tabindex')).toBe('0');
    expect(hue.getAttribute('aria-valuemin')).toBe('0');
    expect(hue.getAttribute('aria-valuemax')).toBe('360');
    expect(hue.getAttribute('aria-valuenow')).toBe('210');
    expect(hue.getAttribute('aria-label')).toBe('Hue');
    expect(hue.getAttribute('aria-orientation')).toBe('horizontal');
    expect(el.getAxisElement('hue')).toBe(hue);
    el.sliderOrientation = 'vertical';
    el.hueLabel = 'Tone';
    await el.updateComplete;
    expect(hue.getAttribute('aria-label')).toBe('Tone');
    expect(hue.getAttribute('aria-orientation')).toBe('vertical');
    expect(hue.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });
  it('COLO-A08-F01 lets ariaLabelledBy win over hueLabel and keeps 360 inside the range', async () => {
    const el = await mount({ value: hsv(359.7), hueLabel: 'Tone' });
    const target = document.createElement('span');
    target.id = 'hue-name';
    document.body.append(target);
    el.ariaLabelledBy = 'hue-name';
    await el.updateComplete;
    const hue = slider(el, 'hue')!;
    expect(hue.getAttribute('aria-labelledby')).toBe('hue-name');
    expect(hue.hasAttribute('aria-label')).toBe(false);
    expect(Number(hue.getAttribute('aria-valuenow'))).toBeLessThanOrEqual(360);
  });
  it('COLO-A08-F02 reads the alpha slider as a percentage with opacity', async () => {
    const el = await mount({ value: hsv(210, 70, 80, 0.333) });
    const alpha = slider(el, 'alpha')!;
    expect(alpha.getAttribute('aria-valuemin')).toBe('0');
    expect(alpha.getAttribute('aria-valuemax')).toBe('100');
    expect(alpha.getAttribute('aria-valuenow')).toBe('33');
    expect(alpha.getAttribute('aria-valuetext')).toBe('33% opacity');
    el.value = hsv(210, 70, 80, 0);
    await el.updateComplete;
    expect(alpha.getAttribute('aria-valuetext')).toBe('fully transparent');
    el.value = hsv(210, 70, 80, 1);
    await el.updateComplete;
    expect(alpha.getAttribute('aria-valuetext')).toBe('fully opaque');
  });
  it('COLO-A08-F02 supports formatAlphaText, alphaLabel and removes the slider without showAlpha', async () => {
    const el = await mount({
      value: hsv(210, 70, 80, 0.75),
      panels: undefined,
      showAlpha: true,
      alphaLabel: 'Overlay',
      formatAlphaText: (p: number) => `${p} solid`,
    });
    const alpha = slider(el, 'alpha')!;
    expect(alpha.getAttribute('aria-label')).toBe('Overlay');
    expect(alpha.getAttribute('aria-valuetext')).toBe('75 solid');
    el.showAlpha = false;
    await el.updateComplete;
    expect(slider(el, 'alpha')).toBeNull();
  });

  const press = (
    el: WarColorPicker,
    target: HTMLElement,
    key: string,
    init: KeyboardEventInit = {},
  ) => {
    target.focus();
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    });
    target.dispatchEvent(event);
    return event;
  };
  const area = (el: WarColorPicker) => q(el, '[data-panel="area"] .area')!;

  it('COLO-A08-F03 combines both axes in one slider and moves them independently', async () => {
    const el = await mount({
      defaultValue: hsv(210, 60, 80),
      variant: 'square',
    });
    const a = area(el);
    expect(a.getAttribute('aria-valuenow')).toBe('60');
    expect(a.getAttribute('aria-valuetext')).toBe(
      'Saturation 60%, brightness 80%',
    );
    expect(
      el.shadowRoot!.querySelectorAll('[data-panel="area"] [role="slider"]')
        .length,
    ).toBe(1);
    press(el, a, 'ArrowRight');
    expect(el.getColor().s).toBe(61);
    expect(el.getColor().v).toBe(80);
    press(el, a, 'ArrowDown');
    expect(el.getColor().v).toBe(79);
    expect(el.getColor().s).toBe(61);
    el.value = hsv(210, 60, 0);
    await el.updateComplete;
    expect(a.getAttribute('aria-valuetext')).toContain('black');
  });
  it('COLO-A08-F03 exposes two named sliders in split mode', async () => {
    const el = await mount({
      defaultValue: hsv(210, 60, 80),
      variant: 'square',
      areaMode: 'split',
    });
    const sliders = el.shadowRoot!.querySelectorAll(
      '[data-panel="area"] [role="slider"]',
    );
    expect(sliders.length).toBe(2);
    expect(sliders[0]!.getAttribute('aria-label')).toBe('Saturation');
    expect(sliders[1]!.getAttribute('aria-label')).toBe('Brightness');
    press(el, sliders[1] as HTMLElement, 'ArrowRight');
    expect(el.getColor().v).toBe(81);
    expect(el.getColor().s).toBe(60);
    press(el, sliders[0] as HTMLElement, 'ArrowUp');
    expect(el.getColor().s).toBe(61);
    el.areaMode = 'combined';
    await el.updateComplete;
    expect(
      el.shadowRoot!.querySelectorAll('[data-panel="area"] [role="slider"]')
        .length,
    ).toBe(1);
  });
  it('COLO-A08-F04 steps per axis with Shift multiplier and Alt fine step without float noise', async () => {
    const el = await mount({
      defaultValue: hsv(100, 50, 50, 0.5),
      keyboardStepPerAxis: { h: 2 },
      shiftStepMultiplier: 5,
      fineStep: 0.1,
      onKeyStep: vi.fn(),
    });
    const hue = slider(el, 'hue')!;
    press(el, hue, 'ArrowRight');
    expect(el.getColor().h).toBe(102);
    press(el, hue, 'ArrowRight', { shiftKey: true });
    expect(el.getColor().h).toBe(112);
    press(el, hue, 'ArrowLeft', { altKey: true });
    expect(el.getColor().h).toBe(111.9);
    press(el, hue, 'ArrowRight', { altKey: true });
    press(el, hue, 'ArrowRight', { altKey: true });
    press(el, hue, 'ArrowRight', { altKey: true });
    expect(el.getColor().h).toBe(112.2);
    expect(el.onKeyStep).toHaveBeenCalledTimes(6);
    const event = press(el, hue, 'ArrowUp');
    expect(event.defaultPrevented).toBe(true);
  });
  it('COLO-A08-F04 clamps, and wraps hue only when wrapHue is on', async () => {
    const el = await mount({ defaultValue: hsv(359), keyboardStep: 5 });
    const hue = slider(el, 'hue')!;
    press(el, hue, 'ArrowRight');
    expect(el.getColor().h).toBe(0);
    document.body.replaceChildren();
    const wrapped = await mount({ defaultValue: hsv(2), wrapHue: true });
    press(wrapped, slider(wrapped, 'hue')!, 'ArrowLeft');
    expect(wrapped.getColor().h).toBe(1);
    wrapped.keyboardStep = 5;
    press(wrapped, slider(wrapped, 'hue')!, 'ArrowLeft');
    expect(wrapped.getColor().h).toBe(356);
    document.body.replaceChildren();
    const el2 = await mount({ defaultValue: hsv(2, 50, 50, 0.99) });
    const alpha = slider(el2, 'alpha')!;
    press(el2, alpha, 'ArrowRight');
    press(el2, alpha, 'ArrowRight');
    expect(el2.getColor().a).toBe(1);
  });
  it('COLO-A08-F05 moves in pages and jumps to the limits with Home and End', async () => {
    const el = await mount({
      defaultValue: hsv(120, 50, 50, 0.5),
      pageStep: 20,
      pageStepPerAxis: { a: 30 },
    });
    const hue = slider(el, 'hue')!;
    press(el, hue, 'PageUp');
    expect(el.getColor().h).toBe(140);
    press(el, hue, 'PageDown');
    press(el, hue, 'PageDown');
    expect(el.getColor().h).toBe(100);
    press(el, hue, 'Home');
    expect(el.getColor().h).toBe(0);
    const change = vi.fn();
    el.addEventListener('valueChange', change);
    press(el, hue, 'Home');
    expect(change).not.toHaveBeenCalled();
    press(el, slider(el, 'alpha')!, 'PageUp');
    expect(el.getColor().a).toBe(0.8);
  });
  it('COLO-A08-F05 maps Home and End in the area to a configurable axis and to corners', async () => {
    const el = await mount({
      defaultValue: hsv(120, 50, 50),
      variant: 'square',
      homeEndAxisInArea: 'brightness',
    });
    const a = area(el);
    press(el, a, 'End');
    expect(el.getColor().v).toBe(100);
    expect(el.getColor().s).toBe(50);
    press(el, a, 'End', { ctrlKey: true });
    expect(el.getColor().v).toBe(100);
    el.areaCornerKeys = true;
    press(el, a, 'End', { ctrlKey: true });
    expect(el.getColor().s).toBe(100);
    expect(el.getColor().v).toBe(0);
    press(el, a, 'Home', { ctrlKey: true });
    expect(el.getColor().s).toBe(0);
    expect(el.getColor().v).toBe(100);
  });
  it('COLO-A08-F06 names colours deterministically and reuses the name in the value text', async () => {
    const el = await mount({
      value: hsv(0, 90, 90),
      colorNameMode: 'descriptive',
    });
    const first = el.getColorName();
    expect(first).toBe(el.getColorName());
    el.value = hsv(30, 90, 90);
    await el.updateComplete;
    expect(el.getColorName()).not.toBe(first);
    expect(slider(el, 'hue')!.getAttribute('aria-valuetext')).toBe(
      `30 degrees hue, ${el.getColorName()}`,
    );
    el.valueTextOrder = 'name-first';
    await el.updateComplete;
    expect(slider(el, 'hue')!.getAttribute('aria-valuetext')).toBe(
      `${el.getColorName()}, 30 degrees hue`,
    );
  });
  it('COLO-A08-F06 describes neutrals without a hue term and qualifies low alpha', async () => {
    const el = await mount({
      value: hsv(10, 0, 0),
      colorNameMode: 'descriptive',
    });
    expect(el.getColorName()).toBe('black');
    el.value = hsv(10, 0, 100);
    await el.updateComplete;
    expect(el.getColorName()).toBe('white');
    el.value = hsv(10, 0, 55);
    await el.updateComplete;
    expect(el.getColorName()).toBe('gray');
    el.value = hsv(220, 80, 80, 0.2);
    await el.updateComplete;
    expect(el.getColorName().startsWith('mostly transparent')).toBe(true);
    el.colorNameMode = 'nearest-named';
    el.value = hsv(0, 0, 100);
    await el.updateComplete;
    await el.updateComplete;
    expect(el.getColorName().length).toBeGreaterThan(0);
  });
});
