import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './war-color-picker-state.js';
import './war-color-picker-layout.js';
import './war-color-picker-overlay.js';
import './war-color-picker-swatches.js';
import './war-color-picker-a11y.js';
import './war-color-picker-a11y-ui.js';
import {
  bindValue,
  createValueAccessor,
  fieldProps,
  vueModel,
} from './war-color-picker-adapters.js';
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

  const style = (el: WarColorPicker) =>
    el.shadowRoot!.querySelector('style[data-a11y-ui]')!.textContent;
  const stubMedia = (matching: string[]) => {
    const original = window.matchMedia.bind(window);
    window.matchMedia = ((query: string) => ({
      matches: matching.includes(query),
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    })) as unknown as typeof window.matchMedia;
    return () => {
      window.matchMedia = original;
    };
  };

  it('COLO-A08-F07 switches locale at runtime and reports the change', async () => {
    const el = await mount({ value: hsv(210, 70, 80, 0.5), locale: 'de' });
    const alpha = slider(el, 'alpha')!;
    expect(alpha.getAttribute('aria-label')).toBe('Deckkraft');
    const changed = vi.fn();
    el.onLocaleChange = changed;
    el.locale = 'fr';
    await el.updateComplete;
    expect(alpha.getAttribute('aria-label')).toBe('Opacité');
    expect(changed).toHaveBeenCalledWith({ locale: 'fr', previous: 'de' });
    el.messages = { alpha: 'Custom' };
    await el.updateComplete;
    expect(alpha.getAttribute('aria-label')).toBe('Custom');
  });
  it('COLO-A08-F07 falls back to English with a warning for missing keys', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await mount({
      value: hsv(210, 70, 80),
      locale: 'de',
      colorNameMode: 'descriptive',
    });
    expect(el.getColorName().length).toBeGreaterThan(0);
    expect(warn).toHaveBeenCalled();
  });
  it('COLO-A08-F07 uses a custom namer and falls back when it throws or returns nothing', async () => {
    const el = await mount({
      value: hsv(210, 70, 80),
      colorNamer: () => 'brand',
    });
    expect(el.getColorName()).toBe('brand');
    el.colorNamer = () => {
      throw new Error('slow');
    };
    el.colorNameMode = 'descriptive';
    expect(el.getColorName().length).toBeGreaterThan(0);
    expect(el.getColorName()).not.toBe('brand');
    el.colorNamer = () => '';
    expect(el.getColorName()).not.toBe('');
  });
  it('COLO-A08-F08 draws a dual focus ring and forces it for screenshots', async () => {
    const el = await mount({ value: hsv(210, 70, 80), forceFocusRing: true });
    const css = style(el);
    expect(css).toContain('--war-focus-ring-width');
    expect(css).toContain('--war-focus-ring-inner');
    expect(css).toContain('[role="slider"]:focus-visible .thumb');
    expect(el.hasAttribute('data-force-focus')).toBe(true);
    el.focusRingStyle = 'theme';
    await el.updateComplete;
    expect(style(el)).not.toContain('--war-focus-ring-inner');
  });
  it('COLO-A08-F08 warns once when the ring colour is transparent', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = document.createElement(
      'war-color-picker',
    ) as unknown as WarColorPicker;
    el.style.setProperty('--war-focus-ring-inner', 'transparent');
    document.body.append(el);
    await el.updateComplete;
    el.requestUpdate();
    await el.updateComplete;
    expect(
      warn.mock.calls.filter((c) => String(c[0]).includes('focus ring')).length,
    ).toBe(1);
  });
  it('COLO-A08-F13 keeps surfaces true to their colours and follows forced colors', async () => {
    const el = await mount({
      value: hsv(210, 70, 80),
      forcedColorsEmulate: true,
    });
    expect(el.getAttribute('data-forced-colors')).toBe('emulated');
    const css = style(el);
    expect(css).toContain('@media (forced-colors:active)');
    expect(css).toContain('forced-color-adjust:none');
    el.forcedColorsEmulate = false;
    await el.updateComplete;
    expect(el.hasAttribute('data-forced-colors')).toBe(false);
    const restore = stubMedia(['(forced-colors: active)']);
    el.forcedColorsStrategy = 'preserve-swatches';
    await el.updateComplete;
    restore();
    expect(el.getAttribute('data-forced-colors')).toBe('preserve-swatches');
  });
  it('COLO-A08-F14 follows prefers-contrast live and reports the mode', async () => {
    const restore = stubMedia(['(prefers-contrast: more)']);
    const mode = vi.fn();
    const el = await mount({ onContrastModeChange: mode });
    expect(el.getAttribute('data-contrast')).toBe('high');
    restore();
    el.contrast = 'standard';
    await el.updateComplete;
    expect(el.getAttribute('data-contrast')).toBe('standard');
    expect(mode).toHaveBeenCalledWith({ mode: 'standard', source: 'standard' });
    expect(style(el)).toContain('--war-hc-border-width');
  });
  it('COLO-A08-F15 removes motion when reduced motion is active', async () => {
    const el = await mount({ reducedMotion: 'always' });
    expect(el.hasAttribute('data-reduced-motion')).toBe(true);
    expect(style(el)).toContain('transition:none!important');
    el.reducedMotion = 'never';
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await el.updateComplete;
    expect(el.hasAttribute('data-reduced-motion')).toBe(false);
    expect(warn).toHaveBeenCalled();
    const restore = stubMedia(['(prefers-reduced-motion: reduce)']);
    el.reducedMotion = 'auto';
    await el.updateComplete;
    restore();
    expect(el.hasAttribute('data-reduced-motion')).toBe(true);
  });
  it('COLO-A08-F16 sets the minimum target size and reports undersized targets', async () => {
    const el = await mount({ minTargetSize: 44 });
    expect(style(el)).toContain('--war-target-min:44px');
    const spy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        const size = this.getAttribute('role') === 'slider' ? 30 : 50;
        return { width: size, height: size } as DOMRect;
      });
    const small = el.auditTargets();
    spy.mockRestore();
    expect(small.length).toBeGreaterThan(0);
    expect(small.every((t) => t.width < 44)).toBe(true);
    const restore = stubMedia(['(pointer: coarse)']);
    expect(el.suggestedDensity).toBe('comfortable');
    restore();
    expect(el.suggestedDensity).toBe('default');
  });

  const tick = () => new Promise((resolve) => setTimeout(resolve, 10));
  const popover = async (props: Record<string, unknown> = {}) =>
    mount({ displayMode: 'popover', panels: ['area', 'hue'], ...props });

  it('COLO-A08-F09 moves focus to the chosen control and back to the trigger', async () => {
    const el = await popover({ initialFocus: 'hue' });
    const trigger = q(el, '.trigger .swatch')!;
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    el.show();
    await el.updateComplete;
    await tick();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(el.shadowRoot!.activeElement).toBe(slider(el, 'hue'));
    el.close('escape');
    await el.updateComplete;
    await tick();
    expect(el.shadowRoot!.activeElement).toBe(trigger);
  });
  it('COLO-A08-F09 can skip returning focus and names the trigger with the color', async () => {
    const el = await popover({
      returnFocus: false,
      triggerLabel: 'Text color',
      colorNameMode: 'descriptive',
      value: hsv(210, 70, 80),
    });
    const trigger = q(el, '.trigger .swatch')!;
    expect(trigger.getAttribute('aria-label')).toBe(
      `Text color: ${el.getColorName()}`,
    );
    el.show();
    await el.updateComplete;
    await tick();
    el.close('escape');
    await el.updateComplete;
    await tick();
    expect(el.shadowRoot!.activeElement).not.toBe(trigger);
  });
  it('COLO-A08-F10 reports focus escape attempts and follows a custom tab order', async () => {
    const attempts = vi.fn();
    const el = await popover({
      onFocusEscapeAttempt: attempts,
      tabOrder: ['hue', 'area'],
    });
    el.show();
    await el.updateComplete;
    await tick();
    const hue = slider(el, 'hue')!;
    const areaEl = slider(el, 'area')!;
    hue.focus();
    press(el, hue, 'Tab');
    expect(el.shadowRoot!.activeElement).toBe(areaEl);
    press(el, areaEl, 'Tab');
    expect(attempts).toHaveBeenCalledWith({ shift: false });
    expect(el.shadowRoot!.activeElement).toBe(hue);
  });
  it('COLO-A08-F10 lets Tab leave and closes on blur when the trap is off, and inerts siblings when asked', async () => {
    const outsider = document.createElement('button');
    document.body.append(outsider);
    const el = await popover({
      trapFocus: false,
      closeOnBlur: true,
      inertBackground: true,
    });
    el.show();
    await el.updateComplete;
    await tick();
    expect(outsider.hasAttribute('inert')).toBe(true);
    const items = [
      ...el.shadowRoot!.querySelectorAll<HTMLElement>(
        '.overlay [tabindex="0"], .overlay input, .overlay button',
      ),
    ];
    const last = items[items.length - 1]!;
    const event = press(el, last, 'Tab');
    expect(event.defaultPrevented).toBe(false);
    await el.updateComplete;
    el.close('programmatic');
    await tick();
    expect(outsider.hasAttribute('inert')).toBe(false);
  });

  const region = (el: WarColorPicker) => q(el, '.sr-live')!;
  const choose = (el: WarColorPicker, h: number) =>
    (el as unknown as { setColor(v: unknown): void }).setColor(hsv(h));

  it('COLO-A08-F11 keeps one polite atomic live region that exists before the first message', async () => {
    const el = await mount({ defaultValue: hsv(10), announceDebounceMs: 0 });
    const live = region(el);
    expect(el.shadowRoot!.querySelectorAll('[aria-live]').length).toBe(1);
    expect(live.getAttribute('aria-live')).toBe('polite');
    expect(live.getAttribute('aria-atomic')).toBe('true');
    expect(live.textContent).toBe('');
    const heard = vi.fn();
    el.onAnnounce = heard;
    choose(el, 50);
    expect(heard).toHaveBeenCalledTimes(1);
    expect(live.textContent).toContain(el.currentValue);
    choose(el, 50);
    el.announce('Saved');
    el.announce('Saved');
    expect(heard).toHaveBeenCalledTimes(3);
    expect(heard).toHaveBeenLastCalledWith('Saved');
  });
  it('COLO-A08-F11 skips keyboard changes on a focused slider and coalesces a burst', async () => {
    vi.useFakeTimers();
    const el = await mount({ defaultValue: hsv(10), announceDebounceMs: 100 });
    const heard = vi.fn();
    el.onAnnounce = heard;
    press(el, slider(el, 'hue')!, 'ArrowRight');
    expect(heard).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    choose(el, 20);
    choose(el, 30);
    choose(el, 40);
    expect(heard).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(150);
    expect(heard).toHaveBeenCalledTimes(2);
    el.announceChanges = false;
    choose(el, 90);
    vi.advanceTimersByTime(300);
    expect(heard).toHaveBeenCalledTimes(2);
    vi.useRealTimers();
  });
  it('COLO-A08-F12 changes slider text and messages with the verbosity level', async () => {
    const el = await mount({
      defaultValue: hsv(30),
      announceDebounceMs: 0,
      verbosity: 'full',
    });
    const hue = slider(el, 'hue')!;
    const heard = vi.fn();
    el.onAnnounce = heard;
    await el.updateComplete;
    expect(hue.getAttribute('aria-valuetext')).toBe(
      `30 degrees hue, ${el.getColorName() || 'orange'}`.replace(/, $/, ''),
    );
    el.setVerbosity('off');
    await el.updateComplete;
    expect(hue.getAttribute('aria-valuetext')).toBe('30');
    choose(el, 60);
    expect(heard).not.toHaveBeenCalled();
    el.setVerbosity('value');
    await el.updateComplete;
    choose(el, 70);
    expect(heard).toHaveBeenLastCalledWith(el.currentValue);
    el.setVerbosity('name');
    choose(el, 90);
    expect(String(heard.mock.lastCall![0])).not.toContain('#');
  });
  it('COLO-A08-F12 falls back to full for invalid levels and persists only when enabled', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const el = await mount({ verbosity: 'loud' });
    await el.updateComplete;
    expect(warn).toHaveBeenCalled();
    window.localStorage.removeItem('war-color-picker:verbosity');
    el.setVerbosity('name');
    expect(
      window.localStorage.getItem('war-color-picker:verbosity'),
    ).toBeNull();
    el.persistVerbosity = true;
    el.setVerbosity('name');
    expect(window.localStorage.getItem('war-color-picker:verbosity')).toBe(
      'name',
    );
    window.localStorage.removeItem('war-color-picker:verbosity');
  });

  const typeInto = (el: WarColorPicker, text: string) => {
    const input = q(el, 'input[aria-label="Hex color"]') as HTMLInputElement;
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    return input;
  };
  it('COLO-A08-F17 labels the field, links the error and clears it once valid', async () => {
    const el = await mount({
      panels: ['area', 'hue', 'inputs'],
      validateOn: 'input',
      errorMessages: { invalid: 'Not a color' },
    });
    const input = typeInto(el, 'zzz');
    await el.updateComplete;
    expect(input.getAttribute('aria-label')).toBe('Hex color');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const note = el.shadowRoot!.getElementById(
      input.getAttribute('aria-describedby')!,
    )!;
    expect(note.getAttribute('role')).toBe('alert');
    expect(note.textContent).toBe('Not a color');
    typeInto(el, '  #3366cc ');
    await el.updateComplete;
    expect(input.getAttribute('aria-invalid')).toBe('false');
    expect(input.hasAttribute('aria-describedby')).toBe(false);
  });
  it('COLO-A08-F17 waits for IME composition and reports invalid input once', async () => {
    const bad = vi.fn();
    const el = await mount({
      panels: ['area', 'hue', 'inputs'],
      validateOn: 'input',
      onInvalidInput: bad,
    });
    const input = q(el, 'input[aria-label="Hex color"]') as HTMLInputElement;
    input.dispatchEvent(
      new Event('compositionstart', { bubbles: true, composed: true }),
    );
    typeInto(el, 'zz');
    await el.updateComplete;
    expect(input.getAttribute('aria-invalid')).toBe('false');
    input.dispatchEvent(
      new Event('compositionend', { bubbles: true, composed: true }),
    );
    typeInto(el, 'zzz');
    await el.updateComplete;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(bad).toHaveBeenCalledTimes(1);
  });

  const SET = ['#3366cc', '#cc6633', '#33cc66', '#3366cc'];
  it('COLO-A08-F18 exposes the swatch grid as one tab stop with a check and unique names', async () => {
    const el = await mount({
      panels: ['swatches'],
      swatches: [
        { color: SET[0]!, label: 'Brand' },
        { color: SET[1]!, label: 'Brand' },
        SET[2]!,
      ],
      swatchColumns: 2,
      defaultValue: SET[0],
    });
    await el.updateComplete;
    const sws = [...el.shadowRoot!.querySelectorAll<HTMLElement>('.sw')];
    expect(sws.filter((n) => n.getAttribute('tabindex') === '0').length).toBe(
      1,
    );
    const names = sws.map((n) => n.getAttribute('aria-label'));
    expect(new Set(names).size).toBe(names.length);
    expect(names[0]).toContain('Brand');
    expect(style(el)).toContain('aria-checked="true"]::after');
  });
  it('COLO-A08-F18 can use the listbox pattern, custom labels and selection that follows focus', async () => {
    const picked = vi.fn();
    const el = await mount({
      panels: ['swatches'],
      swatches: [SET[0]!, SET[1]!, SET[2]!],
      swatchPattern: 'listbox',
      swatchLabel: ({ index, label }: { index: number; label: string }) =>
        `Swatch ${index + 1} ${label}`,
      selectionFollowsFocus: true,
      onSwatchSelect: picked,
    });
    await el.updateComplete;
    const group = q(el, '.swatches')!;
    expect(group.getAttribute('role')).toBe('listbox');
    const sws = [...el.shadowRoot!.querySelectorAll<HTMLElement>('.sw')];
    expect(sws[0]!.getAttribute('role')).toBe('option');
    expect(sws[1]!.getAttribute('aria-label')!.startsWith('Swatch 2')).toBe(
      true,
    );
    sws[1]!.dispatchEvent(
      new FocusEvent('focusin', { bubbles: true, composed: true }),
    );
    await el.updateComplete;
    expect(picked).toHaveBeenCalled();
    expect(sws[1]!.getAttribute('aria-selected')).toBe('true');
  });

  it('COLO-A08-F19 adds labelled step buttons that move one keyboard step', async () => {
    const el = await mount({
      defaultValue: hsv(100),
      showStepButtons: true,
      keyboardStep: 3,
    });
    const buttons = [
      ...el.shadowRoot!.querySelectorAll<HTMLButtonElement>(
        '[data-panel="hue"] .steps button',
      ),
    ];
    expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual([
      'Decrease hue',
      'Increase hue',
    ]);
    buttons[1]!.click();
    expect(el.getColor().h).toBe(103);
    buttons[0]!.click();
    buttons[0]!.click();
    expect(el.getColor().h).toBe(97);
    expect(
      el.shadowRoot!.querySelectorAll('[data-panel="alpha"] .steps button')
        .length,
    ).toBe(2);
    el.showStepButtons = false;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('.steps').length).toBe(0);
  });
  it('COLO-A08-F19 reverts a drag on Escape or pointer cancel unless the behavior is keep', async () => {
    const el = await mount({ defaultValue: hsv(100) });
    const hue = slider(el, 'hue')!;
    const down = () =>
      hue.dispatchEvent(
        new Event('pointerdown', { bubbles: true, composed: true }),
      );
    down();
    (el as unknown as { input(c: unknown): void }).input(hsv(200));
    expect(el.getColor().h).toBe(200);
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    expect(el.getColor().h).toBe(100);
    el.pointerCancelBehavior = 'keep';
    down();
    (el as unknown as { input(c: unknown): void }).input(hsv(250));
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
    );
    expect(el.getColor().h).toBe(250);
  });

  const tokens = (
    el: WarColorPicker,
    ink: string,
    ground: string,
    line: string,
  ) => {
    el.style.setProperty('--war-color-on-surface', ink);
    el.style.setProperty('--war-color-surface', ground);
    el.style.setProperty('--war-color-border', line);
  };
  it('COLO-A08-F20 measures each token pair against the minimum of the active mode', async () => {
    const el = await mount({});
    tokens(el, '#111111', '#ffffff', '#767676');
    const report = el.runContrastAudit();
    expect(report.map((e) => e.pair)).toContain('text on surface');
    expect(report.every((e) => e.pass)).toBe(true);
    expect(report[0]).toMatchObject({
      foreground: '--war-color-on-surface',
      required: 4.5,
    });
    tokens(el, '#111111', '#ffffff', '#cccccc');
    const low = el
      .runContrastAudit()
      .find((e) => e.pair === 'border on surface')!;
    expect(low.pass).toBe(false);
    expect(low.required).toBe(3);
    el.contrast = 'high';
    await el.updateComplete;
    expect(el.runContrastAudit()[0]!.required).toBe(7);
  });
  it('COLO-A08-F20 reports once per change and adds a reference contrast to announcements', async () => {
    const seen = vi.fn();
    const el = await mount({
      onContrastAudit: seen,
      auditContrast: true,
      announceDebounceMs: 0,
    });
    tokens(el, '#111111', '#ffffff', '#767676');
    el.requestUpdate();
    await el.updateComplete;
    el.requestUpdate();
    await el.updateComplete;
    expect(seen).toHaveBeenCalledTimes(1);
    el.showContrastAgainst = '#ffffff';
    const heard = vi.fn();
    el.onAnnounce = heard;
    await el.updateComplete;
    (el as unknown as { setColor(v: unknown): void }).setColor(
      hsv(220, 90, 30),
    );
    expect(String(heard.mock.lastCall![0])).toMatch(
      /contrast [\d.]+ to 1 (pass|fail)/,
    );
  });
});

describe('WarColorPicker adapters A07 F18 to F21', () => {
  const el = async (props: Record<string, unknown> = {}) =>
    mount({ displayMode: 'inline', ...props });
  it('COLO-A07-F18 writes without emitting, reports changes and touched, and validates', async () => {
    const picker = await el({ required: true, emptyStart: true });
    const access = createValueAccessor(picker);
    const changes = vi.fn();
    const touched = vi.fn();
    access.registerOnChange(changes);
    access.registerOnTouched(touched);
    expect(access.validate()).toEqual({ required: true });
    access.writeValue('#3366cc');
    expect(changes).not.toHaveBeenCalled();
    expect(access.validate()).toBeNull();
    (picker as unknown as { setColor(v: unknown): void }).setColor(hsv(10));
    expect(changes).toHaveBeenCalledTimes(1);
    picker.dispatchEvent(new Event('focusout'));
    expect(touched).toHaveBeenCalledTimes(1);
    access.setDisabledState(true);
    expect(picker.disabled).toBe(true);
    access.writeValue(null);
    expect(picker.empty).toBe(true);
    access.dispose();
  });
  it('COLO-A07-F18 defers the change until blur when updateOn is blur', async () => {
    const picker = await el({});
    const access = createValueAccessor(picker, { updateOn: 'blur' });
    const changes = vi.fn();
    access.registerOnChange(changes);
    (picker as unknown as { setColor(v: unknown): void }).setColor(hsv(30));
    expect(changes).not.toHaveBeenCalled();
    picker.dispatchEvent(new Event('focusout'));
    expect(changes).toHaveBeenCalledTimes(1);
  });
  it('COLO-A07-F19 maps a hook form field to committed values and focus', () => {
    const field = {
      value: '#336699',
      onChange: vi.fn(),
      onBlur: vi.fn(),
      name: 'accent',
    };
    const props = fieldProps(field);
    expect(props.value).toBe('#336699');
    props.onValueChange({ value: '#112233' });
    props.onBlur();
    expect(field.onChange).toHaveBeenCalledWith('#112233');
    expect(field.onBlur).toHaveBeenCalled();
    expect(fieldProps({ ...field, value: null }).value).toBeUndefined();
  });
  it('COLO-A07-F20 emits update events, lazily when asked, and never echoes external sets', async () => {
    const picker = await el({});
    const emit = vi.fn();
    const stop = vueModel(picker, emit, { lazy: true, name: 'value' });
    expect(picker.changeTiming).toBe('commit');
    (picker as unknown as { setColor(v: unknown): void }).setColor(hsv(50));
    expect(emit).toHaveBeenCalledWith('update:value', picker.currentValue);
    emit.mockClear();
    picker.setValue('#223344', { emit: false });
    expect(emit).not.toHaveBeenCalled();
    stop();
  });
  it('COLO-A07-F21 binds a Svelte action in both directions', async () => {
    const picker = await el({});
    const update = vi.fn();
    const action = bindValue(picker, { value: '#445566', update });
    expect(picker.currentValue.toLowerCase()).toBe('#445566');
    (picker as unknown as { setColor(v: unknown): void }).setColor(hsv(120));
    expect(update).toHaveBeenCalledTimes(1);
    action.update({ value: '#778899', update });
    expect(picker.currentValue.toLowerCase()).toBe('#778899');
    expect(update).toHaveBeenCalledTimes(1);
    action.destroy();
  });
});
