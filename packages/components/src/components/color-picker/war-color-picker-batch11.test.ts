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
});
