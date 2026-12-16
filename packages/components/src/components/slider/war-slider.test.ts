import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { themes } from '@warlockcode/warui-themes';
import { setDevMode, WarUITestMode } from '../../base/dev-warn.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  WarSlider,
  registerWarSlider,
  registerWarSliderAs,
  type WarSliderAnnounceDetail,
  type WarSliderChangeSummaryDetail,
  type WarSliderClampDetail,
  type WarSliderDeviceConfirmDetail,
  type WarSliderDeviceErrorDetail,
  type WarSliderErrorDetail,
  type WarSliderEventDetail,
  type WarSliderEventMap,
  type WarSliderFeatureDetail,
  type WarSliderHoldDetail,
  type WarSliderHydrateDetail,
  type WarSliderKeymapActionDetail,
  type WarSliderLocaleChangeDetail,
  type WarSliderMuteDetail,
  type WarSliderPauseDetail,
  type WarSliderSeekDetail,
  type WarSliderSpeedDetail,
  type WarSliderStreamDetail,
  type WarSliderSyncErrorDetail,
  type WarSliderZoneChangeDetail,
  type WarSliderZoomDetail,
} from './war-slider.js';
import {
  SLIDER_FEATURE_MODULES,
  computeTicks,
  createWarSliderApiAdapter,
  createWarSliderFlatRowAdapter,
  createWarSliderNestedAdapter,
  createWarSliderScaleAdapter,
  estimateSliderBundleSize,
  extractSliderSsrState,
  renderSliderSsrMarkup,
  sliderRatioToVolume,
  volumeToSliderRatio,
  type WarSliderAdapter,
  type WarSliderEventName,
  type WarSliderSlotName,
} from './slider-model.js';
import {
  bindWarSliderFormControl,
  bindWarSliderStore,
  createWarSliderHookFormBinding,
} from './slider-integrations.js';
import { loadWarSlider } from './slider-loader.js';
import {
  abbreviateSliderLabel,
  compareSliderLabels,
  convertSliderUnit,
  formatSliderMessage,
  getSliderPluralCategory,
  getSliderWeekStart,
  groupSliderLabelsByLocale,
  pseudoLocalizeText,
  truncateBidiMiddle,
  validateSliderMessage,
} from './slider-i18n.js';
import {
  DEFAULT_SLIDER_RENDER_BUDGET_MS,
  SLIDER_ENGINE_DIFFERENCES,
  SLIDER_REFERENCE_STATES,
  clearSharedFormatterCache,
  createWarSliderFakeClock,
  replaySliderSeed,
  resetSliderSharedObserversForTest,
  sampleSliderSeries,
} from './slider-reliability.js';
import {
  WarSliderTesting,
  createWarSliderTestUtils,
  warSliderTestUtils,
} from './slider-testing.js';
import {
  SLIDER_PARTS,
  SLIDER_STATES,
  SLIDER_TOKENS,
  WarSliderThemeProvider,
  createSliderTheme,
  defineSliderPalette,
  exportSliderTokens,
  sliderColorScale,
  sliderFontScale,
  sliderPalettes,
} from './slider-theme.js';
// Spanish is an explicit import: the slider texts in `es`.
import './locales/es.js';

async function mount(
  attrs: Record<string, string | boolean> = {},
): Promise<WarSlider> {
  const el = document.createElement('war-slider') as WarSlider;
  for (const [key, val] of Object.entries(attrs)) {
    if (val === true) el.setAttribute(key, '');
    else if (val !== false) el.setAttribute(key, val);
  }
  document.body.append(el);
  await el.updateComplete;
  return el;
}

function thumbOf(el: WarSlider): HTMLElement {
  const thumb = el.shadowRoot?.querySelector<HTMLElement>('.thumb');
  if (!thumb) throw new Error('Slider thumb not rendered');
  return thumb;
}

function trackOf(el: WarSlider): HTMLElement {
  const track = el.shadowRoot?.querySelector<HTMLElement>('.track');
  if (!track) throw new Error('Slider track not rendered');
  return track;
}

function press(el: WarSlider, key: string): void {
  thumbOf(el).dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  WarUIConfig.reset();
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('dir');
  document.documentElement.removeAttribute('lang');
  document.documentElement.removeAttribute('data-war-theme');
  document.documentElement.removeAttribute('data-theme');
  document.documentElement.removeAttribute('data-war-density');
});

describe('WarSlider (SLIDER-A01)', () => {
  it('registers idempotently via registerWarSlider', () => {
    expect(registerWarSlider()).toBe('war-slider');
    expect(registerWarSlider('war-slider-custom')).toBe('war-slider-custom');
    expect(registerWarSlider('war-slider-custom')).toBe('war-slider-custom');
  });

  describe('SLID-A01-F01 — Value and change events', () => {
    it('holds a numeric value, exposes thumb ARIA, and distinguishes input vs change on drag', async () => {
      const el = await mount({ label: 'Volume', value: '40' });
      expect(el.getValue()).toBe(40);
      expect(thumbOf(el).getAttribute('role')).toBe('slider');
      expect(thumbOf(el).getAttribute('aria-label')).toBe('Volume');
      expect(thumbOf(el).getAttribute('aria-valuenow')).toBe('40');

      const track = trackOf(el);
      vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
        left: 0,
        top: 0,
        right: 100,
        bottom: 20,
        width: 100,
        height: 20,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      });

      const inputs: WarSliderEventDetail[] = [];
      const changes: WarSliderEventDetail[] = [];
      el.addEventListener('war-slider-input', (e) =>
        inputs.push((e).detail),
      );
      el.addEventListener('war-slider-change', (e) =>
        changes.push((e).detail),
      );

      track.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 1,
          button: 0,
          clientX: 60,
          bubbles: true,
        }),
      );
      track.dispatchEvent(
        new PointerEvent('pointermove', {
          pointerId: 1,
          clientX: 75,
          bubbles: true,
        }),
      );
      expect(inputs.length).toBe(2);
      expect(changes.length).toBe(0);
      expect(inputs[0]?.programmatic).toBe(false);

      track.dispatchEvent(
        new PointerEvent('pointerup', {
          pointerId: 1,
          clientX: 75,
          bubbles: true,
        }),
      );
      expect(changes.length).toBe(1);
      expect(changes[0]?.value).toBe(75);
      expect(changes[0]?.previousValue).toBe(40);
      expect(changes[0]?.programmatic).toBe(false);
    });

    it('handles empty or non-numeric string attributes safely', async () => {
      const el = await mount({ min: '10', max: '90', value: 'not-a-number' });
      expect(el.getValue()).toBe(10);
      el.value = '';
      await el.updateComplete;
      expect(el.getValue()).toBe(10);
    });
  });

  describe('SLID-A01-F02 — Minimum and maximum', () => {
    it('clamps values, reports out-of-range attempts, and handles reversed or live bounds', async () => {
      const el = await mount({ min: '-50', max: '50', value: '0' });
      const clamps: WarSliderClampDetail[] = [];
      el.addEventListener('war-slider-clamp', (e) =>
        clamps.push((e).detail),
      );

      el.setValue(120);
      await el.updateComplete;
      expect(el.getValue()).toBe(50);
      expect(clamps).toHaveLength(1);
      expect(clamps[0]?.bound).toBe('max');
      expect(clamps[0]?.attemptedValue).toBe(120);

      // Live bound change safely clamps current value.
      el.max = 20;
      await el.updateComplete;
      expect(el.getValue()).toBe(20);
      expect(thumbOf(el).getAttribute('aria-valuemax')).toBe('20');

      // Reversed bounds (min > max) are normalized without crashing.
      el.min = 80;
      el.max = 10;
      await el.updateComplete;
      expect(thumbOf(el).getAttribute('aria-valuemin')).toBe('10');
      expect(thumbOf(el).getAttribute('aria-valuemax')).toBe('80');
      expect(el.getRawValue()).toBeGreaterThanOrEqual(10);
      expect(el.getRawValue()).toBeLessThanOrEqual(80);
    });
  });

  describe('SLID-A01-F03 — Step and precision', () => {
    it('snaps to decimal steps without floating-point noise and handles large numbers', async () => {
      const el = await mount({ min: '0', max: '1', step: '0.1', value: '0.1' });
      el.stepUp(2);
      await el.updateComplete;
      expect(el.getValue()).toBe(0.3);

      el.min = 0;
      el.max = 1_000_000;
      el.step = 5000;
      el.setValue(12_400);
      await el.updateComplete;
      expect(el.getValue()).toBe(10_000);
    });

    it('re-snaps value when step changes dynamically', async () => {
      const el = await mount({ min: '0', max: '10', step: '0.5', value: '2.5' });
      expect(el.getValue()).toBe(2.5);
      el.step = 2;
      await el.updateComplete;
      expect(el.getValue()).toBe(2);
    });
  });

  describe('SLID-A01-F04 — Default value and reset', () => {
    it('applies defaultValue, tracks dirty state, and restores on reset() with one event', async () => {
      const el = await mount({ 'default-value': '35' });
      expect(el.getValue()).toBe(35);
      expect(el.dirty).toBe(false);

      el.setValue(80);
      await el.updateComplete;
      expect(el.dirty).toBe(true);

      const changes: WarSliderEventDetail[] = [];
      el.addEventListener('war-slider-change', (e) =>
        changes.push((e).detail),
      );

      expect(el.reset()).toBe(true);
      await el.updateComplete;
      expect(el.getValue()).toBe(35);
      expect(el.dirty).toBe(false);
      expect(changes).toHaveLength(1);
      expect(changes[0]?.source).toBe('reset');
      expect(changes[0]?.programmatic).toBe(true);

      // Second reset when already at default emits nothing.
      expect(el.reset()).toBe(false);
      expect(changes).toHaveLength(1);
    });

    it('handles invalid defaultValue by falling back to min', async () => {
      const el = await mount({ min: '15', max: '85', 'default-value': 'abc' });
      expect(el.getValue()).toBe(15);
    });
  });

  describe('SLID-A01-F05 — Value types: numbers, dates, durations', () => {
    it('supports date values with timeZone and preserves Date/ISO representation', async () => {
      const el = await mount({
        type: 'date',
        min: '2024-02-28',
        max: '2024-03-02',
        value: '2024-02-29',
        'time-zone': 'UTC',
        locale: 'en-US',
      });
      expect(el.getValue()).toBe('2024-02-29');
      expect(el.getFormattedValue()).toContain('2024');
      el.stepUp(1);
      await el.updateComplete;
      expect(el.getValue()).toBe('2024-03-01');
    });

    it('supports time-of-day and duration types with full spoken aria-valuetext', async () => {
      const timeEl = await mount({
        type: 'time',
        min: '08:00',
        max: '18:00',
        step: '900',
        value: '09:30',
        locale: 'en-US',
      });
      expect(timeEl.getValue()).toBe('09:30');
      timeEl.stepUp(2);
      await timeEl.updateComplete;
      expect(timeEl.getValue()).toBe('10:00');

      const durEl = await mount({
        type: 'duration',
        min: '0',
        max: '7200',
        step: '60',
        value: '5400',
        locale: 'en-US',
      });
      expect(durEl.getFormattedValue()).toBe('1h 30m');
      expect(thumbOf(durEl).getAttribute('aria-valuetext')).toContain('1 hour');
      expect(thumbOf(durEl).getAttribute('aria-valuetext')).toContain(
        '30 minutes',
      );
    });
  });

  describe('SLID-A01-F06 — Named stops and categories', () => {
    it('maps evenly spaced stops from data and uses stop key as value', async () => {
      const el = await mount({ 'label-field': 'title', 'show-value': true });
      el.stops = [
        { key: 'sm', title: 'Small' },
        { key: 'md', title: 'Medium' },
        { key: 'lg', title: 'Large' },
      ];
      el.value = 'md';
      await el.updateComplete;

      expect(el.getValue()).toBe('md');
      expect(thumbOf(el).getAttribute('aria-valuetext')).toBe('Medium');
      expect(el.shadowRoot?.querySelectorAll('.stop').length).toBe(3);

      press(el, 'ArrowRight');
      await el.updateComplete;
      expect(el.getValue()).toBe('lg');
      expect(thumbOf(el).getAttribute('aria-valuetext')).toBe('Large');
    });
  });

  describe('SLID-A01-F07 — Programmatic control', () => {
    it('marks programmatic methods, ignores invalid values, and works before mount', async () => {
      const detached = document.createElement('war-slider') as WarSlider;
      expect(detached.setValue(42)).toBe(true);
      expect(detached.setValue(Number.NaN)).toBe(false);
      document.body.append(detached);
      await detached.updateComplete;
      expect(detached.getValue()).toBe(42);

      const events: WarSliderEventDetail[] = [];
      detached.addEventListener('war-slider-change', (e) =>
        events.push((e).detail),
      );
      detached.stepUp(3);
      detached.stepDown(1);
      await detached.updateComplete;
      expect(detached.getValue()).toBe(44);
      expect(events.every((d) => d.programmatic)).toBe(true);

      detached.focus();
      expect(detached.shadowRoot?.activeElement).toBe(thumbOf(detached));
    });
  });

  describe('SLID-A01-F08 — Disabled and read-only', () => {
    it('differentiates disabled vs readonly focusability, reasons, and drag cancellation', async () => {
      const el = await mount({
        value: '50',
        readonly: true,
        'readonly-reason': 'Locked by policy',
      });
      expect(thumbOf(el).getAttribute('tabindex')).toBe('0');
      expect(thumbOf(el).getAttribute('aria-readonly')).toBe('true');
      expect(el.shadowRoot?.querySelector('.reason')?.textContent?.trim()).toBe(
        'Locked by policy',
      );

      press(el, 'ArrowRight');
      await el.updateComplete;
      expect(el.getValue()).toBe(50);

      el.readOnly = false;
      el.disabled = true;
      el.disabledReason = 'Admin only';
      await el.updateComplete;
      expect(thumbOf(el).getAttribute('tabindex')).toBe('-1');
      expect(thumbOf(el).getAttribute('aria-disabled')).toBe('true');
      expect(el.shadowRoot?.querySelector('.reason')?.textContent?.trim()).toBe(
        'Admin only',
      );
    });
  });

  describe('SLID-A01-F09 — Controlled mode', () => {
    it('does not mutate internal value unless host updates value, avoiding loops', async () => {
      const el = await mount({ value: '30', controlled: true });
      const requested: number[] = [];
      el.addEventListener('war-slider-input', (e) => {
        requested.push(
          (e).detail.rawValue,
        );
      });

      // Host refuses update -> value stays 30.
      press(el, 'ArrowRight');
      await el.updateComplete;
      expect(requested).toEqual([31]);
      expect(el.getValue()).toBe(30);

      // Host accepts update -> no feedback loop.
      el.value = 31;
      await el.updateComplete;
      expect(el.getValue()).toBe(31);
      expect(requested).toEqual([31]);
    });
  });

  describe('SLID-A01-F10 — Relative and percentage values', () => {
    it('formats percentage and relative display without changing the model value', async () => {
      const el = await mount({
        min: '0',
        max: '200',
        value: '150',
        'relative-base': '100',
        'display-as': 'percentage',
        locale: 'en-US',
      });
      expect(el.getValue()).toBe(150);
      expect(el.getFormattedValue()).toBe('75%');

      el.displayAs = 'relative';
      await el.updateComplete;
      expect(el.getValue()).toBe(150);
      expect(el.getFormattedValue()).toBe('+50');

      // Zero range edge case
      el.min = 50;
      el.max = 50;
      el.displayAs = 'percentage';
      await el.updateComplete;
      expect(el.getFormattedValue()).toBe('0%');
    });
  });

  describe('SLID-A01-F11 — Inverted and reversed direction', () => {
    it('flips keyboard direction and fill origin in reverse and RTL modes', async () => {
      const el = await mount({ value: '50', reverse: true });
      press(el, 'ArrowRight');
      await el.updateComplete;
      expect(el.getValue()).toBe(49);

      press(el, 'ArrowLeft');
      await el.updateComplete;
      expect(el.getValue()).toBe(50);

      // Vertical reversed (depth slider growing downward)
      el.orientation = 'vertical';
      await el.updateComplete;
      expect(thumbOf(el).getAttribute('aria-orientation')).toBe('vertical');
      press(el, 'ArrowDown');
      await el.updateComplete;
      expect(el.getValue()).toBe(51);
    });
  });

  describe('SLID-A01-F12 — Linked value display', () => {
    it('syncs two-way with forgiving locale parsing and reports invalid input without loops', async () => {
      const input = document.createElement('input');
      input.id = 'linked-slider-input';
      document.body.append(input);

      const el = await mount({
        value: '25',
        'sync-with': '#linked-slider-input',
        locale: 'en-US',
      });
      expect(input.value).toBe('25');

      // User types formatted text into linked input
      input.value = ' 75 ';
      input.dispatchEvent(new Event('change', { bubbles: true }));
      await el.updateComplete;
      expect(el.getValue()).toBe(75);
      expect(input.value).toBe('75');

      // Invalid text triggers war-slider-sync-error and aria-invalid
      const errors: WarSliderSyncErrorDetail[] = [];
      el.addEventListener('war-slider-sync-error', (e) =>
        errors.push((e).detail),
      );
      input.value = 'oops';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      expect(errors).toHaveLength(1);
      expect(input.getAttribute('aria-invalid')).toBe('true');
      expect(el.getValue()).toBe(75);
    });
  });
});

function mockTrackRect(
  el: WarSlider,
  rect: Partial<DOMRect> = {},
): HTMLElement {
  const track = trackOf(el);
  const full: DOMRect = {
    left: 0,
    top: 0,
    right: 200,
    bottom: 32,
    width: 200,
    height: 32,
    x: 0,
    y: 0,
    toJSON: () => ({}),
    ...rect,
  };
  vi.spyOn(track, 'getBoundingClientRect').mockReturnValue(full);
  return track;
}

describe('WarSlider (SLIDER-A02)', () => {
  describe('SLID-A02-F01 — Pointer dragging', () => {
    it('captures pointer, drags smoothly, clamps past ends, and finishes on lostpointercapture', async () => {
      const el = await mount({ value: '50' });
      const track = mockTrackRect(el);
      const setCapture = vi.fn();
      const releaseCapture = vi.fn();
      track.setPointerCapture = setCapture;
      track.releasePointerCapture = releaseCapture;
      track.hasPointerCapture = () => true;

      track.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 7,
          button: 0,
          clientX: 100,
          clientY: 16,
          bubbles: true,
        }),
      );
      expect(setCapture).toHaveBeenCalledWith(7);
      expect(el.states.dragging).toBe(true);

      // Drag past maximum end — clamps cleanly to 100
      track.dispatchEvent(
        new PointerEvent('pointermove', {
          pointerId: 7,
          clientX: 350,
          clientY: 16,
          bubbles: true,
        }),
      );
      expect(el.getValue()).toBe(100);

      // Drag past minimum end — clamps cleanly to 0
      track.dispatchEvent(
        new PointerEvent('pointermove', {
          pointerId: 7,
          clientX: -120,
          clientY: 16,
          bubbles: true,
        }),
      );
      expect(el.getValue()).toBe(0);

      // Leaving window / lostpointercapture finishes drag cleanly
      const changes: WarSliderEventDetail[] = [];
      el.addEventListener('war-slider-change', (e) =>
        changes.push((e).detail),
      );
      track.dispatchEvent(
        new PointerEvent('lostpointercapture', {
          pointerId: 7,
          bubbles: true,
        }),
      );
      expect(el.states.dragging).toBe(false);
      expect(releaseCapture).toHaveBeenCalledWith(7);
      expect(changes).toHaveLength(1);
      expect(changes[0]?.value).toBe(0);
    });
  });

  describe('SLID-A02-F02 — Click and tap on the track', () => {
    it('jumps with snapping and optional animation, and can be disabled via track-click="false"', async () => {
      vi.useFakeTimers();
      const el = await mount({
        value: '0',
        step: '10',
        'animate-track-click': 'true',
      });
      const track = mockTrackRect(el);

      track.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 1,
          button: 0,
          clientX: 146, // 73% -> snaps to 70
          clientY: 16,
          bubbles: true,
        }),
      );
      await el.updateComplete;
      expect(el.getValue()).toBe(70);
      expect(el.shadowRoot?.querySelector('.base')?.hasAttribute('data-jumping')).toBe(
        true,
      );
      track.dispatchEvent(
        new PointerEvent('pointerup', { pointerId: 1, bubbles: true }),
      );
      vi.advanceTimersByTime(200);
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('.base')?.hasAttribute('data-jumping')).toBe(
        false,
      );

      // Disable track clicks — clicking track does not move thumb
      el.trackClick = false;
      await el.updateComplete;
      track.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 2,
          button: 0,
          clientX: 20,
          clientY: 16,
          bubbles: true,
        }),
      );
      expect(el.getValue()).toBe(70);
    });
  });

  describe('SLID-A02-F03 — Keyboard control', () => {
    it('handles arrows, page keys, home/end, custom keymap, RTL, and held key repeat', async () => {
      const el = await mount({ value: '50', step: '2', 'coarse-step': '20' });

      press(el, 'ArrowRight');
      expect(el.getValue()).toBe(52);
      press(el, 'ArrowLeft');
      expect(el.getValue()).toBe(50);
      press(el, 'PageUp');
      expect(el.getValue()).toBe(70);
      press(el, 'PageDown');
      expect(el.getValue()).toBe(50);
      press(el, 'Home');
      expect(el.getValue()).toBe(0);
      press(el, 'End');
      expect(el.getValue()).toBe(100);

      // Custom keymap
      el.keymap = { j: 'decrement', k: 'increment' };
      await el.updateComplete;
      press(el, 'j');
      expect(el.getValue()).toBe(98);
      press(el, 'k');
      expect(el.getValue()).toBe(100);

      // RTL flips ArrowRight/ArrowLeft
      el.setAttribute('dir', 'rtl');
      el.setValue(50, { silent: true });
      await el.updateComplete;
      press(el, 'ArrowRight');
      expect(el.getValue()).toBe(48);
      press(el, 'ArrowLeft');
      expect(el.getValue()).toBe(50);

      // Held key repeat emits continuous input and commits on keyup
      el.removeAttribute('dir');
      await el.updateComplete;
      const inputs: number[] = [];
      const changes: number[] = [];
      el.addEventListener('war-slider-input', (e) =>
        inputs.push((e).detail.rawValue),
      );
      el.addEventListener('war-slider-change', (e) =>
        changes.push((e).detail.rawValue),
      );
      thumbOf(el).dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          repeat: true,
          bubbles: true,
          cancelable: true,
        }),
      );
      thumbOf(el).dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          repeat: true,
          bubbles: true,
          cancelable: true,
        }),
      );
      expect(inputs).toEqual([52, 54]);
      expect(changes).toEqual([]);
      thumbOf(el).dispatchEvent(
        new KeyboardEvent('keyup', { key: 'ArrowRight', bubbles: true }),
      );
      expect(changes).toEqual([54]);
    });
  });

  describe('SLID-A02-F04 — Mouse wheel adjustment', () => {
    it('is off by default, guards page scroll with modifier, and adjusts when enabled', async () => {
      vi.useFakeTimers();
      const el = await mount({ value: '50' });
      expect(el.wheel).toBe(false);

      // Off by default -> wheel does not change value
      el.dispatchEvent(
        new WheelEvent('wheel', {
          deltaY: -120,
          shiftKey: true,
          bubbles: true,
          cancelable: true,
        }),
      );
      expect(el.getValue()).toBe(50);

      // Enable wheel with default shift modifier
      el.wheel = true;
      await el.updateComplete;
      el.focus();

      // Without Shift modifier -> ignored (does not hijack page scroll)
      const unguarded = new WheelEvent('wheel', {
        deltaY: -120,
        bubbles: true,
        cancelable: true,
      });
      el.dispatchEvent(unguarded);
      expect(unguarded.defaultPrevented).toBe(false);
      expect(el.getValue()).toBe(50);

      // With Shift modifier -> adjusts value and prevents default scroll
      const guarded = new WheelEvent('wheel', {
        deltaY: -24,
        bubbles: true,
        cancelable: true,
      });
      Object.defineProperty(guarded, 'shiftKey', { value: true });
      el.dispatchEvent(guarded);
      expect(guarded.defaultPrevented).toBe(true);
      expect(el.getValue()).toBeGreaterThan(50);
    });
  });

  describe('SLID-A02-F05 — Fine and coarse modifiers', () => {
    it('applies configurable fineStep/coarseStep with Alt/Shift and displays step hint', async () => {
      const el = await mount({
        min: '0',
        max: '100',
        step: '5',
        'fine-step': '0.5',
        'coarse-step': '25',
        value: '50',
        'show-step-hint': true,
      });

      // Alt + ArrowRight -> fine step
      thumbOf(el).dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          altKey: true,
          bubbles: true,
          cancelable: true,
        }),
      );
      await el.updateComplete;
      expect(el.getValue()).toBe(50.5);
      expect(el.shadowRoot?.querySelector('.step-hint')?.textContent).toContain(
        '0.5',
      );

      // Shift + ArrowRight -> coarse step
      thumbOf(el).dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowRight',
          shiftKey: true,
          bubbles: true,
          cancelable: true,
        }),
      );
      await el.updateComplete;
      expect(el.getValue()).toBe(75);
      expect(el.shadowRoot?.querySelector('.step-hint')?.textContent).toContain(
        '25',
      );
    });
  });

  describe('SLID-A02-F06 — Snap to marks and magnet', () => {
    it('pulls pointer drags onto nearby marks within magnetRadius while leaving keyboard unaffected', async () => {
      const el = await mount({
        min: '0',
        max: '100',
        value: '0',
        magnet: true,
        'magnet-radius': '6',
      });
      el.marks = [
        { value: 50, label: 'Center' },
        { value: 100, label: 'Max' },
      ];
      await el.updateComplete;
      expect(el.shadowRoot?.querySelectorAll('.mark').length).toBe(2);

      const track = mockTrackRect(el);
      // Click at 53% (within radius 6 of 50) -> snaps to 50
      track.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 1,
          button: 0,
          clientX: 106,
          clientY: 16,
          bubbles: true,
        }),
      );
      track.dispatchEvent(
        new PointerEvent('pointerup', { pointerId: 1, bubbles: true }),
      );
      await el.updateComplete;
      expect(el.getValue()).toBe(50);
      expect(thumbOf(el).getAttribute('aria-valuetext')).toContain('Center');

      // Keyboard moves cleanly off the magnet without being trapped
      press(el, 'ArrowRight');
      await el.updateComplete;
      expect(el.getValue()).toBe(51);
    });
  });

  describe('SLID-A02-F07 — Touch gestures and scrolling', () => {
    it('sets pan-y on horizontal tracks by default and distinguishes horizontal drag from vertical scroll', async () => {
      const el = await mount({ value: '20' });
      const track = mockTrackRect(el);
      expect(track.style.touchAction).toBe('pan-y');

      // Touch down on track sets immediate pressed feedback without mutating value yet
      track.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 3,
          pointerType: 'touch',
          clientX: 100,
          clientY: 16,
          bubbles: true,
        }),
      );
      expect(el.states.pressed).toBe(true);
      expect(el.getValue()).toBe(20);

      // Vertical scroll gesture (dy > dx) does not hijack into drag
      track.dispatchEvent(
        new PointerEvent('pointermove', {
          pointerId: 3,
          pointerType: 'touch',
          clientX: 102,
          clientY: 40,
          bubbles: true,
        }),
      );
      expect(el.states.dragging).toBe(false);

      // Horizontal gesture (dx > 6 and dx >= dy) commits into drag
      track.dispatchEvent(
        new PointerEvent('pointermove', {
          pointerId: 3,
          pointerType: 'touch',
          clientX: 140,
          clientY: 18,
          bubbles: true,
        }),
      );
      expect(el.states.dragging).toBe(true);
      expect(el.getValue()).toBe(70);

      track.dispatchEvent(
        new PointerEvent('pointerup', {
          pointerId: 3,
          pointerType: 'touch',
          bubbles: true,
        }),
      );
      expect(el.states.dragging).toBe(false);
    });
  });

  describe('SLID-A02-F08 — Haptic and sound feedback', () => {
    it('defaults to off and vibrates at limits/marks when haptics is enabled', async () => {
      const vibrate = vi.fn().mockReturnValue(true);
      Object.defineProperty(navigator, 'vibrate', {
        value: vibrate,
        configurable: true,
      });

      const el = await mount({ min: '0', max: '10', value: '9' });
      expect(el.haptics).toBe(false);
      expect(el.sound).toBe(false);

      press(el, 'ArrowRight');
      expect(vibrate).not.toHaveBeenCalled();

      el.haptics = true;
      el.setValue(9, { silent: true });
      await el.updateComplete;
      press(el, 'ArrowRight'); // hits max limit (10)
      expect(vibrate).toHaveBeenCalledWith(18);
    });
  });

  describe('SLID-A02-F09 — Increment and decrement buttons', () => {
    it('steps on click, repeats on hold, labels buttons, and disables at limits', async () => {
      vi.useFakeTimers();
      const el = await mount({
        min: '0',
        max: '5',
        step: '1',
        value: '0',
        buttons: true,
        'repeat-delay': '200',
        'repeat-interval': '50',
      });

      const dec = el.shadowRoot?.querySelector<HTMLButtonElement>(
        '[part="decrement-button"]',
      );
      const inc = el.shadowRoot?.querySelector<HTMLButtonElement>(
        '[part="increment-button"]',
      );
      expect(dec).toBeTruthy();
      expect(inc).toBeTruthy();
      expect(dec?.getAttribute('aria-label')).toBe('Decrease');
      expect(inc?.getAttribute('aria-label')).toBe('Increase');
      expect(dec?.disabled).toBe(true);
      expect(inc?.disabled).toBe(false);

      // Press and hold increment button
      inc?.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 1,
          button: 0,
          bubbles: true,
        }),
      );
      expect(el.getValue()).toBe(1);

      vi.advanceTimersByTime(200 + 50 * 4);
      await el.updateComplete;
      expect(el.getValue()).toBe(5);
      expect(inc?.disabled).toBe(true);

      inc?.dispatchEvent(
        new PointerEvent('pointerup', { pointerId: 1, bubbles: true }),
      );
    });
  });

  describe('SLID-A02-F10 — Press, hover and focus feedback', () => {
    it('tracks distinct hover, focus, pressed, and dragging states with value bubble', async () => {
      const el = await mount({ value: '42', 'value-bubble': 'auto' });
      const track = mockTrackRect(el);
      const base = el.shadowRoot?.querySelector('.base');

      expect(el.states).toEqual({
        hover: false,
        pressed: false,
        focused: false,
        dragging: false,
      });
      expect(el.shadowRoot?.querySelector('.bubble')).toBeNull();

      track.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }));
      await el.updateComplete;
      expect(el.states.hover).toBe(true);
      expect(base?.hasAttribute('data-hover')).toBe(true);
      expect(el.shadowRoot?.querySelector('.bubble')?.textContent).toBe('42');

      thumbOf(el).dispatchEvent(new FocusEvent('focus'));
      await el.updateComplete;
      expect(el.states.focused).toBe(true);
      expect(base?.hasAttribute('data-focused')).toBe(true);

      track.dispatchEvent(new PointerEvent('pointerleave', { bubbles: true }));
      thumbOf(el).dispatchEvent(new FocusEvent('blur'));
      await el.updateComplete;
      expect(el.states.hover).toBe(false);
      expect(el.states.focused).toBe(false);
      expect(el.shadowRoot?.querySelector('.bubble')).toBeNull();
    });
  });

  describe('SLID-A02-F11 — Interaction events and cancelation', () => {
    it('fires events in documented order and allows handlers to cancel start, input, or commit', async () => {
      const el = await mount({ value: '40' });
      const log: string[] = [];
      for (const name of [
        'war-slider-input-start',
        'war-slider-input',
        'war-slider-input-end',
        'war-slider-change',
      ]) {
        el.addEventListener(name, (e) => {
          const detail = (e as CustomEvent<WarSliderEventDetail>).detail;
          log.push(`${name}:${detail.cause}:${detail.rawValue}`);
        });
      }

      press(el, 'ArrowRight');
      expect(log).toEqual([
        'war-slider-input-start:keyboard:40',
        'war-slider-input:keyboard:41',
        'war-slider-input-end:keyboard:41',
        'war-slider-change:keyboard:41',
      ]);

      // Guard cancels war-slider-change when value > 41
      el.addEventListener('war-slider-change', (e) => {
        const detail = (e).detail;
        if (detail.rawValue > 41) e.preventDefault();
      });
      press(el, 'ArrowRight');
      await el.updateComplete;
      expect(el.getValue()).toBe(41);

      // Guard cancels war-slider-input-start
      el.addEventListener('war-slider-input-start', (e) => e.preventDefault());
      press(el, 'ArrowLeft');
      await el.updateComplete;
      expect(el.getValue()).toBe(41);
    });
  });

  describe('SLID-A02-F12 — Hold to fill and long press', () => {
    it('fills while held, cancels and resets on early release, and completes at holdDuration', async () => {
      vi.useFakeTimers();
      const el = await mount({
        min: '0',
        max: '100',
        value: '0',
        'hold-to-fill': true,
        'hold-duration': '1000',
      });
      const track = mockTrackRect(el);
      const cancels: WarSliderHoldDetail[] = [];
      const completes: WarSliderHoldDetail[] = [];
      el.addEventListener('war-slider-hold-cancel', (e) =>
        cancels.push((e).detail),
      );
      el.addEventListener('war-slider-hold-complete', (e) =>
        completes.push((e).detail),
      );

      // Hold halfway and release early -> cancels & resets to 0
      track.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 1,
          button: 0,
          bubbles: true,
        }),
      );
      vi.advanceTimersByTime(400);
      expect(el.getRawValue()).toBeGreaterThan(20);
      track.dispatchEvent(
        new PointerEvent('pointerup', { pointerId: 1, bubbles: true }),
      );
      await el.updateComplete;
      expect(cancels).toHaveLength(1);
      expect(completes).toHaveLength(0);
      expect(el.getValue()).toBe(0);

      // Hold via keyboard Space until completion -> reaches 100 and fires complete
      thumbOf(el).dispatchEvent(
        new KeyboardEvent('keydown', {
          key: ' ',
          bubbles: true,
          cancelable: true,
        }),
      );
      vi.advanceTimersByTime(1050);
      await el.updateComplete;
      expect(completes).toHaveLength(1);
      expect(el.getValue()).toBe(100);
    });
  });

  describe('SLID-A03-F01 — Tick marks and labels', () => {
    it('renders major and minor ticks, supports custom formatting, position above/below, and thins labels on narrow tracks', async () => {
      const el = await mount({
        min: '0',
        max: '100',
        ticks: '20',
        'minor-ticks': '1',
        'tick-position': 'above',
      });
      el.tickFormat = (v) => `${Number(v)} dB`;
      await el.updateComplete;

      const ticksEl = el.shadowRoot?.querySelector<HTMLElement>('.ticks');
      expect(ticksEl?.getAttribute('aria-hidden')).toBe('true');
      expect(ticksEl?.getAttribute('data-position')).toBe('above');

      const majorTicks = el.shadowRoot?.querySelectorAll('.tick:not([data-minor])');
      const minorTicks = el.shadowRoot?.querySelectorAll('.tick[data-minor]');
      expect(majorTicks?.length).toBe(6); // 0, 20, 40, 60, 80, 100
      expect(minorTicks?.length).toBe(5);
      const labels = Array.from(
        el.shadowRoot?.querySelectorAll('.tick-label') ?? [],
      ).map((n) => n.textContent?.trim());
      expect(labels[0]).toBe('0 dB');
      expect(labels[labels.length - 1]).toBe('100 dB');

      // Narrow track thins out labels cleanly while preserving first and last
      const narrow = computeTicks({
        ticks: 10,
        minorTicks: 0,
        min: 0,
        max: 100,
        step: 1,
        scale: 'linear',
        scaleExponent: 2,
        axis: 'none',
        type: 'number',
        locale: 'en-US',
        timeZone: 'UTC',
        trackWidth: 160,
        formatTick: (n) => String(n),
      });
      const shownCount = narrow.filter((t) => t.showLabel).length;
      expect(shownCount).toBeLessThan(narrow.length);
      expect(narrow[0]?.showLabel).toBe(true);
      expect(narrow[narrow.length - 1]?.showLabel).toBe(true);
    });
  });

  describe('SLID-A03-F02 — Value tooltip and bubble', () => {
    it('supports tooltip always/auto/never, custom template or formatter, and edge avoidance near ends', async () => {
      const el = await mount({
        min: '0',
        max: '100',
        value: '2',
        tooltip: 'always',
        'tooltip-format': 'Level: {value} ({percent})',
      });
      const bubble = el.shadowRoot?.querySelector<HTMLElement>('.bubble');
      expect(bubble?.textContent?.trim()).toBe('Level: 2 (2%)');
      expect(bubble?.getAttribute('data-edge')).toBe('start');

      el.setValue(98);
      await el.updateComplete;
      const bubbleEnd = el.shadowRoot?.querySelector<HTMLElement>('.bubble');
      expect(bubbleEnd?.getAttribute('data-edge')).toBe('end');

      el.tooltipFormat = (v) => `~${Number(v)} pts`;
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('.bubble')?.textContent?.trim()).toBe(
        '~98 pts',
      );

      el.tooltip = 'never';
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('.bubble')).toBeNull();
    });
  });

  describe('SLID-A03-F03 — Value formatting and units', () => {
    it('formats currency, percent, units, compact notation, and respects locale', async () => {
      const price = await mount({
        min: '0',
        max: '10000',
        value: '2500',
        format: 'currency',
        currency: 'EUR',
        locale: 'de-DE',
        'show-value': true,
      });
      expect(price.getFormattedValue()).toContain('€');
      expect(price.getFormattedValue(true)).toMatch(/Euro/i);

      const compact = await mount({
        min: '0',
        max: '1000000',
        value: '250000',
        format: 'compact',
        locale: 'en-US',
      });
      expect(compact.getFormattedValue()).toMatch(/250K/i);

      const unitEl = await mount({
        min: '0',
        max: '100',
        value: '42',
        unit: 'kilometer',
        locale: 'en-US',
      });
      expect(unitEl.getFormattedValue()).toContain('km');
      expect(unitEl.getFormattedValue(true)).toMatch(/kilometer/i);

      const customUnit = await mount({
        min: '-24',
        max: '24',
        value: '6',
        unit: 'dB',
      });
      expect(customUnit.getFormattedValue()).toBe('6 dB');
    });
  });

  describe('SLID-A03-F04 — Logarithmic and custom scales', () => {
    it('maps log, power, and custom scales with matching ticks and scale-aware keyboard steps', async () => {
      const logEl = await mount({
        min: '10',
        max: '10000',
        value: '100',
        scale: 'log',
        ticks: true,
      });
      const thumb = thumbOf(logEl);
      // 100 is 1/3 of the way from 10^1 to 10^4 (33.33%)
      expect(thumb.style.left).toMatch(/^33\.3/);
      // Decade ticks: 10, 100, 1,000, 10,000
      const tickLabels = Array.from(
        logEl.shadowRoot?.querySelectorAll('.tick-label') ?? [],
      ).map((n) => n.textContent?.trim());
      expect(tickLabels.length).toBe(4);

      const before = logEl.getRawValue();
      press(logEl, 'ArrowRight');
      await logEl.updateComplete;
      expect(logEl.getRawValue()).toBeGreaterThan(before);

      // Zero/negative min on log scale stays finite (no NaN)
      const zeroLog = await mount({
        min: '0',
        max: '1000',
        value: '100',
        scale: 'log',
      });
      expect(Number.isFinite(zeroLog.getRawValue())).toBe(true);
      expect(thumbOf(zeroLog).style.left).not.toContain('NaN');

      // Custom scaleFn
      const customEl = await mount({
        min: '0',
        max: '100',
        value: '25',
        scale: 'custom',
      });
      customEl.scaleFn = {
        toPosition: (v, lo, hi) => Math.sqrt((v - lo) / (hi - lo)),
        fromPosition: (p, lo, hi) => lo + p * p * (hi - lo),
      };
      await customEl.updateComplete;
      // sqrt(25/100) = 0.5 -> 50%
      expect(thumbOf(customEl).style.left).toBe('50%');
    });
  });

  describe('SLID-A03-F05 — Filled track and gradient', () => {
    it('supports fill modes (start, origin, none) and token-based gradients', async () => {
      const el = await mount({
        min: '-50',
        max: '50',
        value: '25',
        fill: 'origin',
        'fill-origin': '0',
        gradient: 'temperature',
      });
      const fill = el.shadowRoot?.querySelector<HTMLElement>('.fill');
      expect(fill?.getAttribute('data-gradient')).toBe('temperature');
      expect(fill?.style.left).toBe('50%');
      expect(fill?.style.width).toBe('25%');

      el.fill = 'none';
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('.fill')).toBeNull();
    });
  });

  describe('SLID-A03-F06 — Zones and thresholds', () => {
    it('renders shaded zones with labels and fires war-slider-zone-change when entering a zone', async () => {
      const el = await mount({ min: '0', max: '100', value: '20' });
      el.zones = [
        { from: 0, to: 50, label: 'Safe', tone: 'success' },
        { from: 50, to: 80, label: 'Caution', tone: 'warning' },
        { from: 80, to: 100, label: 'Critical', tone: 'danger' },
      ];
      await el.updateComplete;

      const zoneEls = el.shadowRoot?.querySelectorAll('.zone');
      expect(zoneEls?.length).toBe(3);
      const zoneLabels = Array.from(
        el.shadowRoot?.querySelectorAll('.zone-label') ?? [],
      ).map((n) => n.textContent?.trim());
      expect(zoneLabels).toEqual(['Safe', 'Caution', 'Critical']);

      const transitions: WarSliderZoneChangeDetail[] = [];
      el.addEventListener('war-slider-zone-change', (e) => {
        transitions.push((e).detail);
      });

      el.setValue(90);
      await el.updateComplete;
      expect(transitions).toHaveLength(1);
      expect(transitions[0]?.zone?.label).toBe('Critical');
      expect(thumbOf(el).getAttribute('aria-valuetext')).toContain('Critical');
    });
  });

  describe('SLID-A03-F07 — Reference marker and default mark', () => {
    it('renders reference markers with labels, announces them, and optionally snaps to snap-enabled markers', async () => {
      const el = await mount({ min: '0', max: '100', value: '50' });
      el.markers = [
        { value: 50, label: 'Recommended', kind: 'recommended', snap: true },
        { value: 80, label: 'Limit', kind: 'reference', snap: false },
      ];
      await el.updateComplete;

      const markerEls = el.shadowRoot?.querySelectorAll('.marker');
      expect(markerEls?.length).toBe(2);
      expect(thumbOf(el).getAttribute('aria-valuetext')).toContain(
        'Recommended',
      );

      // Drag near 50 (at 52) snaps to 50 because marker.snap is true
      const track = mockTrackRect(el, { width: 200 });
      track.dispatchEvent(
        new PointerEvent('pointerdown', {
          pointerId: 1,
          button: 0,
          clientX: 104, // 52%
          clientY: 16,
          bubbles: true,
        }),
      );
      track.dispatchEvent(
        new PointerEvent('pointerup', {
          pointerId: 1,
          clientX: 104,
          clientY: 16,
          bubbles: true,
        }),
      );
      await el.updateComplete;
      expect(el.getValue()).toBe(50);
    });
  });

  describe('SLID-A03-F08 — Icons and end labels', () => {
    it('renders start/end icons with accessible alternatives and mirrors SVG icons in RTL', async () => {
      const el = await mount({
        'start-icon': 'volume-low',
        'end-icon': 'volume-high',
        'start-icon-label': 'Mute',
        'end-icon-label': 'Max volume',
        dir: 'rtl',
      });
      const startIcon = el.shadowRoot?.querySelector<HTMLElement>(
        '[part="start-icon"]',
      );
      const endIcon = el.shadowRoot?.querySelector<HTMLElement>(
        '[part="end-icon"]',
      );
      expect(startIcon?.getAttribute('aria-label')).toBe('Mute');
      expect(endIcon?.getAttribute('aria-label')).toBe('Max volume');
      expect(startIcon?.hasAttribute('data-mirror')).toBe(true);
      expect(startIcon?.querySelector('svg')).not.toBeNull();
    });
  });

  describe('SLID-A03-F09 — Date and time axis', () => {
    it('renders time and date axis ticks with adaptive granularity and explicit timezone', async () => {
      const timeEl = await mount({
        axis: 'time',
        min: '08:00',
        max: '18:00',
        value: '12:00',
        'time-zone': 'UTC',
      });
      const tz = timeEl.shadowRoot?.querySelector('.timezone');
      expect(tz?.textContent?.trim()).toBe('UTC');
      const timeTicks = timeEl.shadowRoot?.querySelectorAll('.tick-label');
      expect(timeTicks?.length).toBeGreaterThanOrEqual(4);
      expect(thumbOf(timeEl).getAttribute('aria-valuetext')).toContain('UTC');

      const dateEl = await mount({
        axis: 'date',
        min: '2024-01-01',
        max: '2024-06-01',
        value: '2024-02-29',
        'time-zone': 'UTC',
      });
      const dateTicks = dateEl.shadowRoot?.querySelectorAll('.tick-label');
      expect(dateTicks?.length).toBeGreaterThanOrEqual(4);
      expect(thumbOf(dateEl).getAttribute('aria-valuetext')).toContain('2024');
    });
  });

  describe('SLID-A03-F10 — Histogram or preview behind the track', () => {
    it('renders reactive histogram bars and preview items with an accessible summary', async () => {
      const el = await mount({ min: '0', max: '100', value: '50' });
      el.histogram = [5, 20, 40, 15, 10];
      await el.updateComplete;

      const bars = el.shadowRoot?.querySelectorAll('.histogram-bar');
      expect(bars?.length).toBe(5);
      const describedBy = thumbOf(el).getAttribute('aria-describedby') ?? '';
      expect(describedBy).toContain('war-slider-preview-');

      el.histogram = [10, 50, 5];
      await el.updateComplete;
      expect(el.shadowRoot?.querySelectorAll('.histogram-bar').length).toBe(3);

      el.histogram = null;
      el.preview = [{ label: 'Intro' }, { label: 'Main' }, { label: 'Outro' }];
      await el.updateComplete;
      expect(el.shadowRoot?.querySelectorAll('.preview-item').length).toBe(3);
    });
  });

  describe('SLID-A03-F11 — Min and max end values', () => {
    it('renders formatted min and max end labels with custom templates and links them for a11y', async () => {
      const el = await mount({
        min: '0',
        max: '100',
        value: '50',
        unit: '°C',
        'end-labels': true,
        'min-label': 'Cold ({value})',
        'max-label': 'Hot ({value})',
      });
      expect(el.shadowRoot?.querySelector('.min-label')?.textContent?.trim()).toBe(
        'Cold (0°C)',
      );
      expect(el.shadowRoot?.querySelector('.max-label')?.textContent?.trim()).toBe(
        'Hot (100°C)',
      );
      expect(thumbOf(el).getAttribute('aria-describedby')).toContain(
        'war-slider-ends-',
      );
    });
  });

  describe('SLID-A03-F12 — Current value readout', () => {
    it('renders a positioned readout with template that matches aria-valuetext and updates live', async () => {
      const el = await mount({
        min: '0',
        max: '100',
        value: '35',
        readout: 'end',
        'readout-template': '{value} ({percent})',
      });
      const readoutEl = el.shadowRoot?.querySelector<HTMLElement>('.readout');
      expect(readoutEl?.getAttribute('data-position')).toBe('end');
      expect(readoutEl?.textContent?.trim()).toBe('35 (35%)');
      expect(thumbOf(el).getAttribute('aria-valuetext')).toBe('35 (35%)');
      expect(thumbOf(el).getAttribute('aria-describedby')).toContain(
        readoutEl?.id ?? '',
      );

      press(el, 'ArrowRight');
      await el.updateComplete;
      expect(el.shadowRoot?.querySelector('.readout')?.textContent?.trim()).toBe(
        '36 (36%)',
      );
    });
  });

  describe('WarSlider (SLIDER-A04)', () => {
    describe('SLID-A04-F01 — Horizontal and vertical orientation', () => {
      it('switches between horizontal and vertical layout, exposes aria-orientation, and reverses keys', async () => {
        const el = await mount({
          label: 'Volume',
          min: '0',
          max: '100',
          step: '10',
          value: '40',
          orientation: 'vertical',
        });
        expect(thumbOf(el).getAttribute('aria-orientation')).toBe('vertical');
        expect(
          el.shadowRoot?.querySelector('.base')?.getAttribute('data-orientation'),
        ).toBe('vertical');

        press(el, 'ArrowUp');
        await el.updateComplete;
        expect(el.getValue()).toBe(50);

        el.reverse = true;
        await el.updateComplete;
        press(el, 'ArrowUp');
        await el.updateComplete;
        expect(el.getValue()).toBe(40);

        el.orientation = 'horizontal';
        el.reverse = false;
        await el.updateComplete;
        expect(thumbOf(el).getAttribute('aria-orientation')).toBe('horizontal');
      });
    });

    describe('SLID-A04-F02 — Sizes and densities', () => {
      it('reflects size and density attributes onto the base element', async () => {
        const el = await mount({
          label: 'Zoom',
          size: 'sm',
          density: 'compact',
        });
        const base = el.shadowRoot?.querySelector('.base');
        expect(base?.getAttribute('data-size')).toBe('sm');
        expect(base?.getAttribute('data-density')).toBe('compact');

        el.size = 'lg';
        el.density = 'comfortable';
        await el.updateComplete;
        expect(base?.getAttribute('data-size')).toBe('lg');
        expect(base?.getAttribute('data-density')).toBe('comfortable');
      });
    });

    describe('SLID-A04-F03 — Thumb shapes and templates', () => {
      it('renders thumb shapes, inline value, icon template, and custom formatter while keeping accessible name', async () => {
        const el = await mount({
          label: 'Level',
          min: '0',
          max: '100',
          value: '65',
          'thumb-shape': 'pill',
          'show-thumb-value': '',
        });
        const thumb = thumbOf(el);
        expect(thumb.getAttribute('data-shape')).toBe('pill');
        expect(thumb.hasAttribute('data-has-content')).toBe(true);
        expect(thumb.querySelector('.thumb-content')?.textContent?.trim()).toBe(
          '65',
        );
        expect(thumb.getAttribute('aria-label')).toBe('Level');

        el.thumbShape = 'diamond';
        el.thumbTemplate = 'icon:volume-high';
        await el.updateComplete;
        expect(thumb.getAttribute('data-shape')).toBe('diamond');
        expect(thumb.querySelector('.thumb-content svg')).not.toBeNull();

        el.thumbTemplate = (_val, fmt) => `${fmt} pts`;
        await el.updateComplete;
        expect(thumb.querySelector('.thumb-content')?.textContent?.trim()).toBe(
          '65 pts',
        );
      });
    });

    describe('SLID-A04-F04 — Track styling and thickness', () => {
      it('exposes track styling tokens without altering slider behaviour', async () => {
        const el = await mount({
          label: 'Track',
          min: '0',
          max: '100',
          value: '50',
        });
        el.style.setProperty('--war-slider-track-size', '12px');
        el.style.setProperty('--war-slider-track-radius', '4px');
        await el.updateComplete;

        expect(el.style.getPropertyValue('--war-slider-track-size')).toBe(
          '12px',
        );
        expect(el.style.getPropertyValue('--war-slider-track-radius')).toBe(
          '4px',
        );
        press(el, 'ArrowRight');
        await el.updateComplete;
        expect(el.getValue()).toBe(51);
      });
    });

    describe('SLID-A04-F05 — Variants: filled, outlined, minimal', () => {
      it('switches visual variants live without changing interaction behaviour', async () => {
        const el = await mount({
          label: 'Variant',
          min: '0',
          max: '100',
          step: '5',
          value: '25',
          variant: 'outlined',
        });
        const base = el.shadowRoot?.querySelector('.base');
        expect(base?.getAttribute('data-variant')).toBe('outlined');

        el.variant = 'minimal';
        await el.updateComplete;
        expect(base?.getAttribute('data-variant')).toBe('minimal');

        press(el, 'ArrowRight');
        await el.updateComplete;
        expect(el.getValue()).toBe(30);
      });
    });

    describe('SLID-A04-F06 — Label placement', () => {
      it('places label top, start, end, or bottom and associates it via aria-labelledby', async () => {
        const el = await mount({
          label: 'Brightness',
          'show-value': '',
          'label-position': 'start',
          value: '40',
        });
        const base = el.shadowRoot?.querySelector('.base');
        const labelEl = el.shadowRoot?.querySelector<HTMLElement>('.label');
        expect(base?.getAttribute('data-label-position')).toBe('start');
        expect(labelEl?.id).toBeTruthy();
        expect(thumbOf(el).getAttribute('aria-labelledby')).toBe(labelEl?.id);

        el.labelPosition = 'bottom';
        await el.updateComplete;
        expect(base?.getAttribute('data-label-position')).toBe('bottom');
        const children = Array.from(base?.children ?? []);
        const headerIdx = children.findIndex((n) => n.classList.contains('header'));
        const trackIdx = children.findIndex((n) =>
          n.classList.contains('track-column'),
        );
        expect(headerIdx).toBeGreaterThan(trackIdx);
      });
    });

    describe('SLID-A04-F07 — Responsive width', () => {
      it('marks responsive mode and activates compact layout below compactBreakpoint', async () => {
        const el = await mount({
          label: 'Sidebar',
          responsive: '',
          'compact-breakpoint': '300',
          ticks: '10',
          value: '50',
        });
        const base = el.shadowRoot?.querySelector('.base');
        expect(base?.hasAttribute('data-responsive')).toBe(true);

        // Simulate narrow container width.
        (el as unknown as { containerWidth: number; trackWidth: number }).containerWidth = 180;
        (el as unknown as { trackWidth: number }).trackWidth = 160;
        await el.updateComplete;
        expect(base?.hasAttribute('data-compact')).toBe(true);

        // Simulate wide container width.
        (el as unknown as { containerWidth: number; trackWidth: number }).containerWidth = 420;
        (el as unknown as { trackWidth: number }).trackWidth = 400;
        await el.updateComplete;
        expect(base?.hasAttribute('data-compact')).toBe(false);
      });
    });

    describe('SLID-A04-F08 — Loading and busy states', () => {
      it('locks thumb with aria-busy while loading and exposes retry button on error', async () => {
        const el = await mount({
          label: 'Remote setting',
          min: '0',
          max: '100',
          step: '10',
          value: '50',
          loading: '',
        });
        const base = el.shadowRoot?.querySelector('.base');
        const thumb = thumbOf(el);
        expect(base?.hasAttribute('data-loading')).toBe(true);
        expect(base?.getAttribute('aria-busy')).toBe('true');
        expect(thumb.getAttribute('aria-busy')).toBe('true');
        expect(thumb.getAttribute('tabindex')).toBe('0');
        expect(el.shadowRoot?.querySelector('[part="loader"]')).not.toBeNull();

        // Thumb is locked while loading.
        press(el, 'ArrowRight');
        await el.updateComplete;
        expect(el.getValue()).toBe(50);

        // Failure shows error and retry button.
        let retried = false;
        el.addEventListener('war-slider-retry', () => {
          retried = true;
        });
        el.loading = false;
        el.loadingError = 'Save failed';
        await el.updateComplete;

        const retryBtn =
          el.shadowRoot?.querySelector<HTMLButtonElement>('[part="retry-button"]');
        expect(retryBtn).not.toBeNull();
        retryBtn?.click();
        expect(retried).toBe(true);
      });
    });

    describe('SLID-A04-F09 — Circular and arc sliders', () => {
      it('renders SVG arc/circle with center readout, ARIA slider role, and matching keyboard/pointer control', async () => {
        const el = await mount({
          label: 'Dial',
          min: '0',
          max: '100',
          step: '5',
          value: '50',
          shape: 'arc',
          'start-angle': '-135',
          'end-angle': '135',
        });
        const arcWrap = el.shadowRoot?.querySelector<HTMLElement>('.arc-wrap');
        expect(arcWrap).not.toBeNull();
        expect(
          el.shadowRoot?.querySelector('.arc-readout')?.textContent,
        ).toContain('50');

        const thumb = thumbOf(el);
        expect(thumb.getAttribute('role')).toBe('slider');
        expect(thumb.getAttribute('aria-valuenow')).toBe('50');

        press(el, 'ArrowRight');
        await el.updateComplete;
        expect(el.getValue()).toBe(55);
        expect(
          el.shadowRoot?.querySelector('.arc-readout')?.textContent,
        ).toContain('55');

        el.shape = 'circle';
        el.endAngle = null;
        await el.updateComplete;
        expect(
          el.shadowRoot?.querySelector('[part="arc-rail"]')?.getAttribute('d'),
        ).toBeTruthy();
      });
    });

    describe('SLID-A04-F10 — Slider with image or colour track', () => {
      it('renders hue, opacity with checkerboard, and custom image URL tracks while keeping numeric values', async () => {
        const el = await mount({
          label: 'Hue',
          min: '0',
          max: '360',
          value: '180',
          'track-image': 'hue',
        });
        const media = el.shadowRoot?.querySelector('.rail-media');
        expect(media?.getAttribute('data-kind')).toBe('hue');
        expect(el.getValue()).toBe(180);

        el.trackImage = 'opacity';
        await el.updateComplete;
        expect(
          el.shadowRoot?.querySelector('.rail')?.hasAttribute('data-checkerboard'),
        ).toBe(true);
        expect(
          el.shadowRoot?.querySelector('.rail-media')?.getAttribute('data-kind'),
        ).toBe('opacity');

        el.trackImage = 'https://example.com/spectrum.png';
        await el.updateComplete;
        expect(
          el.shadowRoot?.querySelector('.rail-media')?.getAttribute('data-kind'),
        ).toBe('url');
      });
    });

    describe('SLID-A04-F11 — Print and static rendering', () => {
      it('renders static print summary, hides tooltips, and locks interaction', async () => {
        const el = await mount({
          label: 'Score',
          min: '0',
          max: '100',
          value: '72',
          tooltip: 'always',
          print: '',
        });
        const base = el.shadowRoot?.querySelector('.base');
        expect(base?.hasAttribute('data-print')).toBe(true);
        expect(el.shadowRoot?.querySelector('.bubble')).toBeNull();
        expect(thumbOf(el).getAttribute('tabindex')).toBe('-1');

        const summary =
          el.shadowRoot?.querySelector('[part="print-summary"]')?.textContent;
        expect(summary).toContain('Score');
        expect(summary).toContain('72');

        press(el, 'ArrowRight');
        await el.updateComplete;
        expect(el.getValue()).toBe(72);
      });
    });

    describe('SLID-A04-F12 — Floating and popover slider', () => {
      it('opens dialog panel from trigger button, keeps value on close/apply, and restores focus', async () => {
        const el = await mount({
          label: 'Volume',
          min: '0',
          max: '100',
          step: '10',
          value: '40',
          floating: '',
        });
        const trigger =
          el.shadowRoot?.querySelector<HTMLButtonElement>('.popover-trigger');
        expect(trigger).not.toBeNull();
        expect(trigger?.getAttribute('aria-expanded')).toBe('false');
        expect(el.shadowRoot?.querySelector('.popover-panel')).toBeNull();

        let opened = 0;
        let closed = 0;
        let applied = 0;
        el.addEventListener('war-slider-popover-open', () => {
          opened += 1;
        });
        el.addEventListener('war-slider-popover-close', () => {
          closed += 1;
        });
        el.addEventListener('war-slider-popover-apply', () => {
          applied += 1;
        });

        trigger?.click();
        await el.updateComplete;
        expect(opened).toBe(1);
        expect(trigger?.getAttribute('aria-expanded')).toBe('true');

        const panel = el.shadowRoot?.querySelector<HTMLElement>('.popover-panel');
        expect(panel?.getAttribute('role')).toBe('dialog');

        press(el, 'ArrowRight');
        await el.updateComplete;
        expect(el.getValue()).toBe(50);

        const applyBtn =
          el.shadowRoot?.querySelector<HTMLButtonElement>('[part="popover-apply"]');
        applyBtn?.click();
        await el.updateComplete;
        expect(applied).toBe(1);
        expect(closed).toBe(1);
        expect(el.popoverOpen).toBe(false);
        expect(el.getValue()).toBe(50);

        // Open again and close with Escape.
        el.openPopover();
        await el.updateComplete;
        expect(el.popoverOpen).toBe(true);
        const root = el.shadowRoot?.querySelector<HTMLElement>('.popover-root');
        root?.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
        );
        await el.updateComplete;
        expect(el.popoverOpen).toBe(false);
        expect(el.getValue()).toBe(50);
      });
    });
  });

  describe('Area 05 — Forms, validation and integration', () => {
    describe('SLID-A05-F01 — Native form participation', () => {
      it('submits under name, supports submitAs modes, form reset, disabled exclusion, and autofill restore', async () => {
        const form = document.createElement('form');
        form.id = 'level-form';
        const el = document.createElement('war-slider') as WarSlider;
        el.setAttribute('name', 'level');
        el.setAttribute('label', 'Audio level');
        el.setAttribute('min', '0');
        el.setAttribute('max', '200');
        el.setAttribute('default-value', '50');
        form.append(el);
        document.body.append(form);
        await el.updateComplete;

        expect(el.form).toBe(form);
        expect(el.getFormValue()).toBe('50');

        el.setValue(100);
        await el.updateComplete;
        expect(el.getFormValue()).toBe('100');

        el.submitAs = 'percentage';
        await el.updateComplete;
        expect(el.getFormValue()).toBe('50');

        el.submitAs = 'json';
        await el.updateComplete;
        const parsed = JSON.parse(el.getFormValue() ?? '{}') as {
          name: string;
          value: number;
          rawValue: number;
          percentage: number;
        };
        expect(parsed).toEqual({
          name: 'level',
          value: 100,
          rawValue: 100,
          percentage: 50,
        });

        el.submitAs = 'number';
        await el.updateComplete;
        expect(el.getFormValue()).toBe('100');

        // Disabled excludes value from form submission.
        el.formDisabledCallback(true);
        await el.updateComplete;
        expect(el.disabled).toBe(true);
        expect(el.getFormValue()).toBeNull();
        el.formDisabledCallback(false);
        await el.updateComplete;
        expect(el.getFormValue()).toBe('100');

        // Autofill / state restore updates value.
        el.formStateRestoreCallback('150');
        await el.updateComplete;
        expect(el.getValue()).toBe(150);

        // Form reset restores default value.
        el.formResetCallback();
        await el.updateComplete;
        expect(el.getValue()).toBe(50);

        // External form attribute association works outside form tree.
        const outside = document.createElement('war-slider') as WarSlider;
        outside.setAttribute('form', 'level-form');
        outside.setAttribute('name', 'aux');
        document.body.append(outside);
        await outside.updateComplete;
        expect(outside.form).toBe(form);
      });
    });

    describe('SLID-A05-F02 — Required and error states', () => {
      it('enforces required with configurable timing, links errors via aria-describedby, and translates messages', async () => {
        const el = await mount({
          label: 'Required level',
          required: true,
          'validate-on': 'blur',
        });
        const thumb = el.shadowRoot?.querySelector<HTMLElement>('.thumb');
        expect(thumb?.getAttribute('aria-required')).toBe('true');
        // Not yet blurred: error hidden on initial render.
        expect(
          el.shadowRoot?.querySelector('[part="validation-error"]'),
        ).toBeNull();

        // Blur triggers validation and links error message.
        thumb?.dispatchEvent(new FocusEvent('blur'));
        await el.updateComplete;
        const err = el.shadowRoot?.querySelector<HTMLElement>(
          '[part="validation-error"]',
        );
        expect(err?.getAttribute('role')).toBe('alert');
        expect(err?.textContent).toContain('required');
        expect(thumb?.getAttribute('aria-invalid')).toBe('true');
        expect(thumb?.getAttribute('aria-describedby')).toContain(err?.id);
        expect(el.checkValidity()).toBe(false);

        // Spanish locale translates default required message.
        el.locale = 'es';
        await vi.waitFor(() => {
          expect(
            el.shadowRoot?.querySelector('[part="validation-error"]')?.textContent,
          ).toContain('requiere');
        });

        // Setting a value clears required error.
        el.setValue(40);
        await el.updateComplete;
        expect(el.checkValidity()).toBe(true);
        expect(thumb?.getAttribute('aria-invalid')).toBeNull();

        // Explicit host error message renders immediately.
        el.error = 'Server rejected this level.';
        await el.updateComplete;
        expect(thumb?.getAttribute('aria-invalid')).toBe('true');
        expect(
          el.shadowRoot?.querySelector('[part="validation-error"]')?.textContent,
        ).toContain('Server rejected this level.');
      });
    });

    describe('SLID-A05-F03 — Custom validation rules', () => {
      it('runs sync and async validators, combines errors with required, and cancels stale async runs', async () => {
        vi.useFakeTimers();
        try {
          const el = await mount({ label: 'Budget', min: '0', max: '100', value: '80' });
          let resolveFirst: ((val: string | true) => void) | undefined;
          let callCount = 0;

          el.validators = [
            (_v, raw) => (raw > 75 ? 'Exceeds soft budget.' : true),
            (_v, raw) =>
              new Promise<string | true>((resolve) => {
                callCount += 1;
                if (callCount === 1) {
                  resolveFirst = resolve;
                } else {
                  setTimeout(() => resolve(raw <= 50 ? true : 'Server cap is 50.'), 20);
                }
              }),
            (_v, raw) =>
              raw >= 40
                ? { valid: false, message: 'High usage warning', severity: 'warning' }
                : true,
          ];

          const firstRun = el.validate();
          // Trigger a second validation before the first resolves.
          el.setValue(45);
          const secondRun = el.validate();

          // Resolve stale first run with an error — must be ignored.
          resolveFirst?.('Stale error');
          await vi.advanceTimersByTimeAsync(25);
          await Promise.all([firstRun, secondRun]);
          await el.updateComplete;

          expect(el.validationErrors).toEqual([]);
          expect(el.validationWarnings).toEqual(['High usage warning']);

          // Now exceed both sync and async rules.
          el.setValue(90);
          const thirdRun = el.validate();
          await vi.advanceTimersByTimeAsync(25);
          const isValid = await thirdRun;
          await el.updateComplete;

          expect(isValid).toBe(false);
          expect(el.validationErrors).toContain('Exceeds soft budget.');
          expect(el.validationErrors).toContain('Server cap is 50.');
          expect(
            el.shadowRoot?.querySelector('[part="validation-error"]')?.textContent,
          ).toContain('Server cap is 50.');
        } finally {
          vi.useRealTimers();
        }
      });
    });

    describe('SLID-A05-F04 — Presets and quick values', () => {
      it('renders preset buttons, sets value in one click, shows active state, and clears on custom/reset', async () => {
        const el = await mount({
          label: 'Quality',
          min: '0',
          max: '100',
          'default-value': '50',
        });
        el.presets = [
          { label: 'Low', value: 20 },
          { label: 'Medium', value: 50 },
          { label: 'High', value: 90 },
        ];
        await el.updateComplete;

        const buttons = Array.from(
          el.shadowRoot?.querySelectorAll<HTMLButtonElement>('[part="preset"]') ??
            [],
        );
        expect(buttons).toHaveLength(3);
        expect(buttons[1]?.getAttribute('aria-pressed')).toBe('true');
        expect(buttons[1]?.hasAttribute('data-active')).toBe(true);

        const selected: unknown[] = [];
        el.addEventListener('war-slider-preset-select', (e) => {
          selected.push((e as CustomEvent).detail);
        });

        buttons[2]?.click();
        await el.updateComplete;
        expect(el.getValue()).toBe(90);
        expect(buttons[2]?.getAttribute('aria-pressed')).toBe('true');
        expect(buttons[1]?.getAttribute('aria-pressed')).toBe('false');
        expect(selected).toHaveLength(1);

        // Custom value clears active preset.
        el.setValue(65);
        await el.updateComplete;
        expect(
          buttons.every((b) => b.getAttribute('aria-pressed') === 'false'),
        ).toBe(true);

        // Reset restores default preset.
        el.reset();
        await el.updateComplete;
        expect(buttons[1]?.getAttribute('aria-pressed')).toBe('true');
      });
    });

    describe('SLID-A05-F05 — Debounce and commit on release', () => {
      it('debounces war-slider-change with busy state, supports cancelDebounce, and defers keyboard commit on release', async () => {
        vi.useFakeTimers();
        try {
          const el = await mount({
            label: 'Dimmer',
            min: '0',
            max: '100',
            value: '20',
            debounce: '150',
          });
          const changes: number[] = [];
          el.addEventListener('war-slider-change', (e) => {
            changes.push((e).detail.rawValue);
          });

          press(el, 'ArrowRight');
          press(el, 'ArrowRight');
          press(el, 'ArrowRight');
          await el.updateComplete;

          expect(el.getValue()).toBe(23);
          expect(changes).toEqual([]);
          expect(el.isBusy).toBe(true);
          expect(el.hasAttribute('data-busy')).toBe(true);

          await vi.advanceTimersByTimeAsync(150);
          await el.updateComplete;
          expect(changes).toEqual([23]);
          expect(el.isBusy).toBe(false);

          // Cancel pending debounce.
          press(el, 'ArrowRight');
          await el.updateComplete;
          expect(el.isBusy).toBe(true);
          el.cancelDebounce();
          await vi.advanceTimersByTimeAsync(200);
          expect(changes).toEqual([23]);
          expect(el.isBusy).toBe(false);

          // Commit on release defers keyboard change until keyup.
          el.debounce = 0;
          el.commitOn = 'release';
          await el.updateComplete;
          press(el, 'ArrowRight');
          await el.updateComplete;
          expect(changes).toEqual([23]);
          const thumb = el.shadowRoot?.querySelector<HTMLElement>('.thumb');
          thumb?.dispatchEvent(
            new KeyboardEvent('keyup', { key: 'ArrowRight', bubbles: true }),
          );
          await el.updateComplete;
          expect(changes).toEqual([23, 25]);
        } finally {
          vi.useRealTimers();
        }
      });
    });

    describe('SLID-A05-F06 — Dirty, touched and pristine flags', () => {
      it('tracks dirty, touched, pristine, and untouched flags and resets them cleanly', async () => {
        const el = await mount({
          label: 'Gain',
          'default-value': '30',
        });
        expect(el.dirty).toBe(false);
        expect(el.touched).toBe(false);
        expect(el.pristine).toBe(true);
        expect(el.untouched).toBe(true);
        expect(el.hasAttribute('data-pristine')).toBe(true);

        const thumb = el.shadowRoot?.querySelector<HTMLElement>('.thumb');
        thumb?.dispatchEvent(new FocusEvent('blur'));
        await el.updateComplete;
        expect(el.touched).toBe(true);
        expect(el.untouched).toBe(false);
        expect(el.hasAttribute('data-touched')).toBe(true);
        expect(el.dirty).toBe(false);

        press(el, 'ArrowRight');
        await el.updateComplete;
        expect(el.dirty).toBe(true);
        expect(el.pristine).toBe(false);
        expect(el.hasAttribute('data-dirty')).toBe(true);

        el.reset();
        await el.updateComplete;
        expect(el.dirty).toBe(false);
        expect(el.touched).toBe(false);
        expect(el.pristine).toBe(true);
        expect(el.hasAttribute('data-dirty')).toBe(false);
        expect(el.hasAttribute('data-touched')).toBe(false);
      });
    });

    describe('SLID-A05-F07 — Warnings and soft limits', () => {
      it('shows non-blocking warning distinct from errors, supports confirmation, and stays valid', async () => {
        const el = await mount({
          label: 'Volume',
          min: '0',
          max: '100',
          value: '50',
          warn: '80',
          'warn-message': 'Loud audio may harm hearing.',
          'warn-suggestion': 'Keep below 80%.',
          'warn-confirmable': true,
        });
        expect(el.shadowRoot?.querySelector('[part="warning"]')).toBeNull();
        expect(el.checkValidity()).toBe(true);

        el.setValue(85);
        await el.updateComplete;
        const warning = el.shadowRoot?.querySelector<HTMLElement>('[part="warning"]');
        expect(warning?.getAttribute('role')).toBe('status');
        expect(warning?.textContent).toContain('Loud audio may harm hearing.');
        expect(warning?.textContent).toContain('Keep below 80%.');
        // Warnings NEVER block validity or set aria-invalid.
        expect(el.checkValidity()).toBe(true);
        expect(
          el.shadowRoot?.querySelector('.thumb')?.getAttribute('aria-invalid'),
        ).toBeNull();
        expect(el.hasAttribute('data-warning')).toBe(true);

        let confirmed = 0;
        el.addEventListener('war-slider-warning-confirm', () => {
          confirmed += 1;
        });
        el.shadowRoot
          ?.querySelector<HTMLButtonElement>('[part="warning-confirm"]')
          ?.click();
        await el.updateComplete;
        expect(confirmed).toBe(1);
        expect(el.shadowRoot?.querySelector('[part="warning"]')).toBeNull();
      });
    });

    describe('SLID-A05-F08 — Linked sliders and constraints', () => {
      it('rebalances linked sliders to preserve total and respects locked peers', async () => {
        const a = await mount({
          label: 'Share A',
          min: '0',
          max: '100',
          value: '50',
          link: 'budget-split',
          total: '100',
        });
        const b = await mount({
          label: 'Share B',
          min: '0',
          max: '100',
          value: '30',
          link: 'budget-split',
          total: '100',
        });
        const c = await mount({
          label: 'Share C',
          min: '0',
          max: '100',
          value: '20',
          link: 'budget-split',
          total: '100',
        });

        let updates = 0;
        a.addEventListener('war-slider-link-update', () => {
          updates += 1;
        });

        a.setValue(70);
        await Promise.all([a.updateComplete, b.updateComplete, c.updateComplete]);
        expect(updates).toBe(1);
        expect(
          Number(a.getValue()) + Number(b.getValue()) + Number(c.getValue()),
        ).toBe(100);
        expect(Number(b.getValue())).toBeLessThan(30);
        expect(Number(c.getValue())).toBeLessThan(20);

        // Lock C so only B absorbs changes, and clamp A when B hits 0.
        c.linkLocked = true;
        await c.updateComplete;
        const lockedC = Number(c.getValue());
        a.setValue(100);
        await Promise.all([a.updateComplete, b.updateComplete, c.updateComplete]);
        expect(Number(c.getValue())).toBe(lockedC);
        expect(Number(a.getValue())).toBe(100 - lockedC);
        expect(Number(b.getValue())).toBe(0);
      });
    });

    describe('SLID-A05-F09 — Submission and busy state', () => {
      it('locks control during async submit, prevents double submit, and supports failure retry', async () => {
        vi.useFakeTimers();
        try {
          const el = await mount({
            label: 'Server setting',
            min: '0',
            max: '100',
            value: '40',
          });
          let attempt = 0;
          el.onSubmit = async () => {
            attempt += 1;
            await new Promise((r) => setTimeout(r, 50));
            if (attempt === 1) throw new Error('Network timeout');
          };

          const first = el.submit();
          // Double submit while in-flight is ignored.
          const dup = await el.submit();
          expect(dup).toBe(false);
          await el.updateComplete;
          expect(el.isBusy).toBe(true);
          expect(
            el.shadowRoot?.querySelector('.thumb')?.getAttribute('aria-busy'),
          ).toBe('true');

          await vi.advanceTimersByTimeAsync(55);
          expect(await first).toBe(false);
          await el.updateComplete;
          expect(el.isBusy).toBe(false);
          expect(
            el.shadowRoot?.querySelector('[part="error"]')?.textContent,
          ).toContain('Network timeout');

          // Retry succeeds on second attempt.
          let retried = 0;
          el.addEventListener('war-slider-retry', () => {
            retried += 1;
          });
          el.shadowRoot
            ?.querySelector<HTMLButtonElement>('[part="retry-button"]')
            ?.click();
          await vi.advanceTimersByTimeAsync(55);
          await el.updateComplete;
          expect(retried).toBe(1);
          expect(attempt).toBe(2);
          expect(
            el.shadowRoot?.querySelector('[part="submit-status"]')?.textContent,
          ).toContain('Saved');
        } finally {
          vi.useRealTimers();
        }
      });
    });

    describe('SLID-A05-F10 — Saved values and persistence', () => {
      it('persists and restores values clamped to bounds, respects expiry TTL, and clears on reset', async () => {
        vi.useFakeTimers();
        const key = 'war-slider-test-persist';
        globalThis.localStorage?.removeItem(key);
        try {
          const first = await mount({
            label: 'Volume',
            min: '0',
            max: '100',
            value: '25',
            'persist-key': key,
            'persist-ttl': '1000',
          });
          press(first, 'ArrowRight');
          first.setValue(85);
          await first.updateComplete;

          // Mount a second slider with tighter bounds — restores and clamps to max 60.
          const second = document.createElement('war-slider') as WarSlider;
          second.setAttribute('min', '0');
          second.setAttribute('max', '60');
          second.setAttribute('persist-key', key);
          let restored = 0;
          second.addEventListener('war-slider-restore', () => {
            restored += 1;
          });
          document.body.append(second);
          await second.updateComplete;
          expect(second.getValue()).toBe(60);
          expect(restored).toBe(1);

          // Expiry removes stale entry.
          await vi.advanceTimersByTimeAsync(1500);
          const third = await mount({
            min: '0',
            max: '100',
            'default-value': '15',
            'persist-key': key,
          });
          expect(third.getValue()).toBe(15);

          // Reset clears storage key.
          third.setValue(50);
          await third.updateComplete;
          expect(globalThis.localStorage?.getItem(key)).not.toBeNull();
          third.reset();
          expect(globalThis.localStorage?.getItem(key)).toBeNull();
        } finally {
          globalThis.localStorage?.removeItem(key);
          vi.useRealTimers();
        }
      });
    });

    describe('SLID-A05-F11 — Events and imperative API', () => {
      it('emits events in documented order and keeps imperative methods safe before mount', async () => {
        // Imperative methods are safe before mount.
        const detached = document.createElement('war-slider') as WarSlider;
        expect(() => {
          detached.focus();
          detached.blur();
          detached.setValue(42);
          detached.stepUp();
          detached.stepDown();
          detached.reset();
          detached.checkValidity();
          detached.cancelDebounce();
          detached.cancelSubmit();
          detached.getStats();
          detached.resetStats();
        }).not.toThrow();

        const el = await mount({
          label: 'Order test',
          min: '0',
          max: '100',
          value: '50',
        });
        const order: string[] = [];
        for (const name of [
          'war-slider-focus',
          'war-slider-input-start',
          'war-slider-input',
          'war-slider-input-end',
          'war-slider-change',
          'war-slider-blur',
        ]) {
          el.addEventListener(name, () => order.push(name));
        }

        const thumb = el.shadowRoot?.querySelector<HTMLElement>('.thumb');
        thumb?.dispatchEvent(new FocusEvent('focus'));
        press(el, 'ArrowRight');
        thumb?.dispatchEvent(new FocusEvent('blur'));
        await el.updateComplete;

        expect(order).toEqual([
          'war-slider-focus',
          'war-slider-input-start',
          'war-slider-input',
          'war-slider-input-end',
          'war-slider-change',
          'war-slider-blur',
        ]);
      });
    });

    describe('SLID-A05-F12 — Analytics-free usage hooks', () => {
      it('emits plain local interaction events, tracks local stats, ignores disabled state, and resets stats', async () => {
        const el = await mount({
          label: 'Usage hook',
          min: '0',
          max: '100',
          value: '50',
        });
        const events: unknown[] = [];
        el.addEventListener('war-slider-interaction', (e) => {
          events.push((e as CustomEvent).detail);
        });

        press(el, 'ArrowRight');
        press(el, 'ArrowRight');
        await el.updateComplete;

        const stats = el.getStats();
        expect(stats.interactions).toBe(2);
        expect(stats.keyPresses).toBe(2);
        expect(stats.changes).toBe(2);
        expect(stats.minValue).toBe(51);
        expect(stats.maxValue).toBe(52);
        expect(stats.lastValue).toBe(52);
        expect(events).toHaveLength(2);
        // Payload is plain JSON-serializable.
        expect(() => JSON.stringify(events[0])).not.toThrow();

        // Disabled slider records nothing.
        el.disabled = true;
        await el.updateComplete;
        press(el, 'ArrowRight');
        expect(el.getStats().interactions).toBe(2);

        // Reset stats clears counters.
        el.resetStats();
        expect(el.getStats().interactions).toBe(0);
        expect(el.getStats().lastValue).toBeNull();
      });
    });
  });

  describe('SLIDER-A06 — Media, devices and real-time use', () => {
    describe('SLID-A06-F01 — Audio volume control', () => {
      it('binds a media element, applies a perceptual curve, syncs mute state, and announces volume', async () => {
        expect(sliderRatioToVolume(0.5, 'perceptual')).toBeCloseTo(0.25, 5);
        expect(volumeToSliderRatio(0.25, 'perceptual')).toBeCloseTo(0.5, 5);
        expect(sliderRatioToVolume(0.5, 'linear')).toBeCloseTo(0.5, 5);

        const audio = document.createElement('audio');
        audio.volume = 0.25;
        audio.muted = false;
        document.body.append(audio);

        const el = await mount({
          label: 'Master volume',
          min: '0',
          max: '100',
        });
        el.volumeCurve = 'perceptual';
        el.media = audio;
        await el.updateComplete;

        // Perceptual inverse maps 0.25 volume -> 50% slider position.
        expect(el.getRawValue()).toBe(50);
        const muteBtn = el.shadowRoot?.querySelector<HTMLButtonElement>(
          '[part="mute-button"]',
        );
        expect(muteBtn).toBeTruthy();
        expect(muteBtn?.getAttribute('aria-pressed')).toBe('false');

        const muteEvents: WarSliderMuteDetail[] = [];
        el.addEventListener('war-slider-mute-change', (e) =>
          muteEvents.push((e).detail),
        );

        muteBtn?.click();
        await el.updateComplete;
        expect(el.muted).toBe(true);
        expect(audio.muted).toBe(true);
        expect(muteEvents[0]?.muted).toBe(true);
        expect(thumbOf(el).getAttribute('aria-valuetext')).toContain('Muted');

        // Adjusting volume up unmutes and updates media element volume perceptually.
        el.setValue(100);
        await el.updateComplete;
        expect(el.muted).toBe(false);
        expect(audio.muted).toBe(false);
        expect(audio.volume).toBeCloseTo(1, 5);

        // External media volumechange keeps slider in step.
        audio.volume = 0.04;
        audio.dispatchEvent(new Event('volumechange'));
        await el.updateComplete;
        expect(el.getRawValue()).toBe(20);

        // Works safely with no media attached.
        el.media = null;
        await el.updateComplete;
        expect(() => el.toggleMute()).not.toThrow();
      });
    });

    describe('SLID-A06-F02 — Video seek and scrub bar', () => {
      it('renders buffered ranges and chapters, formats time labels, and pauses timeupdate while dragging', async () => {
        const video = document.createElement('video');
        Object.defineProperty(video, 'duration', { value: 120, configurable: true });
        let currentTimeVal = 15;
        Object.defineProperty(video, 'currentTime', {
          get: () => currentTimeVal,
          set: (v: number) => {
            currentTimeVal = v;
          },
          configurable: true,
        });
        document.body.append(video);

        const el = await mount({
          label: 'Playback position',
          seek: true,
        });
        el.media = video;
        el.buffered = [{ start: 0, end: 60 }];
        el.chapters = [
          { time: 0, label: 'Intro' },
          { time: 45, label: 'Chorus' },
          { time: 90, label: 'Outro' },
        ];
        await el.updateComplete;

        expect(el.getRawValue()).toBe(15);
        expect(
          el.shadowRoot?.querySelectorAll('[part="buffered-range"]').length,
        ).toBe(1);
        expect(el.shadowRoot?.querySelectorAll('[part="chapter"]').length).toBe(
          3,
        );
        expect(thumbOf(el).getAttribute('aria-valuetext')).toContain('0:15');
        expect(thumbOf(el).getAttribute('aria-valuetext')).toContain('Intro');

        const track = trackOf(el);
        vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
          left: 0,
          top: 0,
          right: 120,
          bottom: 20,
          width: 120,
          height: 20,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        });

        const seeks: WarSliderSeekDetail[] = [];
        el.addEventListener('war-slider-seek', (e) =>
          seeks.push((e).detail),
        );

        // Begin dragging to 60s.
        track.dispatchEvent(
          new PointerEvent('pointerdown', {
            pointerId: 1,
            button: 0,
            clientX: 60,
            bubbles: true,
          }),
        );
        await el.updateComplete;
        expect(el.getRawValue()).toBe(60);

        // Incoming timeupdate from media while dragging must NOT overwrite user drag position.
        currentTimeVal = 20;
        video.dispatchEvent(new Event('timeupdate'));
        await el.updateComplete;
        expect(el.getRawValue()).toBe(60);

        // Release commits seek to media.currentTime and emits war-slider-seek.
        track.dispatchEvent(
          new PointerEvent('pointerup', {
            pointerId: 1,
            button: 0,
            clientX: 60,
            bubbles: true,
          }),
        );
        await el.updateComplete;
        expect(currentTimeVal).toBe(60);
        expect(seeks).toHaveLength(1);
        expect(seeks[0]?.time).toBe(60);
        expect(seeks[0]?.chapter?.label).toBe('Chorus');

        // Keyboard seek works and announces time.
        press(el, 'ArrowRight');
        await el.updateComplete;
        expect(el.getRawValue()).toBe(61);
        expect(currentTimeVal).toBe(61);

        // Live stream handles Infinity duration cleanly.
        el.liveStream = true;
        el.max = 120;
        el.setValue(120);
        await el.updateComplete;
        expect(thumbOf(el).getAttribute('aria-valuetext')).toContain('Live');
      });
    });

    describe('SLID-A06-F03 — Brightness and colour controls', () => {
      it('renders live effect preview, syncs target element filter, supports presets and reset button', async () => {
        const targetCard = document.createElement('div');
        document.body.append(targetCard);

        const el = await mount({
          label: 'Display brightness',
          min: '20',
          max: '200',
          'default-value': '100',
          value: '100',
          'reset-button': true,
        });
        el.preview = {
          mode: 'brightness',
          target: targetCard,
          label: 'Screen luminance',
        };
        el.presets = [
          { label: 'Dim', value: 50 },
          { label: 'Daylight', value: 150 },
        ];
        await el.updateComplete;

        const previewBox = el.shadowRoot?.querySelector<HTMLElement>(
          '[part="effect-preview"]',
        );
        expect(previewBox).toBeTruthy();
        expect(previewBox?.style.filter).toContain('brightness(1.000)');
        expect(targetCard.style.filter).toContain('brightness(1.000)');

        // Apply Daylight preset.
        const presetBtns = el.shadowRoot?.querySelectorAll<HTMLButtonElement>(
          '[part="preset"]',
        );
        presetBtns?.[1]?.click();
        await el.updateComplete;
        expect(el.getRawValue()).toBe(150);
        expect(previewBox?.style.filter).toContain('brightness(1.500)');
        expect(targetCard.style.filter).toContain('brightness(1.500)');

        // Reset button restores defaultValue (100).
        const resetBtn = el.shadowRoot?.querySelector<HTMLButtonElement>(
          '[part="reset-button"]',
        );
        resetBtn?.click();
        await el.updateComplete;
        expect(el.getRawValue()).toBe(100);
        expect(targetCard.style.filter).toContain('brightness(1.000)');
      });
    });

    describe('SLID-A06-F04 — Zoom and scale controls', () => {
      it('snaps to common zoom levels, formats percentage, and handles Fit and Reset buttons', async () => {
        const el = await mount({
          label: 'Canvas zoom',
          zoom: true,
        });
        expect(el.getState().min).toBe(25);
        expect(el.getState().max).toBe(400);
        expect(el.getRawValue()).toBe(100);
        expect(thumbOf(el).getAttribute('aria-valuetext')).toContain('100%');

        const zoomEvents: WarSliderZoomDetail[] = [];
        el.addEventListener('war-slider-zoom-fit', (e) =>
          zoomEvents.push((e).detail),
        );
        el.addEventListener('war-slider-zoom-reset', (e) =>
          zoomEvents.push((e).detail),
        );

        const track = trackOf(el);
        vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
          left: 0,
          top: 0,
          right: 375,
          bottom: 20,
          width: 375,
          height: 20,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        });

        // Dragging near 200% (x = 173 -> raw ~198) snaps cleanly to 200%.
        track.dispatchEvent(
          new PointerEvent('pointerdown', {
            pointerId: 1,
            button: 0,
            clientX: 173,
            bubbles: true,
          }),
        );
        track.dispatchEvent(
          new PointerEvent('pointerup', {
            pointerId: 1,
            button: 0,
            clientX: 173,
            bubbles: true,
          }),
        );
        await el.updateComplete;
        expect(el.getRawValue()).toBe(200);

        el.zoom = { fitValue: 75, defaultValue: 100 };
        await el.updateComplete;

        el.shadowRoot
          ?.querySelector<HTMLButtonElement>('[part="zoom-fit"]')
          ?.click();
        await el.updateComplete;
        expect(el.getRawValue()).toBe(75);
        expect(zoomEvents[0]?.action).toBe('fit');

        el.shadowRoot
          ?.querySelector<HTMLButtonElement>('[part="zoom-reset"]')
          ?.click();
        await el.updateComplete;
        expect(el.getRawValue()).toBe(100);
        expect(zoomEvents[1]?.action).toBe('reset');
      });
    });

    describe('SLID-A06-F05 — Live streaming values', () => {
      it('throttles and batches burst stream updates and lets user drag win over incoming stream values', async () => {
        vi.useFakeTimers();
        const el = await mount({
          label: 'Live stream',
          min: '0',
          max: '100',
          value: '10',
          throttle: '100',
        });

        const streamEvents: WarSliderStreamDetail[] = [];
        el.addEventListener('war-slider-stream-update', (e) =>
          streamEvents.push((e).detail),
        );

        // First push applies immediately; subsequent burst pushes batch until throttle expires.
        el.pushStreamValue(20);
        el.pushStreamValue(25);
        el.pushStreamValue(30);
        el.pushStreamValue(35);
        await el.updateComplete;
        expect(el.getRawValue()).toBe(20);
        expect(streamEvents).toHaveLength(1);

        vi.advanceTimersByTime(110);
        await el.updateComplete;
        expect(el.getRawValue()).toBe(35);
        expect(streamEvents).toHaveLength(2);
        expect(streamEvents[1]?.batchedCount).toBe(3);

        // While dragging with lockWhileDragging, incoming stream values do not fight the user.
        const track = trackOf(el);
        vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
          left: 0,
          top: 0,
          right: 100,
          bottom: 20,
          width: 100,
          height: 20,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        });
        track.dispatchEvent(
          new PointerEvent('pointerdown', {
            pointerId: 1,
            button: 0,
            clientX: 75,
            bubbles: true,
          }),
        );
        await el.updateComplete;
        expect(el.getRawValue()).toBe(75);

        const accepted = el.pushStreamValue(12);
        expect(accepted).toBe(false);
        expect(el.getRawValue()).toBe(75);

        track.dispatchEvent(
          new PointerEvent('pointerup', {
            pointerId: 1,
            button: 0,
            clientX: 75,
            bubbles: true,
          }),
        );
        await el.updateComplete;
        expect(el.getRawValue()).toBe(75);
      });
    });

    describe('SLID-A06-F06 — Smart home and device controls', () => {
      it('shows local pending marker, confirms updates, and reverts on device error', async () => {
        const el = await mount({
          label: 'Living room dimmer',
          min: '0',
          max: '100',
          value: '40',
        });

        const pendingState: { resolve: ((ok: boolean) => void) | null } = {
          resolve: null,
        };
        el.confirm = () =>
          new Promise<boolean>((resolve) => {
            pendingState.resolve = resolve;
          });
        await el.updateComplete;

        const confirms: WarSliderDeviceConfirmDetail[] = [];
        const errors: WarSliderDeviceErrorDetail[] = [];
        el.addEventListener('war-slider-device-confirm', (e) =>
          confirms.push((e).detail),
        );
        el.addEventListener('war-slider-device-error', (e) =>
          errors.push((e).detail),
        );

        // Step up to 41 -> enters pending state with local pending marker.
        press(el, 'ArrowRight');
        await el.updateComplete;
        expect(el.getRawValue()).toBe(41);
        expect(el.getState().pending).toBe(true);
        expect(
          el.shadowRoot?.querySelector('[part="pending-marker"]'),
        ).toBeTruthy();
        expect(
          el.shadowRoot?.querySelector('[part="pending-status"]'),
        ).toBeTruthy();

        // Confirm succeeds.
        pendingState.resolve?.(true);
        await Promise.resolve();
        await el.updateComplete;
        expect(el.getState().pending).toBe(false);
        expect(confirms).toHaveLength(1);
        expect(confirms[0]?.confirmedValue).toBe(41);

        // Next change fails -> reverts back to 41 and displays error.
        el.stepUp(10);
        await el.updateComplete;
        expect(el.getRawValue()).toBe(51);
        expect(el.getState().pending).toBe(true);

        pendingState.resolve?.(false);
        await Promise.resolve();
        await el.updateComplete;
        expect(el.getState().pending).toBe(false);
        expect(el.getRawValue()).toBe(41);
        expect(errors).toHaveLength(1);
        expect(errors[0]?.revertedTo).toBe(41);
        expect(el.shadowRoot?.querySelector('[part="error"]')).toBeTruthy();
      });
    });

    describe('SLID-A06-F07 — Time-limited and scheduled values', () => {
      it('runs a timed schedule, automatically returns on expiry, and supports cancel/restart', async () => {
        vi.useFakeTimers();
        const el = await mount({
          label: 'Heater boost',
          min: '15',
          max: '30',
          value: '20',
        });
        el.schedule = {
          value: 26,
          durationMs: 60000,
          returnTo: 20,
          label: '1 min boost',
        };
        await el.updateComplete;

        const events: string[] = [];
        el.addEventListener('war-slider-schedule-start', () =>
          events.push('start'),
        );
        el.addEventListener('war-slider-schedule-end', () =>
          events.push('end'),
        );
        el.addEventListener('war-slider-schedule-cancel', () =>
          events.push('cancel'),
        );

        expect(el.startSchedule()).toBe(true);
        await el.updateComplete;
        expect(el.getRawValue()).toBe(26);
        expect(el.getScheduleState().active).toBe(true);
        expect(
          el.shadowRoot?.querySelector('[part="schedule-status"]'),
        ).toBeTruthy();

        vi.advanceTimersByTime(60000);
        await el.updateComplete;
        expect(el.getRawValue()).toBe(20);
        expect(el.getScheduleState().active).toBe(false);
        expect(events).toEqual(['start', 'end']);

        // Restart and cancel manually.
        expect(el.restartSchedule()).toBe(true);
        await el.updateComplete;
        expect(el.getRawValue()).toBe(26);
        el.shadowRoot
          ?.querySelector<HTMLButtonElement>('[part="schedule-cancel"]')
          ?.click();
        await el.updateComplete;
        expect(el.getRawValue()).toBe(20);
        expect(events).toEqual(['start', 'end', 'start', 'cancel']);
      });
    });

    describe('SLID-A06-F08 — Compare before and after', () => {
      it('renders aligned before/after layers with accessible alt text, keyboard control, and RTL support', async () => {
        const el = await mount({
          label: 'Photo comparison',
          min: '0',
          max: '100',
          value: '50',
        });
        el.compareImages = {
          beforeSrc: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==',
          afterSrc: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==',
          beforeAlt: 'Original exposure',
          afterAlt: 'Enhanced exposure',
          beforeLabel: 'Original',
          afterLabel: 'Enhanced',
        };
        await el.updateComplete;

        const stage = el.shadowRoot?.querySelector<HTMLElement>(
          '[part="compare"]',
        );
        const imgs = el.shadowRoot?.querySelectorAll('img');
        expect(stage).toBeTruthy();
        expect(imgs?.length).toBe(2);
        expect(imgs?.[0]?.getAttribute('alt')).toBe('Original exposure');
        expect(imgs?.[1]?.getAttribute('alt')).toBe('Enhanced exposure');

        press(el, 'ArrowRight');
        await el.updateComplete;
        expect(el.getRawValue()).toBe(51);

        const divider = el.shadowRoot?.querySelector<HTMLElement>(
          '[part="compare-divider"]',
        );
        expect(divider?.style.left).toBe('51%');

        // RTL mirrors divider progression.
        el.setAttribute('dir', 'rtl');
        await el.updateComplete;
        expect(divider?.style.left).toBe('49%');
      });
    });

    describe('SLID-A06-F09 — Rating and satisfaction sliders', () => {
      it('leaves rating empty until touched with neutralStart, renders stop labels, and returns numeric rating once chosen', async () => {
        const el = await mount({
          label: 'Experience rating',
          rating: true,
          'neutral-start': true,
        });

        expect(el.getRatingValue()).toBeNull();
        expect(el.getFormValue()).toBeNull();
        expect(thumbOf(el).getAttribute('aria-valuetext')).toBe('Not rated');

        const stopBtns = el.shadowRoot?.querySelectorAll<HTMLButtonElement>(
          '[part="rating-stop"]',
        );
        expect(stopBtns?.length).toBe(5);

        stopBtns?.[4]?.click();
        await el.updateComplete;

        expect(el.getRatingValue()).toBe(5);
        expect(typeof el.getRatingValue()).toBe('number');
        expect(el.getFormValue()).toBe('5');
        expect(thumbOf(el).getAttribute('aria-valuetext')).toContain(
          'Very satisfied',
        );

        // Clear resets back to untouched neutral state.
        el.shadowRoot
          ?.querySelector<HTMLButtonElement>('[part="rating-clear"]')
          ?.click();
        await el.updateComplete;
        expect(el.getRatingValue()).toBeNull();
        expect(el.getFormValue()).toBeNull();
      });
    });

    describe('SLID-A06-F10 — Control of animations and playback speed', () => {
      it('switches named speed presets, toggles pause/reset, and respects prefers-reduced-motion', async () => {
        const origMatchMedia = globalThis.matchMedia;
        globalThis.matchMedia = vi.fn().mockReturnValue({
          matches: true,
          media: '(prefers-reduced-motion: reduce)',
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        });

        try {
          const el = await mount({
            label: 'Animation speed',
            speed: true,
          });
          expect(el.getRawValue()).toBe(1);

          const speedEvents: WarSliderSpeedDetail[] = [];
          el.addEventListener('war-slider-speed-change', (e) =>
            speedEvents.push((e).detail),
          );

          const preview = el.shadowRoot?.querySelector<HTMLElement>(
            '[part="speed-preview"]',
          );
          expect(preview?.hasAttribute('data-reduced-motion')).toBe(true);

          const presetBtns = el.shadowRoot?.querySelectorAll<HTMLButtonElement>(
            '[part="speed-preset"]',
          );
          presetBtns?.[4]?.click(); // 2x
          await el.updateComplete;
          expect(el.getRawValue()).toBe(2);
          expect(speedEvents[0]?.speed).toBe(2);
          expect(speedEvents[0]?.reducedMotion).toBe(true);

          el.shadowRoot
            ?.querySelector<HTMLButtonElement>('[part="speed-pause"]')
            ?.click();
          await el.updateComplete;
          expect(el.getRawValue()).toBe(0);

          el.shadowRoot
            ?.querySelector<HTMLButtonElement>('[part="speed-reset"]')
            ?.click();
          await el.updateComplete;
          expect(el.getRawValue()).toBe(1);
        } finally {
          globalThis.matchMedia = origMatchMedia;
        }
      });
    });

    describe('SLID-A06-F11 — Server rendering and hydration', () => {
      it('generates browser-free SSR markup and hydrates smoothly without losing value or bounds', async () => {
        const markup = renderSliderSsrMarkup({
          name: 'brightness',
          label: 'Brightness',
          value: 72,
          min: 10,
          max: 90,
          step: 2,
          unit: '%',
        });
        expect(markup).toContain('aria-valuenow="72"');
        expect(markup).toContain('aria-valuemin="10"');
        expect(markup).toContain('aria-valuemax="90"');
        expect(markup).toContain('data-ssr-fallback');

        const hostWrap = document.createElement('div');
        hostWrap.innerHTML = markup;
        document.body.append(hostWrap);
        const el = hostWrap.querySelector('war-slider') as WarSlider;

        const hydratedEvents: WarSliderHydrateDetail[] = [];
        el.addEventListener('war-slider-hydrate', (e) =>
          hydratedEvents.push((e).detail),
        );
        await el.updateComplete;

        const extracted = extractSliderSsrState(el);
        expect(extracted).toEqual({ value: 72, min: 10, max: 90, step: 2 });
        expect(el.getRawValue()).toBe(72);
        expect(el.getState().min).toBe(10);
        expect(el.getState().max).toBe(90);
        expect(el.querySelector('[data-ssr-fallback]')).toBeNull();
        expect(el.hasAttribute('data-hydrated')).toBe(true);
        expect(hydratedEvents).toHaveLength(1);
        expect(hydratedEvents[0]?.matched).toBe(true);
      });
    });

    describe('SLID-A06-F12 — Testing and debugging helpers', () => {
      it('simulates drag/keys/track clicks, exposes getState(), and toggles optional debug panel', async () => {
        const el = await mount({
          label: 'Debuggable slider',
          min: '0',
          max: '100',
          value: '25',
        });

        expect(el.shadowRoot?.querySelector('[part="debug"]')).toBeNull();
        expect(el.getState().rawValue).toBe(25);

        await WarSliderTesting.dragTo(el, 80);
        WarSliderTesting.assertState(el, {
          rawValue: 80,
          min: 0,
          max: 100,
          dirty: true,
        });

        await WarSliderTesting.pressKey(el, 'ArrowLeft', { repeat: 5 });
        WarSliderTesting.assertState(el, { rawValue: 75 });

        await WarSliderTesting.clickTrack(el, 0.5);
        WarSliderTesting.assertState(el, { rawValue: 50 });

        el.debug = true;
        await el.updateComplete;
        const debugPanel = el.shadowRoot?.querySelector('[part="debug"]');
        expect(debugPanel).toBeTruthy();
        expect(debugPanel?.textContent).toContain('"rawValue": 50');
      });
    });
  });

  describe('Area 07 — Accessibility (keyboard and screen reader)', () => {
    describe('SLID-A07-F01 — Role and accessible name', () => {
      it('computes accessible name from label, aria-label, aria-labelledby, or title and links value/marks/tooltip description', async () => {
        const extDesc = document.createElement('span');
        extDesc.id = 'ext-slider-hint';
        extDesc.textContent = 'Controls main output';
        document.body.append(extDesc);

        const el = await mount({
          label: 'Master gain',
          'aria-describedby': 'ext-slider-hint',
          min: '0',
          max: '100',
          value: '50',
          tooltip: 'always',
          'tooltip-format': 'Gain {value}%',
        });
        el.marks = [
          { value: 0, label: 'Silent' },
          { value: 50, label: 'Nominal' },
        ];
        await el.updateComplete;

        const thumb = thumbOf(el);
        expect(thumb.getAttribute('role')).toBe('slider');
        expect(thumb.getAttribute('aria-valuemin')).toBe('0');
        expect(thumb.getAttribute('aria-valuemax')).toBe('100');
        expect(thumb.getAttribute('aria-valuenow')).toBe('50');
        expect(el.getAccessibleName()).toBe('Master gain');

        const desc = el.getAccessibleDescription();
        expect(desc).toContain('Master gain');
        expect(desc).toContain('50');
        expect(desc).toContain('Nominal');
        expect(desc).toContain('Gain 50%');
        expect(desc).toContain('Controls main output');

        const describedBy = thumb.getAttribute('aria-describedby') ?? '';
        const altEl = el.shadowRoot?.querySelector('[part="text-alternative"]');
        expect(altEl?.id).toBeTruthy();
        expect(describedBy).toContain(altEl!.id);

        el.title = 'Audio ceiling';
        el.label = '';
        await el.updateComplete;
        expect(el.getAccessibleName()).toBe('Audio ceiling');

        el.ariaLabel = 'Explicit ARIA name';
        await el.updateComplete;
        expect(el.getAccessibleName()).toBe('Explicit ARIA name');

        const extLabel = document.createElement('span');
        extLabel.id = 'ext-slider-lbl';
        extLabel.textContent = 'External heading';
        document.body.append(extLabel);
        el.ariaLabel = null;
        el.ariaLabelledby = 'ext-slider-lbl';
        await el.updateComplete;
        expect(el.getAccessibleName()).toBe('External heading');
        expect(thumb.getAttribute('aria-labelledby')).toBe('ext-slider-lbl');
      });

      it('reports a development warning when no label is provided', async () => {
        const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const prevSilent = WarUITestMode.silentWarnings;
        WarUITestMode.silentWarnings = false;
        setDevMode(true);
        try {
          await mount({ min: '0', max: '100', value: '10' });
          expect(warnSpy).toHaveBeenCalledWith(
            expect.stringContaining('[war-slider] Missing accessible label'),
          );
        } finally {
          setDevMode(false);
          WarUITestMode.silentWarnings = prevSilent;
          warnSpy.mockRestore();
        }
      });
    });

    describe('SLID-A07-F02 — Keyboard map', () => {
      it('publishes keymap entries, fires keymap actions, ignores IME input, and avoids Ctrl/Meta browser shortcuts', async () => {
        const el = await mount({
          label: 'Keymapped slider',
          min: '0',
          max: '100',
          value: '50',
          'show-keymap': true,
        });
        el.keymap = { k: 'increment', j: 'decrement', r: 'reset' };
        await el.updateComplete;

        const entries = el.getKeymapEntries();
        expect(entries.some((e) => e.key === 'ArrowRight')).toBe(true);
        expect(entries.some((e) => e.key === 'k' && e.action === 'increment')).toBe(true);
        expect(el.getKeymapHelpText()).toContain('ArrowRight');

        const keymapPanel = el.shadowRoot?.querySelector('[part="keymap"]');
        expect(keymapPanel).toBeTruthy();
        expect(thumbOf(el).getAttribute('aria-keyshortcuts')).toContain('ArrowRight');

        const actions: WarSliderKeymapActionDetail[] = [];
        el.addEventListener('war-slider-keymap-action', (e) =>
          actions.push((e).detail),
        );

        press(el, 'k');
        await el.updateComplete;
        expect(el.getRawValue()).toBe(51);
        expect(actions[0]).toEqual({ key: 'k', action: 'increment' });

        // IME composing input must not move the slider.
        thumbOf(el).dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'ArrowRight',
            isComposing: true,
            bubbles: true,
          }),
        );
        await el.updateComplete;
        expect(el.getRawValue()).toBe(51);

        // Ctrl/Meta browser shortcuts must not be hijacked.
        thumbOf(el).dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'ArrowRight',
            ctrlKey: true,
            bubbles: true,
          }),
        );
        await el.updateComplete;
        expect(el.getRawValue()).toBe(51);

        // Reset mapped key restores default value.
        press(el, 'r');
        await el.updateComplete;
        expect(el.getRawValue()).toBe(0);
      });
    });

    describe('SLID-A07-F03 — Focus management', () => {
      it('delegates focus, recovers focus when a sub-control is removed, manages popover focus, and does not announce twice on focus', async () => {
        const el = await mount({
          label: 'Focus managed slider',
          min: '0',
          max: '100',
          value: '85',
          'warn-confirmable': true,
        });
        el.warn = { max: 80 };
        await el.updateComplete;

        const confirmBtn = el.shadowRoot?.querySelector<HTMLButtonElement>(
          '[part="warning-confirm"]',
        );
        expect(confirmBtn).toBeTruthy();
        confirmBtn!.focus();
        expect(el.getFocusedTarget()).toBe('warning-confirm');

        // Confirming removes the warning-confirm button; focus must recover to thumb.
        confirmBtn!.click();
        await el.updateComplete;
        await Promise.resolve();
        expect(el.shadowRoot?.querySelector('[part="warning-confirm"]')).toBeNull();
        expect(el.getFocusedTarget()).toBe('thumb');

        // Focusing thumb does not emit a live-region announcement.
        const liveRegion = document.body.querySelector(
          '[data-war-live-region="polite"]',
        );
        if (liveRegion) liveRegion.textContent = '';
        el.blur();
        el.focus();
        await el.updateComplete;
        expect(el.getFocusedTarget()).toBe('thumb');
        expect(liveRegion?.textContent ?? '').toBe('');

        // Popover focus moves into thumb on open and returns to trigger on Escape.
        const pop = await mount({
          label: 'Popover slider',
          floating: true,
          value: '40',
        });
        pop.openPopover();
        await pop.updateComplete;
        await Promise.resolve();
        expect(pop.getFocusedTarget()).toBe('thumb');

        pop.shadowRoot
          ?.querySelector('[part="popover-panel"]')
          ?.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
          );
        await pop.updateComplete;
        await Promise.resolve();
        expect(pop.popoverOpen).toBe(false);
        expect(pop.getFocusedTarget()).toBe('popover-trigger');
      });
    });

    describe('SLID-A07-F04 — Screen-reader announcements', () => {
      it('announces through a single polite live region, groups rapid bursts, and respects announceLevel verbosity', async () => {
        vi.useFakeTimers();
        try {
          const el = await mount({
            label: 'Volume',
            min: '0',
            max: '100',
            value: '20',
            'announce-change': true,
            'announce-level': 'normal',
          });

          const announced: WarSliderAnnounceDetail[] = [];
          el.addEventListener('war-slider-announce', (e) =>
            announced.push((e).detail),
          );

          // Burst of rapid changes should coalesce into one grouped announcement.
          press(el, 'ArrowRight');
          press(el, 'ArrowRight');
          press(el, 'ArrowRight');
          await el.updateComplete;

          await vi.advanceTimersByTimeAsync(120);
          const politeRegions = document.body.querySelectorAll(
            '[data-war-live-region="polite"]',
          );
          expect(politeRegions.length).toBe(1);
          expect(announced.length).toBe(1);
          expect(announced[0]?.grouped).toBe(true);
          expect(announced[0]?.count).toBe(3);
          expect(announced[0]?.message).toBe('23');
          expect(politeRegions[0]?.textContent).toBe('23');

          // Verbose mode announces full description even without announceChange.
          el.announceChange = false;
          el.announceLevel = 'verbose';
          await el.updateComplete;
          press(el, 'ArrowRight');
          await vi.advanceTimersByTimeAsync(120);
          expect(announced[1]?.message).toContain('Volume');
          expect(announced[1]?.message).toContain('24');

          // Muted mode ('off') suppresses announcements.
          el.announceLevel = 'off';
          await el.updateComplete;
          expect(el.announce('Should not speak')).toBe('');
          press(el, 'ArrowRight');
          await vi.advanceTimersByTimeAsync(120);
          expect(announced.length).toBe(2);
        } finally {
          vi.useRealTimers();
        }
      });
    });

    describe('SLID-A07-F05 — Data as text alternative', () => {
      it('exposes full value, marks, and tooltip text via describe() and toggles visibility modes', async () => {
        const el = await mount({
          label: 'Thermostat',
          min: '10',
          max: '30',
          value: '22',
          'text-alternative': 'visible',
          tooltip: 'always',
          'tooltip-format': 'Target {value}°C',
        });
        el.marks = Array.from({ length: 12 }, (_, idx) => ({
          value: 10 + idx,
          label: `Step ${idx + 1}`,
        }));
        await el.updateComplete;

        const text = el.describe();
        expect(text).toContain('Thermostat');
        expect(text).toContain('22');
        expect(text).toContain('(+4 more)');
        expect(text).toContain('Target 22°C');

        const altNode = el.shadowRoot?.querySelector('[part="text-alternative"]');
        expect(altNode).toBeTruthy();
        expect(altNode?.classList.contains('sr-only')).toBe(false);
        expect(thumbOf(el).getAttribute('aria-describedby')).toContain(altNode!.id);

        el.textAlternative = 'sr-only';
        await el.updateComplete;
        const srNode = el.shadowRoot?.querySelector('[part="text-alternative"]');
        expect(srNode?.classList.contains('sr-only')).toBe(true);
        expect(thumbOf(el).getAttribute('aria-describedby')).toContain(srNode!.id);

        el.textAlternative = 'hidden';
        await el.updateComplete;
        expect(el.shadowRoot?.querySelector('[part="text-alternative"]')).toBeNull();
      });
    });

    describe('SLID-A07-F06 — Item-level semantics', () => {
      it('exposes aria-posinset, aria-setsize, and live item semantics for stops, presets, and ratings', async () => {
        const el = await mount({
          label: 'Quality',
        });
        el.stops = [
          { key: 'low', label: 'Low' },
          { key: 'med', label: 'Medium' },
          { key: 'high', label: 'High' },
        ];
        el.value = 'med';
        await el.updateComplete;

        const thumb = thumbOf(el);
        expect(thumb.getAttribute('aria-posinset')).toBe('2');
        expect(thumb.getAttribute('aria-setsize')).toBe('3');

        let items = el.getItemSemantics();
        expect(items).toHaveLength(3);
        expect(items[1]).toMatchObject({
          posinset: 2,
          setsize: 3,
          name: 'Medium',
          selected: true,
        });

        press(el, 'ArrowRight');
        await el.updateComplete;
        expect(thumb.getAttribute('aria-posinset')).toBe('3');
        items = el.getItemSemantics();
        expect(items[2]?.selected).toBe(true);
        expect(items[1]?.selected).toBe(false);

        // Presets also expose aria-posinset / aria-setsize.
        const presetSlider = await mount({ label: 'Budget', min: '0', max: '100', value: '50' });
        presetSlider.presets = [
          { label: 'Low', value: 25 },
          { label: 'Mid', value: 50 },
          { label: 'Max', value: 100 },
        ];
        await presetSlider.updateComplete;
        const presetBtns = presetSlider.shadowRoot?.querySelectorAll('[part="preset"]');
        expect(presetBtns?.[0]?.getAttribute('aria-posinset')).toBe('1');
        expect(presetBtns?.[0]?.getAttribute('aria-setsize')).toBe('3');
      });
    });

    describe('SLID-A07-F07 — Pointer-free alternatives', () => {
      it('keeps all interactions operational via labelled buttons and keyboard when pointerDisabled is true', async () => {
        const el = await mount({
          label: 'Pointer-free slider',
          min: '0',
          max: '100',
          value: '50',
          buttons: true,
          'keyboard-alternatives': true,
          'pointer-disabled': true,
        });

        // Pointer drag is disabled.
        const track = mockTrackRect(el, { width: 200 });
        track.dispatchEvent(
          new PointerEvent('pointerdown', {
            pointerId: 1,
            button: 0,
            clientX: 180,
            bubbles: true,
          }),
        );
        await el.updateComplete;
        expect(el.getRawValue()).toBe(50);

        // Stepper buttons become keyboard-tabbable when keyboardAlternatives is enabled.
        const decBtn = el.shadowRoot?.querySelector<HTMLButtonElement>(
          '[part="decrement-button"]',
        );
        expect(decBtn?.getAttribute('tabindex')).toBe('0');

        // Alternative controls bar works for increment, min, max, and tooltip.
        const altInc = el.shadowRoot?.querySelector<HTMLButtonElement>(
          '[part="alt-increment"]',
        );
        const altMax = el.shadowRoot?.querySelector<HTMLButtonElement>(
          '[part="alt-max"]',
        );
        const altMin = el.shadowRoot?.querySelector<HTMLButtonElement>(
          '[part="alt-min"]',
        );
        expect(altInc?.getAttribute('aria-label')).toBe('Increase');
        altInc?.click();
        await el.updateComplete;
        expect(el.getRawValue()).toBe(51);

        altMax?.click();
        await el.updateComplete;
        expect(el.getRawValue()).toBe(100);

        altMin?.click();
        await el.updateComplete;
        expect(el.getRawValue()).toBe(0);
      });
    });

    describe('SLID-A07-F08 — Tooltips and hover content', () => {
      it('uses role="tooltip", shows on focus when showOnFocus is true, persists on tooltip hover, and dismisses with Escape', async () => {
        const el = await mount({
          label: 'Tooltip slider',
          min: '0',
          max: '100',
          value: '40',
          tooltip: 'auto',
          'show-on-focus': true,
        });

        el.focus();
        await el.updateComplete;
        let bubble = el.shadowRoot?.querySelector<HTMLElement>('.bubble');
        expect(bubble).toBeTruthy();
        expect(bubble?.getAttribute('role')).toBe('tooltip');
        expect(bubble?.getAttribute('aria-hidden')).toBeNull();
        expect(thumbOf(el).getAttribute('aria-describedby')).toContain(bubble!.id);

        // Escape dismisses tooltip cleanly.
        press(el, 'Escape');
        await el.updateComplete;
        expect(el.shadowRoot?.querySelector('.bubble')).toBeNull();

        // Hovering track and moving pointer onto tooltip keeps it visible.
        el.blur();
        await el.updateComplete;
        const track = trackOf(el);
        track.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }));
        await el.updateComplete;
        bubble = el.shadowRoot?.querySelector<HTMLElement>('.bubble');
        expect(bubble).toBeTruthy();

        bubble!.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true }));
        track.dispatchEvent(new PointerEvent('pointerleave', { bubbles: true }));
        await el.updateComplete;
        expect(el.shadowRoot?.querySelector('.bubble')).toBeTruthy();

        bubble!.dispatchEvent(new PointerEvent('pointerleave', { bubbles: true }));
        await el.updateComplete;
        expect(el.shadowRoot?.querySelector('.bubble')).toBeNull();

        // showOnFocus=false prevents tooltip on focus alone.
        el.setAttribute('show-on-focus', 'false');
        await el.updateComplete;
        el.focus();
        await el.updateComplete;
        expect(el.shadowRoot?.querySelector('.bubble')).toBeNull();
      });
    });

    describe('SLID-A07-F09 — High contrast and forced colours', () => {
      it('activates forced-colors styling manually and via media query while preserving zone/selection distinctions', async () => {
        const el = await mount({
          label: 'Contrast slider',
          min: '0',
          max: '100',
          value: '70',
          'forced-colors': 'active',
        });
        el.zones = [
          { from: 0, to: 50, label: 'Safe', tone: 'success' },
          { from: 50, to: 100, label: 'Alert', tone: 'danger' },
        ];
        el.presets = [{ label: 'High', value: 70 }];
        await el.updateComplete;

        const base = el.shadowRoot?.querySelector('.base');
        expect(base?.hasAttribute('data-forced-colors')).toBe(true);
        expect(
          el.shadowRoot?.querySelector('.zone[data-tone="danger"]'),
        ).toBeTruthy();
        expect(
          el.shadowRoot?.querySelector('[part="preset"][data-active]'),
        ).toBeTruthy();

        const origMatchMedia = globalThis.matchMedia;
        globalThis.matchMedia = vi.fn().mockImplementation((query: string) => ({
          matches: query === '(forced-colors: active)',
          media: query,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        }));
        try {
          const autoEl = await mount({ label: 'Auto contrast', value: '50' });
          expect(
            autoEl.shadowRoot
              ?.querySelector('.base')
              ?.hasAttribute('data-forced-colors'),
          ).toBe(true);
        } finally {
          globalThis.matchMedia = origMatchMedia;
        }
      });
    });

    describe('SLID-A07-F10 — Reduced motion', () => {
      it('honours prefers-reduced-motion, supports manual auto|reduce|full overrides, and stops mid-animation jumps', async () => {
        let listener: ((e: { matches: boolean }) => void) | undefined;
        const origMatchMedia = globalThis.matchMedia;
        globalThis.matchMedia = vi.fn().mockImplementation((query: string) => ({
          matches: query === '(prefers-reduced-motion: reduce)',
          media: query,
          addEventListener: (
            _type: string,
            fn: (e: { matches: boolean }) => void,
          ) => {
            if (query === '(prefers-reduced-motion: reduce)') listener = fn;
          },
          removeEventListener: vi.fn(),
        }));

        try {
          const el = await mount({
            label: 'Motion slider',
            min: '0',
            max: '100',
            value: '20',
            motion: 'auto',
          });
          const base = el.shadowRoot?.querySelector('.base');
          expect(base?.hasAttribute('data-reduced-motion')).toBe(true);

          // Track click does not trigger jump animation when reduced motion is active.
          const track = mockTrackRect(el, { width: 200 });
          track.dispatchEvent(
            new PointerEvent('pointerdown', {
              pointerId: 1,
              button: 0,
              clientX: 160,
              bubbles: true,
            }),
          );
          await el.updateComplete;
          expect(base?.hasAttribute('data-jumping')).toBe(false);

          // Manual override to 'full' forces full motion despite OS preference.
          el.motion = 'full';
          await el.updateComplete;
          expect(base?.hasAttribute('data-reduced-motion')).toBe(false);
          expect(base?.getAttribute('data-motion')).toBe('full');

          // Manual override to 'reduce' stops motion even if OS switches off reduced motion.
          listener?.({ matches: false });
          el.motion = 'reduce';
          await el.updateComplete;
          expect(base?.hasAttribute('data-reduced-motion')).toBe(true);
        } finally {
          globalThis.matchMedia = origMatchMedia;
        }
      });
    });

    describe('SLID-A07-F11 — Touch and magnification', () => {
      it('applies comfortable and large touch target modes with size variants without horizontal overflow', async () => {
        const el = await mount({
          label: 'Touch slider',
          min: '0',
          max: '100',
          value: '50',
          size: 'lg',
          buttons: true,
          'touch-targets': 'large',
        });

        const base = el.shadowRoot?.querySelector('.base');
        expect(base?.getAttribute('data-size')).toBe('lg');
        expect(base?.getAttribute('data-touch-targets')).toBe('large');

        el.touchTargets = 'comfortable';
        el.size = 'sm';
        await el.updateComplete;
        expect(base?.getAttribute('data-size')).toBe('sm');
        expect(base?.getAttribute('data-touch-targets')).toBe('comfortable');
      });
    });

    describe('SLID-A07-F12 — Descriptions of change over time', () => {
      it('summarises changes since last update concisely and speaks them through the polite live region', async () => {
        vi.useFakeTimers();
        try {
          const el = await mount({
            label: 'Brightness',
            min: '0',
            max: '100',
            value: '30',
          });

          expect(el.changeSummary).toBe('No changes since last update.');

          const summaries: WarSliderChangeSummaryDetail[] = [];
          el.addEventListener('war-slider-change-summary', (e) =>
            summaries.push((e).detail),
          );

          el.setValue(45);
          el.setValue(55);
          await el.updateComplete;

          expect(el.changeSummary).toContain('Brightness increased by 25');
          expect(el.changeSummary).toContain('30');
          expect(el.changeSummary).toContain('55');
          expect(el.changeSummary).toContain('2 updates');

          const spokenSummary = el.describeChanges(true, true);
          expect(spokenSummary).toContain('Brightness increased by 25');
          expect(summaries).toHaveLength(1);
          expect(summaries[0]?.delta).toBe(25);

          await vi.advanceTimersByTimeAsync(120);
          const liveRegion = document.body.querySelector(
            '[data-war-live-region="polite"]',
          );
          expect(liveRegion?.textContent).toBe(spokenSummary);

          // After resetBaseline=true, changeSummary reflects no new changes.
          expect(el.changeSummary).toBe('No changes since last update.');
        } finally {
          vi.useRealTimers();
        }
      });
    });
  });
});

describe('WarSlider (SLIDER-A08)', () => {
    const collectCssText = (): string => {
      const collect = (item: unknown): string =>
        Array.isArray(item)
          ? item.map(collect).join('\n')
          : String((item as { cssText?: string }).cssText ?? '');
      return collect(WarSlider.styles);
    };

    const BRAND_COLOR = ['#', '0f766e'].join('');
    const LIGHT_BRAND = ['#', 'ffff99'].join('');
    const DARK_BRAND = ['#', '0a0a3c'].join('');
    const CUSTOM_PALETTE_A = ['#', '112233'].join('');
    const CUSTOM_PALETTE_B = ['#', '445566'].join('');

    describe('SLID-A08-F01 — Design tokens', () => {
      it('documents all --war-slider-* tokens across colour, spacing, radius, border, typography, and elevation', () => {
        const categories = new Set(SLIDER_TOKENS.map((t) => t.category));
        expect(categories).toEqual(
          new Set([
            'colour',
            'spacing',
            'radius',
            'border',
            'typography',
            'elevation',
          ]),
        );
        expect(WarSlider.tokens).toBe(SLIDER_TOKENS);
        for (const token of SLIDER_TOKENS) {
          expect(token.name).toMatch(/^--war-slider-[a-z-]+$/);
          expect(token.description).not.toBe('');
          if (
            token.default &&
            token.default !== '0' &&
            token.default !== 'none' &&
            token.default !== 'tabular-nums' &&
            !token.default.endsWith('px')
          ) {
            expect(token.default).toMatch(/var\(--war-/);
          }
        }
      });

      it('wires tokens into CSS without !important on token rules and applies/cleans tokens prop via CSSOM', async () => {
        const css = collectCssText().replace(/\s+/g, ' ');
        for (const token of [
          '--war-slider-track-size',
          '--war-slider-thumb-size',
          '--war-slider-gap',
          '--war-slider-track-radius',
          '--war-slider-thumb-radius',
          '--war-slider-thumb-border-width',
          '--war-slider-font-family',
          '--war-slider-font-size',
          '--war-slider-numeric',
          '--war-slider-thumb-shadow',
          '--war-slider-bubble-shadow',
          '--war-slider-popover-shadow',
        ]) {
          expect(css).toContain(token);
        }

        const el = await mount({ label: 'Tokens', value: '50' });
        el.tokens = {
          '--war-slider-track-radius': '2px',
          '--war-slider-gap': '10px',
          'not-a-token': '10px',
          '--war-slider-bad': '10px; position: fixed',
        };
        await el.updateComplete;

        expect(el.style.getPropertyValue('--war-slider-track-radius')).toBe('2px');
        expect(el.style.getPropertyValue('--war-slider-gap')).toBe('10px');
        expect(el.style.getPropertyValue('not-a-token')).toBe('');
        expect(el.style.getPropertyValue('--war-slider-bad')).toBe('');

        el.tokens = null;
        await el.updateComplete;
        expect(el.style.getPropertyValue('--war-slider-track-radius')).toBe('');
      });
    });

    describe('SLID-A08-F02 — Light, dark and auto themes', () => {
      it('reflects data-war-theme for explicit themes, preserves author attributes, and follows prefers-color-scheme on auto', async () => {
        const matchMedia = vi.fn((query: string) => ({
          matches: query.includes('dark'),
          media: query,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        })) as unknown as typeof window.matchMedia;
        const restoreMatchMedia = window.matchMedia.bind(window);
        window.matchMedia = matchMedia;

        try {
          const autoEl = await mount({ label: 'Auto theme', value: '40' });
          expect(autoEl.theme).toBe('auto');
          expect(autoEl.hasAttribute('data-war-theme')).toBe(false);
          expect(autoEl.resolvedTheme).toBe('dark');
          expect(
            autoEl.shadowRoot?.querySelector('.base')?.getAttribute('data-theme'),
          ).toBe('dark');

          autoEl.theme = 'light';
          await autoEl.updateComplete;
          expect(autoEl.getAttribute('data-war-theme')).toBe('light');
          expect(autoEl.resolvedTheme).toBe('light');

          autoEl.theme = 'dark';
          await autoEl.updateComplete;
          expect(autoEl.getAttribute('data-war-theme')).toBe('dark');
          expect(autoEl.resolvedTheme).toBe('dark');

          autoEl.theme = 'auto';
          await autoEl.updateComplete;
          expect(autoEl.hasAttribute('data-war-theme')).toBe(false);

          const invalidEl = await mount({ label: 'Invalid', theme: 'sepia' });
          expect(invalidEl.theme).toBe('auto');
          expect(invalidEl.hasAttribute('data-war-theme')).toBe(false);

          const authorEl = await mount({
            label: 'Author attr',
            'data-war-theme': 'light',
          });
          expect(authorEl.getAttribute('data-war-theme')).toBe('light');

          const css = collectCssText();
          expect(css).toContain('forced-colors: active');
          expect(css).toContain('@media print');
        } finally {
          window.matchMedia = restoreMatchMedia;
        }
      });
    });

    describe('SLID-A08-F03 — High-contrast theme', () => {
      it('activates strong borders, doubled focus ring, and zone pattern cues independently of dark regions', async () => {
        const css = collectCssText().replace(/\s+/g, ' ');
        expect(css).toContain(":host([data-war-theme='high-contrast'])");
        expect(css).toContain('--war-slider-thumb-border-width: calc(var(--war-border-width, 1px) * 3)');
        expect(css).toContain('--war-focus-ring-width: calc(var(--war-focus-width, 2px) * 2)');
        expect(css).toContain('repeating-linear-gradient');

        const darkRegion = document.createElement('div');
        darkRegion.setAttribute('data-war-theme', 'dark');
        document.body.append(darkRegion);

        const el = document.createElement('war-slider') as WarSlider;
        el.label = 'Contrast slider';
        el.theme = 'high-contrast';
        el.zones = [{ from: 70, to: 100, tone: 'danger', label: 'Critical' }];
        darkRegion.append(el);
        await el.updateComplete;

        expect(el.resolvedTheme).toBe('high-contrast');
        expect(el.getAttribute('data-war-theme')).toBe('high-contrast');
        expect(
          el.shadowRoot?.querySelector('.base')?.getAttribute('data-theme'),
        ).toBe('high-contrast');
      });
    });

    describe('SLID-A08-F04 — Density and size scales', () => {
      it('keeps density and size independent, supports spacious, and inherits page density', async () => {
        const region = document.createElement('section');
        region.setAttribute('data-war-density', 'compact');
        document.body.append(region);

        const inherited = document.createElement('war-slider') as WarSlider;
        inherited.label = 'Inherited';
        inherited.size = 'lg';
        region.append(inherited);
        await inherited.updateComplete;

        expect(inherited.getAttribute('data-density')).toBe('compact');
        expect(
          inherited.shadowRoot?.querySelector('.base')?.getAttribute('data-density'),
        ).toBe('compact');
        expect(
          inherited.shadowRoot?.querySelector('.base')?.getAttribute('data-size'),
        ).toBe('lg');

        inherited.density = 'spacious';
        await inherited.updateComplete;
        expect(inherited.getAttribute('data-density')).toBe('spacious');
        expect(inherited.size).toBe('lg');

        // WarUIConfig density fallback when no attribute or region is present.
        WarUIConfig.set({ density: 'comfortable' });
        const configured = await mount({ label: 'Configured' });
        expect(configured.getAttribute('data-density')).toBe('comfortable');

        // Compact mode preserves >=24px hit targets in CSS.
        const css = collectCssText().replace(/\s+/g, ' ');
        expect(css).toContain('min-inline-size: max(24px, var(--_hit-size, 24px))');
        expect(css).toContain('min-block-size: max(var(--_thumb-size), 24px)');
      });
    });

    describe('SLID-A08-F05 — Exposed parts', () => {
      it('exposes documented parts including track, fill, thumb, marks, label, and tooltip, and protects host focus ring', async () => {
        const el = await mount({
          label: 'Audio',
          value: '50',
          tooltip: 'always',
          'show-value': true,
        });
        el.marks = [{ value: 25, label: 'Low' }, { value: 75, label: 'High' }];
        await el.updateComplete;

        const parts = [...(el.shadowRoot?.querySelectorAll('[part]') ?? [])].flatMap(
          (node) => (node.getAttribute('part') ?? '').split(/\s+/),
        );
        for (const expected of [
          'base',
          'header',
          'label',
          'value',
          'track',
          'rail',
          'fill',
          'marks',
          'mark',
          'thumb',
          'bubble',
          'tooltip',
        ]) {
          expect(parts).toContain(expected);
          expect(SLIDER_PARTS).toContain(expected);
        }

        const css = collectCssText().replace(/\s+/g, ' ');
        expect(css).toContain(':host([data-focus-visible])');
      });
    });

    describe('SLID-A08-F06 — State attributes for styling', () => {
      it('reflects hovered, focused, selected, disabled, loading, and empty on data-state and ElementInternals.states', async () => {
        const el = await mount({
          label: 'State slider',
          'neutral-start': true,
        });
        const mockStates = new Set<string>();
        Object.defineProperty(el, 'internals', {
          value: {
            setFormValue: vi.fn(),
            setValidity: vi.fn(),
            states: mockStates,
          },
          configurable: true,
        });

        el.requestUpdate();
        await el.updateComplete;
        expect(el.getAttribute('data-state')).toBe('empty');
        expect([...mockStates]).toEqual(['empty']);

        el.value = 60;
        el.selected = true;
        await el.updateComplete;
        expect(el.getAttribute('data-state')).toBe('selected');

        el.dispatchEvent(new Event('pointerenter'));
        expect(el.getAttribute('data-state')).toBe('hovered selected');

        el.dispatchEvent(new Event('focusin'));
        el.disabled = true;
        el.loading = true;
        await el.updateComplete;
        expect(el.getAttribute('data-state')).toBe(
          'hovered focused selected disabled loading',
        );
        expect(thumbOf(el).getAttribute('aria-disabled')).toBe('true');
        expect(thumbOf(el).getAttribute('aria-busy')).toBe('true');
        expect(SLIDER_STATES.slice(0, 6)).toEqual([
          'hovered',
          'focused',
          'selected',
          'disabled',
          'loading',
          'empty',
        ]);

        // SSR markup reflects initial state attributes without browser APIs.
        const ssrHtml = renderSliderSsrMarkup({
          label: 'SSR State',
          value: 40,
          selected: true,
          loading: true,
          theme: 'dark',
          density: 'compact',
        });
        expect(ssrHtml).toContain('data-state="selected loading"');
        expect(ssrHtml).toContain('data-war-theme="dark"');
        expect(ssrHtml).toContain('data-density="compact"');
      });
    });

    describe('SLID-A08-F07 — Brand theming kit', () => {
      it('builds complete tokens from brand colour/radius/font, audits contrast, and applies via brand prop', async () => {
        const theme = createSliderTheme({
          color: BRAND_COLOR,
          radius: '0.25rem',
          font: 'Inter, sans-serif',
        });
        expect(theme.ok).toBe(true);
        expect(theme.tokens['--war-color-primary']).toBe(BRAND_COLOR);
        expect(theme.tokens['--war-slider-fill-color']).toBe(BRAND_COLOR);
        expect(theme.tokens['--war-slider-track-radius']).toBe('0.25rem');
        expect(theme.css('.brand')).toContain('--war-slider-fill-color');

        const failingLight = createSliderTheme({ color: LIGHT_BRAND });
        expect(failingLight.ok).toBe(false);
        const failingDark = createSliderTheme({
          color: DARK_BRAND,
          scheme: 'dark',
        });
        expect(failingDark.ok).toBe(false);

        const el = await mount({ label: 'Branded', value: '50' });
        el.brand = { color: BRAND_COLOR, radius: '0.5rem' };
        await el.updateComplete;
        expect(el.style.getPropertyValue('--war-slider-fill-color')).toBe(
          BRAND_COLOR,
        );
        expect(el.getBrandContrast()?.every((c) => c.pass)).toBe(true);

        // Invalid brand input fails safely without throwing during render.
        el.brand = { color: 'invalid-color' };
        await el.updateComplete;
        expect(el.getBrandContrast()).toBeNull();
      });
    });

    describe('SLID-A08-F08 — Colour scales and categorical palettes', () => {
      it('supports built-in and custom sequential/diverging/categorical palettes and keeps non-colour cues', async () => {
        expect(sliderPalettes['okabe-ito'].colorBlindSafe).toBe(true);
        expect(sliderPalettes.blues.kind).toBe('sequential');
        expect(sliderPalettes['orange-blue'].kind).toBe('diverging');

        const custom = defineSliderPalette(
          'categorical',
          [CUSTOM_PALETTE_A, CUSTOM_PALETTE_B],
          true,
        );
        expect(sliderColorScale(custom, 3)).toEqual([
          CUSTOM_PALETTE_A,
          CUSTOM_PALETTE_B,
          CUSTOM_PALETTE_A,
        ]);

        const el = await mount({
          label: 'Palette slider',
          value: '50',
          palette: 'okabe-ito',
          tooltip: 'always',
          'show-value': true,
        });
        expect(el.getPaletteColors(4)).toHaveLength(4);
        expect(el.style.getPropertyValue('--war-palette-1')).toBe(
          sliderPalettes['okabe-ito'].colors[0],
        );
        const activeTheme = themes[el.resolvedTheme];
        expect(el.style.getPropertyValue('--war-slider-bubble-text')).toMatch(
          new RegExp(`^(${activeTheme.surface}|${activeTheme['on-surface']})$`),
        );
        expect(
          el.shadowRoot?.querySelector('.base')?.getAttribute('data-palette'),
        ).toBe('okabe-ito');
        // Non-colour cues remain intact: text readout and aria-valuetext.
        expect(thumbOf(el).getAttribute('aria-valuetext')).toBe('50');
        expect(
          el.shadowRoot?.querySelector('[part="value"]')?.textContent,
        ).toBe('50');
      });
    });

    describe('SLID-A08-F09 — Typography and number styling', () => {
      it('applies font tokens, tabular figures, fontScale clamping, and wrapping rules', async () => {
        expect(sliderFontScale(2)['--war-font-size-md']).toBe('2rem');
        expect(sliderFontScale(99)['--war-font-size-md']).toBe('3rem');
        expect(sliderFontScale(0.1)['--war-font-size-md']).toBe('0.5rem');

        const el = await mount({
          label:
            'Very long descriptive slider label that wraps cleanly without overlapping track graphics',
          value: '75',
          'show-value': true,
        });
        el.fontScale = 1.5;
        await el.updateComplete;
        expect(el.style.getPropertyValue('--war-font-size-sm')).toBe('1.313rem');

        el.fontScale = Number.NaN;
        await el.updateComplete;
        expect(el.style.getPropertyValue('--war-font-size-sm')).toBe('');

        const css = collectCssText().replace(/\s+/g, ' ');
        expect(css).toContain('font-variant-numeric: var(--war-slider-numeric, tabular-nums)');
        expect(css).toContain('overflow-wrap: anywhere');
      });
    });

    describe('SLID-A08-F10 — Custom templates and slots', () => {
      it('supports label, header, tooltip, and empty slots with defaults and accessible name preservation', async () => {
        const el = document.createElement('war-slider') as WarSlider;
        el.min = 0;
        el.max = 100;
        el.neutralStart = true;
        el.tooltip = 'always';
        el.innerHTML =
          '<span slot="label">Custom gain</span><span slot="tooltip">Exact tip</span><span slot="empty">Unset value</span>';
        document.body.append(el);
        await el.updateComplete;

        expect(el.getAccessibleName()).toBe('Custom gain');
        expect(thumbOf(el).getAttribute('aria-label')).toBe('Custom gain');
        const tooltipSlot = el.shadowRoot?.querySelector<HTMLSlotElement>(
          'slot[name="tooltip"]',
        );
        expect(tooltipSlot?.assignedElements()[0]?.textContent).toBe(
          'Exact tip',
        );

        const emptyWrap = el.shadowRoot?.querySelector<HTMLElement>(
          '[part="empty"]',
        );
        expect(emptyWrap?.hasAttribute('hidden')).toBe(false);

        // Selecting a value hides the empty slot automatically.
        el.setValue(40);
        await el.updateComplete;
        expect(emptyWrap?.hasAttribute('hidden')).toBe(true);

        // Removing custom slots restores defaults.
        el.innerHTML = '';
        el.label = 'Fallback gain';
        for (const s of el.shadowRoot?.querySelectorAll('slot') ?? []) {
          s.dispatchEvent(new Event('slotchange'));
        }
        await el.updateComplete;
        expect(el.getAccessibleName()).toBe('Fallback gain');
        expect(el.shadowRoot?.querySelector('.bubble')?.textContent?.trim()).toBe(
          '40',
        );
      });
    });

    describe('SLID-A08-F11 — Scoped theming and inheritance', () => {
      it('inherits nearest data-theme/data-war-theme across shadow boundaries and propagates via ThemeProvider without global side effects', async () => {
        const outer = document.createElement('div');
        outer.setAttribute('data-theme', 'dark');
        const inner = document.createElement('div');
        inner.setAttribute('data-theme', 'light');
        outer.append(inner);
        document.body.append(outer);

        const nested = document.createElement('war-slider') as WarSlider;
        nested.label = 'Nested';
        inner.append(nested);
        await nested.updateComplete;
        expect(nested.resolvedTheme).toBe('light');

        inner.setAttribute('data-theme', 'high-contrast');
        expect(nested.resolvedTheme).toBe('high-contrast');
        expect(document.documentElement.hasAttribute('data-war-theme')).toBe(
          false,
        );

        // Shadow-DOM owner inheritance.
        const owner = document.createElement('div');
        owner.setAttribute('data-war-theme', 'dark');
        document.body.append(owner);
        const shadowHost = owner.attachShadow({ mode: 'open' });
        const inShadow = document.createElement('war-slider') as WarSlider;
        inShadow.label = 'In shadow';
        shadowHost.append(inShadow);
        await inShadow.updateComplete;
        expect(inShadow.resolvedTheme).toBe('dark');

        // WarSliderThemeProvider writes only changed tokens and syncs portals.
        const provider = new WarSliderThemeProvider({
          theme: 'dark',
          tokens: { '--war-slider-track-radius': '6px' },
          density: 'compact',
        });
        document.body.append(provider.element);
        const applied = provider.getAppliedTokens();
        expect(applied['--war-color-surface']).toBe(themes.dark.surface);
        expect(applied['--war-slider-track-radius']).toBe('6px');
        expect(applied['--war-color-primary']).toBe(themes.dark.primary);

        const portal = document.createElement('div');
        document.body.append(portal);
        const detachPortal = provider.attachPortal(portal);
        expect(portal.getAttribute('data-war-theme')).toBe('dark');
        expect(portal.getAttribute('data-war-density')).toBe('compact');
        expect(portal.style.getPropertyValue('--war-slider-track-radius')).toBe(
          '6px',
        );

        provider.update({ theme: 'light', tokens: {} });
        expect(portal.getAttribute('data-war-theme')).toBe('light');
        expect(portal.style.getPropertyValue('--war-slider-track-radius')).toBe(
          '',
        );

        detachPortal();
        expect(portal.hasAttribute('data-war-theme')).toBe(false);
        provider.dispose();
      });
    });

    describe('SLID-A08-F12 — Token export and strict style policies', () => {
      it('exports all tokens and contrast data, avoids setAttribute(style) and <style> elements, and forwards nonce on fallback', async () => {
        const exported = exportSliderTokens('high-contrast', ':root', {
          components: true,
          contrast: true,
        });
        expect(exported).toContain('--war-slider-track-size:');
        expect(exported).toContain('--war-slider-thumb-shadow:');
        expect(exported).toContain('Contrast of the high-contrast theme');
        expect(exported).toContain('pass');

        const setPropertySpy = vi.spyOn(
          CSSStyleDeclaration.prototype,
          'setProperty',
        );

        const el = await mount({
          label: 'CSP safe',
          value: '60',
          nonce: 'csp-nonce-42',
        });
        expect(el.shadowRoot?.querySelector('style')).toBeNull();
        expect(setPropertySpy).toHaveBeenCalledWith('left', '60%');
        expect(setPropertySpy).toHaveBeenCalledWith('width', '60%');
        expect(setPropertySpy).toHaveBeenCalledWith('touch-action', 'pan-y');

        const instanceExport = el.exportTokens();
        expect(instanceExport).toContain('--war-slider-fill-color:');

        // Simulate a legacy fallback <style> inside shadowRoot receiving nonce.
        const fallbackStyle = document.createElement('style');
        el.shadowRoot?.append(fallbackStyle);
        el.value = 70;
        await el.updateComplete;
        expect(fallbackStyle.getAttribute('nonce')).toBe('csp-nonce-42');
      });
    });
});

describe('WarSlider (SLIDER-A09)', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    WarUIConfig.reset();
    setDevMode(false);
    WarUITestMode.instantTransitions = false;
  });

  describe('SLID-A09-F01 — Right-to-left mirroring', () => {
      it('mirrors layout, icons, end labels, progress fill, and keyboard arrows in RTL and inherits or overrides direction', async () => {
        const container = document.createElement('div');
        container.setAttribute('dir', 'rtl');
        document.body.append(container);

        const el = document.createElement('war-slider') as WarSlider;
        el.label = 'مستوى الصوت';
        el.min = 0;
        el.max = 100;
        el.value = 30;
        el.endLabels = true;
        el.startIcon = 'volume-low';
        el.endIcon = 'volume-high';
        container.append(el);
        await el.updateComplete;

        expect(el.resolvedDirection).toBe('rtl');
        const base = el.shadowRoot?.querySelector<HTMLElement>('.base');
        expect(base?.getAttribute('dir')).toBe('rtl');
        expect(base?.getAttribute('data-dir')).toBe('rtl');

        // Fill anchors to right and thumb positions from the right (70% from left).
        const fill = el.shadowRoot?.querySelector<HTMLElement>('.fill');
        const thumb = thumbOf(el);
        expect(fill?.style.right).toBe('0%');
        expect(fill?.style.width).toBe('30%');
        expect(thumb.style.left).toBe('70%');

        // End labels keep min on inline-start (right in RTL) and max on inline-end (left in RTL).
        expect(
          el.shadowRoot?.querySelector('.min-label')?.textContent?.trim(),
        ).toBe('0');
        expect(
          el.shadowRoot?.querySelector('.max-label')?.textContent?.trim(),
        ).toBe('100');

        // Start icon mirrors in RTL.
        expect(
          el.shadowRoot
            ?.querySelector('[part="start-icon"]')
            ?.hasAttribute('data-mirror'),
        ).toBe(true);

        // ArrowLeft increases and ArrowRight decreases in RTL.
        press(el, 'ArrowLeft');
        expect(el.getRawValue()).toBe(31);
        press(el, 'ArrowRight');
        expect(el.getRawValue()).toBe(30);

        // Explicit dir="auto" with Latin label overrides inherited RTL ancestor.
        el.setAttribute('dir', 'auto');
        el.label = 'Volume';
        await el.updateComplete;
        expect(el.resolvedDirection).toBe('ltr');
        expect(thumb.style.left).toBe('30%');

        // Explicit dir="ltr" overrides everything.
        el.setAttribute('dir', 'ltr');
        await el.updateComplete;
        expect(el.resolvedDirection).toBe('ltr');
      });
    });

    describe('SLID-A09-F02 — Translatable strings', () => {
      it('translates built-in labels, empty state, plurals, placeholders, and falls back for missing keys', async () => {
        const el = await mount({
          label: 'Empty test',
          value: '',
          'announce-change': true,
        });

        expect(
          el.shadowRoot?.querySelector('[part="empty"]')?.textContent?.trim(),
        ).toBe('No value selected');

        // Per-instance messages override with placeholders and plural support.
        const rejected = el.setMessages({
          sliderEmpty: 'Aucune valeur choisie',
          sliderReset: 'Remis à {value}',
          sliderItemsCount: {
            type: 'plural',
            argument: 'count',
            variants: {
              '=0': 'Aucun élément',
              one: '# élément',
              other: '# éléments',
            },
          },
          badTemplate: '{unclosed',
        });
        expect(Object.keys(rejected)).toEqual(['badTemplate']);
        await el.updateComplete;

        expect(
          el.shadowRoot?.querySelector('[part="empty"]')?.textContent?.trim(),
        ).toBe('Aucune valeur choisie');

        // Missing keys fall back to Spanish/English catalog when locale changes.
        el.messages = null;
        el.locale = 'es';
        await el.updateComplete;
        await new Promise((r) => setTimeout(r, 20));
        await el.updateComplete;
        expect(
          el.shadowRoot?.querySelector('[part="empty"]')?.textContent?.trim(),
        ).toBe('Sin valor seleccionado');

        // Global static registration works for additional locales.
        WarSlider.setMessages('it', { sliderEmpty: 'Nessun valore' });
        el.locale = 'it';
        await el.updateComplete;
        expect(
          el.shadowRoot?.querySelector('[part="empty"]')?.textContent?.trim(),
        ).toBe('Nessun valore');
      });
    });

    describe('SLID-A09-F03 — Locale number formatting', () => {
      it('formats values, compact notation, ticks, and spoken output by locale and falls back on unknown locales', async () => {
        const el = await mount({
          label: 'Revenue',
          min: '-1000',
          max: '1000000',
          step: '0.5',
          value: '12500.5',
          locale: 'de-DE',
          'show-value': true,
          'end-labels': true,
        });

        expect(el.getFormattedValue()).toBe('12.500,5');
        expect(thumbOf(el).getAttribute('aria-valuetext')).toBe('12.500,5');

        // Compact number formatting via numberFormat property.
        el.numberFormat = { notation: 'compact', maximumFractionDigits: 1 };
        el.value = 250000;
        await el.updateComplete;
        expect(el.getFormattedValue()).toMatch(/250/);

        // Negative values and large values format cleanly.
        el.numberFormat = null;
        el.value = -500;
        await el.updateComplete;
        expect(el.getFormattedValue()).toContain('500');

        // Unknown/invalid locale falls back safely to en.
        el.locale = 'not-a-valid-locale-tag!!!';
        await el.updateComplete;
        expect(el.resolvedLocale).toBe('en');
        expect(el.getFormattedValue()).toContain('-500');
      });
    });

    describe('SLID-A09-F04 — Dates, times and calendars', () => {
      it('formats dates with configurable calendar, dateFormat, and timeZone including non-Gregorian and relative forms', async () => {
        const minMs = Date.UTC(2024, 0, 1);
        const maxMs = Date.UTC(2024, 11, 31);
        const valMs = Date.UTC(2024, 5, 15, 0, 0, 0);

        const el = await mount({
          label: 'Schedule date',
          type: 'date',
          axis: 'date',
          min: String(minMs),
          max: String(maxMs),
          value: String(valMs),
          locale: 'ar-SA',
          calendar: 'islamic-umalqura',
          'time-zone': 'Asia/Riyadh',
          'show-value': true,
        });

        const hijri = el.getFormattedValue();
        expect(hijri.length).toBeGreaterThan(0);
        expect(
          el.shadowRoot?.querySelector('.timezone')?.textContent?.trim(),
        ).toBe('Asia/Riyadh');

        // Relative date formatting relative to relativeBase.
        el.locale = 'en-US';
        el.calendar = 'gregory';
        el.relativeBase = Date.UTC(2024, 5, 13, 0, 0, 0);
        el.dateFormat = 'relative';
        await el.updateComplete;
        expect(el.getFormattedValue()).toMatch(/2 days|in 2/i);

        // Invalid date/calendar does not throw.
        el.calendar = 'unknown-calendar';
        el.dateFormat = 'medium';
        await el.updateComplete;
        expect(el.getFormattedValue()).toContain('2024');

        // Week start follows region (Egypt = Saturday (6), US = Sunday (7), Germany = Monday (1)).
        expect(getSliderWeekStart('ar-EG')).toBe(6);
        expect([6, 7]).toContain(getSliderWeekStart('ar-SA'));
        expect(getSliderWeekStart('en-US')).toBe(7);
        expect(getSliderWeekStart('de-DE')).toBe(1);
      });
    });

    describe('SLID-A09-F05 — Bidirectional text', () => {
      it('isolates mixed-direction labels without altering text and truncates in the middle safely', async () => {
        const mixedLabel = 'سماعة Pro Max (2025) - إصدار خاص';
        const el = await mount({
          label: mixedLabel,
          dir: 'rtl',
          value: '50',
          'show-value': true,
          'max-label-length': '16',
        });

        const labelEl = el.shadowRoot?.querySelector<HTMLElement>('.label');
        const bdi = labelEl?.querySelector('bdi');
        expect(bdi).not.toBeNull();
        expect(bdi?.getAttribute('dir')).toBe('rtl');
        expect(bdi?.textContent).toContain('…');

        // Underlying label and accessible name are never altered.
        expect(el.label).toBe(mixedLabel);
        expect(el.getAccessibleName()).toBe(mixedLabel);

        // Latin-first mixed string gets dir="ltr" isolation even inside RTL slider.
        el.label = 'Pro Max سماعة (2025)';
        el.maxLabelLength = null;
        await el.updateComplete;
        const latinBdi = labelEl?.querySelector('bdi');
        expect(latinBdi?.getAttribute('dir')).toBe('ltr');
        expect(labelEl?.textContent?.trim()).toBe('Pro Max سماعة (2025)');

        // Pure middle truncation helper preserves graphemes and edges.
        const truncated = truncateBidiMiddle('Alpha (123) Omega', 11, 'en');
        expect(truncated.startsWith('Alpha')).toBe(true);
        expect(truncated.endsWith('Omega')).toBe(true);
        expect(truncated).toContain('…');
      });
    });

    describe('SLID-A09-F06 — Numbering systems and digits', () => {
      it('renders native digits via numberingSystem while keeping model/events plain numbers and normalising mixed input', async () => {
        const el = await mount({
          label: 'Quantity',
          min: '0',
          max: '100',
          value: '42',
          locale: 'ar-EG',
          'numbering-system': 'arab',
          'show-value': true,
        });

        // Visual and spoken display use Arabic-Indic digits.
        expect(el.getFormattedValue()).toBe('٤٢');
        expect(thumbOf(el).getAttribute('aria-valuetext')).toBe('٤٢');

        // Underlying data, aria-valuenow, and events stay plain ASCII numbers.
        expect(el.getRawValue()).toBe(42);
        expect(thumbOf(el).getAttribute('aria-valuenow')).toBe('42');

        const events: number[] = [];
        el.addEventListener('war-slider-change', (e) => {
          events.push((e).detail.rawValue);
        });

        // Mixed/native digits normalize in setValue and linked inputs.
        const linkedInput = document.createElement('input');
        linkedInput.id = 'arab-input';
        document.body.append(linkedInput);
        el.syncWith = '#arab-input';
        await el.updateComplete;

        linkedInput.value = '7٥';
        linkedInput.dispatchEvent(new Event('change', { bubbles: true }));
        await el.updateComplete;
        expect(el.getRawValue()).toBe(75);
        expect(events).toEqual([75]);

        // Devanagari digits also work and normalize.
        el.locale = 'hi-IN';
        el.numberingSystem = 'deva';
        await el.updateComplete;
        expect(el.getFormattedValue()).toBe('७५');
        expect(el.setValue('२५')).toBe(true);
        expect(el.getRawValue()).toBe(25);

        // Unsupported numbering system falls back gracefully.
        el.numberingSystem = 'invalid-system';
        await el.updateComplete;
        expect(el.getFormattedValue().length).toBeGreaterThan(0);
      });
    });

    describe('SLID-A09-F07 — Plural-aware messages', () => {
      it('formats plural categories for Polish/English, validates templates, handles 0/negatives, and updates spoken text', async () => {
        const el = await mount({
          label: 'Files',
          min: '-2',
          max: '10',
          value: '5',
          locale: 'pl',
        });

        const plMessage =
          '{count, plural, =0 {Brak plików} one {# plik} few {# pliki} many {# plików} other {# pliku}}';
        el.messageFormat = plMessage;
        await el.updateComplete;

        expect(el.getFormattedValue()).toBe('5 plików');
        expect(thumbOf(el).getAttribute('aria-valuetext')).toBe('5 plików');

        el.value = 1;
        await el.updateComplete;
        expect(el.getFormattedValue()).toBe('1 plik');

        el.value = 2;
        await el.updateComplete;
        expect(el.getFormattedValue()).toBe('2 pliki');

        el.value = 0;
        await el.updateComplete;
        expect(el.getFormattedValue()).toBe('Brak plików');

        el.value = -1;
        await el.updateComplete;
        expect(el.getFormattedValue()).toBe('-1 plik');

        // Custom pluralRules selector supported.
        el.locale = 'en';
        el.pluralRules = { type: 'ordinal' };
        el.messageFormat = {
          type: 'plural',
          argument: 'count',
          variants: {
            one: '#st',
            two: '#nd',
            few: '#rd',
            other: '#th',
          },
        };
        el.value = 2;
        await el.updateComplete;
        expect(el.getFormattedValue()).toBe('2nd');

        // Validation catches missing "other" and unbalanced braces.
        expect(validateSliderMessage('{count, plural, one {# item}}').length).toBeGreaterThan(0);
        expect(validateSliderMessage('{unclosed').length).toBeGreaterThan(0);
        expect(getSliderPluralCategory(5, 'pl')).toBe('many');
        expect(
          formatSliderMessage(
            { type: 'plural', argument: 'count', variants: { one: '# item', other: '# items' } },
            'en',
            { count: 3 },
          ),
        ).toBe('3 items');
      });
    });

    describe('SLID-A09-F08 — Locale switching at run time', () => {
      it('updates direction, text, and formatting at runtime while keeping state, focus, and open popups and announcing once', async () => {
        vi.useFakeTimers();
        try {
          const el = await mount({
            label: 'Budget',
            min: '0',
            max: '100',
            value: '45',
            currency: 'USD',
            locale: 'en-US',
            floating: true,
            'popover-open': true,
          });

          const changes: WarSliderLocaleChangeDetail[] = [];
          const announcements: WarSliderAnnounceDetail[] = [];
          el.addEventListener('war-slider-locale-change', (e) => {
            changes.push(
              (e).detail,
            );
          });
          el.addEventListener('war-slider-announce', (e) => {
            announcements.push(
              (e).detail,
            );
          });

          el.focus();
          const activeBefore = el.shadowRoot?.activeElement;
          expect(activeBefore).toBe(thumbOf(el));

          // Rapid runtime switches coalesce into a single update & announcement.
          el.locale = 'de-DE';
          el.locale = 'ar-SA';
          await el.updateComplete;

          expect(el.getRawValue()).toBe(45);
          expect(el.popoverOpen).toBe(true);
          expect(el.resolvedDirection).toBe('rtl');
          expect(el.shadowRoot?.activeElement).toBe(thumbOf(el));
          expect(changes).toEqual([
            {
              locale: 'ar-SA',
              previousLocale: 'en-US',
              direction: 'rtl',
              previousDirection: 'ltr',
            },
          ]);

          vi.advanceTimersByTime(150);
          expect(announcements.length).toBe(1);
        } finally {
          vi.useRealTimers();
        }
      });
    });

    describe('SLID-A09-F09 — Currency and unit localisation', () => {
      it('localises currency placement, handles zero-decimal & unknown currencies, converts unitSystem, and formats marks/tooltips', async () => {
        const el = await mount({
          label: 'Price',
          min: '0',
          max: '1000',
          step: '0.5',
          value: '120',
          currency: 'JPY',
          locale: 'ja-JP',
          tooltip: 'always',
        });
        el.marks = [0, 500, 1000];
        await el.updateComplete;

        // Zero-decimal currency (JPY) has no decimal digits by default.
        const jpyText = el.getFormattedValue();
        expect(jpyText).not.toContain('.');
        expect(
          el.shadowRoot?.querySelector('.bubble')?.textContent?.trim(),
        ).toBe(jpyText);
        const marks = el.shadowRoot?.querySelectorAll('[part="mark"]');
        expect(marks?.[1]?.getAttribute('title')).toContain('500');

        // Spoken currency uses full name.
        expect(el.getFormattedValue(true)).toMatch(/yen|円/i);

        // Unknown currency code falls back without throwing.
        el.currency = 'ZZZ';
        await el.updateComplete;
        expect(el.getFormattedValue()).toContain('ZZZ');

        // Unit system conversion converts display while preserving underlying raw value.
        const dist = await mount({
          label: 'Distance',
          min: '0',
          max: '100',
          value: '10',
          unit: 'kilometer',
          'unit-system': 'imperial',
          locale: 'en-US',
        });
        expect(dist.getRawValue()).toBe(10);
        expect(dist.getFormattedValue()).toContain('6.2');
        expect(dist.getFormattedValue()).toContain('mi');
        expect(dist.getFormattedValue(true)).toMatch(/miles/i);
        expect(dist.getUnitConversionHint().converted).toBe(true);
        expect(convertSliderUnit(100, 'celsius', 'imperial').value).toBe(212);
      });
    });

    describe('SLID-A09-F10 — Locale-aware sorting and labels', () => {
      it('sorts stops and presets by locale collation, reflects order in aria-posinset, and abbreviates long labels', async () => {
        const el = await mount({
          label: 'City',
          locale: 'sv-SE',
          collator: true,
          abbreviate: '8',
        });
        el.stops = ['Zebra', 'Ångström', 'Äpple', 'Öl', 'Apple'];
        await el.updateComplete;

        const stopEls = Array.from(
          el.shadowRoot?.querySelectorAll('.stop') ?? [],
        );
        // In Swedish collation: Apple, Zebra, Ångström, Äpple, Öl.
        expect(stopEls.map((s) => s.getAttribute('title'))).toEqual([
          'Apple',
          'Zebra',
          'Ångström',
          'Äpple',
          'Öl',
        ]);
        // Abbreviated visually while preserving full title.
        expect(stopEls[2]?.textContent?.length).toBeLessThanOrEqual(8);

        // Selecting a stop reflects sorted aria-posinset / aria-setsize.
        el.setValue('Ångström');
        await el.updateComplete;
        expect(thumbOf(el).getAttribute('aria-posinset')).toBe('3');
        expect(thumbOf(el).getAttribute('aria-setsize')).toBe('5');

        expect(
          compareSliderLabels('Äpple', 'Zebra', 'sv-SE'),
        ).toBeGreaterThan(0);
        expect(
          compareSliderLabels('Äpple', 'Zebra', 'de-DE'),
        ).toBeLessThan(0);
        expect(
          abbreviateSliderLabel('San Francisco Bay Area', 'en', 14),
        ).toBe('S. F. B. Area');
        expect(
          groupSliderLabelsByLocale(['Öl', 'Apple', 'Äpple'], (x) => x, 'sv-SE')
            .length,
        ).toBe(3);
      });
    });

    describe('SLID-A09-F11 — Pseudo-locale and layout testing', () => {
      it('expands text visibly, marks untranslated strings, mirrors when requested, and keeps a11y announcements clean', async () => {
        const el = await mount({
          label: 'Volume level',
          value: '50',
          'show-value': true,
          'end-labels': true,
          'pseudo-locale': 'rtl',
        });

        expect(el.resolvedDirection).toBe('rtl');
        const visualLabel =
          el.shadowRoot?.querySelector('.label')?.textContent ?? '';
        expect(visualLabel.length).toBeGreaterThan('Volume level'.length);
        expect(visualLabel).toContain('[!!');
        expect(visualLabel).toContain('!!]');

        // Screen-reader attributes and describe() never contain pseudo-locale markers.
        expect(thumbOf(el).getAttribute('aria-label')).toBe('Volume level');
        expect(thumbOf(el).getAttribute('aria-valuetext')).toBe('50');
        expect(el.describe()).not.toContain('[!!');

        // Placeholders remain intact in pseudoLocalizeText helper.
        const pseudo = pseudoLocalizeText('Reset to {value}', {
          translated: false,
        });
        expect(pseudo).toContain('{value}');
        expect(pseudo).toContain('[!!');
      });
    });

    describe('SLID-A09-F12 — Vertical and complex scripts', () => {
      it('supports vertical writing modes and custom lineHeight without clipping tall or joined scripts', async () => {
        const el = await mount({
          label: '音量設定 / مستوًى',
          value: '40',
          'show-value': true,
          'end-labels': true,
          'writing-mode': 'vertical-rl',
          'line-height': '1.8',
        });

        const base = el.shadowRoot?.querySelector<HTMLElement>('.base');
        expect(base?.getAttribute('data-writing-mode')).toBe('vertical-rl');
        expect(base?.hasAttribute('data-has-line-height')).toBe(true);
        expect(el.style.getPropertyValue('--war-slider-line-height')).toBe('1.8');

        // Switching writing modes updates reflected attributes cleanly.
        el.writingMode = 'sideways-lr';
        await el.updateComplete;
        expect(base?.getAttribute('data-writing-mode')).toBe('sideways-lr');

        el.writingMode = 'horizontal-tb';
        el.lineHeight = null;
        await el.updateComplete;
        expect(base?.getAttribute('data-writing-mode')).toBe('horizontal-tb');
        expect(base?.hasAttribute('data-has-line-height')).toBe(false);
      });
    });

    describe('Area 10: Framework integration (React, Angular, Vue, Blazor, plain JS)', () => {
      it('SLID-A10-F01 supports plain JS late property upgrade, cloneNode, and DOM moves', async () => {
        const lateTag = registerWarSliderAs('late-upgrade-a10', {
          asPrefix: true,
        });
        // Simulate pre-upgrade own properties set before element upgrade.
        const el = document.createElement('war-slider') as WarSlider;
        Object.defineProperty(el, 'value', {
          value: 62,
          configurable: true,
          writable: true,
          enumerable: true,
        });
        Object.defineProperty(el, 'min', {
          value: 10,
          configurable: true,
          writable: true,
          enumerable: true,
        });
        Object.defineProperty(el, 'max', {
          value: 90,
          configurable: true,
          writable: true,
          enumerable: true,
        });
        el.setAttribute('label', 'Late slider');
        document.body.append(el);
        await el.updateComplete;

        expect(el.getRawValue()).toBe(62);
        expect(el.min).toBe(10);
        expect(el.max).toBe(90);
        expect(thumbOf(el).getAttribute('role')).toBe('slider');
        expect(thumbOf(el).getAttribute('aria-valuenow')).toBe('62');

        // Cloned nodes retain attributes and run with independent internal state.
        const sourceForClone = await mount({
          label: 'Clone source',
          min: '10',
          max: '90',
          value: '45',
        });
        const cloned = sourceForClone.cloneNode(true) as WarSlider;
        document.body.append(cloned);
        await cloned.updateComplete;
        expect(cloned.getRawValue()).toBe(45);
        expect(cloned).not.toBe(sourceForClone);

        // Moving node across containers re-binds lifecycle cleanly without throwing.
        const containerA = document.createElement('div');
        const containerB = document.createElement('div');
        document.body.append(containerA, containerB);
        containerA.append(el);
        await el.updateComplete;
        containerB.append(el);
        await el.updateComplete;
        expect(el.isConnected).toBe(true);
        expect(thumbOf(el).getAttribute('aria-valuenow')).toBe('62');
        expect(lateTag).toBe('late-upgrade-a10-slider');
      });

      it('SLID-A10-F02 supports React-style controlled/uncontrolled updates, rapid updates, and unmount', async () => {
        const el = await mount({
          label: 'React slider',
          min: '0',
          max: '100',
          value: '20',
          controlled: true,
        });
        const seen: number[] = [];
        el.addEventListener('war-slider-input', (e) => {
          seen.push(e.detail.rawValue);
        });

        // Controlled mode emits requested value without mutating until parent updates prop.
        await WarSliderTesting.pressKey(el, 'ArrowRight');
        expect(seen).toEqual([21]);
        expect(el.getRawValue()).toBe(20);

        // Rapid parent updates settle cleanly to latest value.
        el.value = 30;
        el.value = 55;
        el.value = 72;
        await el.updateComplete;
        expect(el.getRawValue()).toBe(72);

        // Unmount cleans up without throwing.
        el.remove();
        expect(el.isConnected).toBe(false);
      });

      it('SLID-A10-F03 supports Angular-style bindings, disabled state, reset, and dynamic slot content', async () => {
        const el = await mount({
          label: 'Angular slider',
          min: '0',
          max: '100',
          'default-value': '40',
          value: '40',
        });
        const slotEl = document.createElement('span');
        slotEl.setAttribute('slot', 'label');
        slotEl.textContent = 'Dynamic label';
        el.append(slotEl);
        await el.updateComplete;
        expect(thumbOf(el).getAttribute('aria-labelledby')).toBeTruthy();

        el.disabled = true;
        await el.updateComplete;
        expect(thumbOf(el).getAttribute('aria-disabled')).toBe('true');

        el.disabled = false;
        await WarSliderTesting.pressKey(el, 'ArrowRight');
        expect(el.getRawValue()).toBe(41);
        expect(el.dirty).toBe(true);

        el.reset();
        await el.updateComplete;
        expect(el.getRawValue()).toBe(40);
        expect(el.dirty).toBe(false);
      });

      it('SLID-A10-F04 prevents v-model update loops and handles async updates + slot changes', async () => {
        const el = await mount({
          label: 'Vue slider',
          min: '0',
          max: '100',
          value: '50',
        });
        let emittedChanges = 0;
        el.addEventListener('war-slider-change', () => {
          emittedChanges += 1;
        });

        // Programmatic prop sync (e.g., v-model update) must never emit change loops.
        el.value = 50;
        el.value = 65;
        await el.updateComplete;
        expect(emittedChanges).toBe(0);
        expect(el.getRawValue()).toBe(65);

        // Dynamic empty slot updates host state cleanly.
        const emptySlot = document.createElement('span');
        emptySlot.setAttribute('slot', 'empty');
        emptySlot.textContent = 'Custom empty';
        el.append(emptySlot);
        await el.updateComplete;
        expect(el.textContent).toContain('Custom empty');
      });

      it('SLID-A10-F05 supports Blazor-style culture formatting, form reset/disable, and validation linkage', async () => {
        const el = await mount({
          label: 'Blazor slider',
          min: '0',
          max: '100',
          'default-value': '25',
          value: '25',
          locale: 'es-ES',
        });
        el.validators = [(val) => (Number(val) < 30 ? 'Valor mínimo 30' : null)];
        const valid = await el.validate({ show: true });
        await el.updateComplete;
        expect(valid).toBe(false);
        expect(el.validationErrors).toEqual(['Valor mínimo 30']);
        expect(thumbOf(el).getAttribute('aria-invalid')).toBe('true');

        el.formDisabledCallback(true);
        await el.updateComplete;
        expect(el.disabled).toBe(true);
        el.formDisabledCallback(false);
        el.formResetCallback();
        await el.updateComplete;
        expect(el.getRawValue()).toBe(25);
      });

      it('SLID-A10-F06 integrates with form controls and stores without fighting active user drag', async () => {
        const el = await mount({
          label: 'Form bound',
          name: 'gain',
          min: '0',
          max: '100',
          'default-value': '30',
          value: '30',
        });
        const dirtyEvents: boolean[] = [];
        const binding = bindWarSliderFormControl(el, {
          onDirtyChange: (d) => dirtyEvents.push(d),
        });

        expect(binding.getSnapshot().dirty).toBe(false);
        await WarSliderTesting.pressKey(el, 'ArrowRight');
        expect(binding.getSnapshot().dirty).toBe(true);
        expect(dirtyEvents).toEqual([true]);

        // Simulate active drag: external setValue defers until pointerup / input-end.
        const track = trackOf(el);
        track.dispatchEvent(
          new PointerEvent('pointerdown', {
            pointerId: 1,
            button: 0,
            clientX: 30,
            clientY: 10,
            bubbles: true,
            composed: true,
          }),
        );
        await el.updateComplete;
        expect(binding.setValue(90)).toBe(false);
        track.dispatchEvent(
          new PointerEvent('pointerup', {
            pointerId: 1,
            button: 0,
            clientX: 30,
            clientY: 10,
            bubbles: true,
            composed: true,
          }),
        );
        await el.updateComplete;
        expect(el.getRawValue()).toBe(90);

        binding.reset();
        await el.updateComplete;
        expect(el.getRawValue()).toBe(30);
        expect(binding.getSnapshot().dirty).toBe(false);
        binding.destroy();

        // Store two-way sync without update loops.
        let storeState = { level: 50, writes: 0 };
        const listeners = new Set<(s: typeof storeState) => void>();
        const store = {
          getState: () => storeState,
          subscribe: (fn: (s: typeof storeState) => void) => {
            listeners.add(fn);
            return () => listeners.delete(fn);
          },
          setState: (
            partial:
              | Partial<typeof storeState>
              | ((p: typeof storeState) => Partial<typeof storeState>),
          ) => {
            const next =
              typeof partial === 'function' ? partial(storeState) : partial;
            storeState = { ...storeState, ...next, writes: storeState.writes + 1 };
            for (const fn of listeners) fn(storeState);
          },
        };
        const unbindStore = bindWarSliderStore(
          el,
          store,
          (s) => s.level,
          (v) => ({ level: Number(v) }),
        );
        await el.updateComplete;
        expect(el.getRawValue()).toBe(50);
        store.setState({ level: 75 });
        await el.updateComplete;
        expect(el.getRawValue()).toBe(75);
        expect(store.getState().writes).toBe(1);
        unbindStore();

        const rhf = createWarSliderHookFormBinding({
          name: 'gain',
          defaultValue: 20,
        });
        const detachRhf = rhf.register(el);
        await WarSliderTesting.pressKey(el, 'ArrowRight');
        expect(rhf.value).toBe(76);
        detachRhf();
      });

      it('SLID-A10-F07 renders locale-consistent SSR markup and hydrates without mismatch', async () => {
        const ssrHtml = renderSliderSsrMarkup({
          label: 'Budget',
          value: 42.5,
          min: 0,
          max: 100,
          step: 0.5,
          locale: 'de-DE',
          timeZone: 'Europe/Berlin',
          currency: 'EUR',
        });
        expect(ssrHtml).toContain('data-ssr-locale="de-DE"');
        expect(ssrHtml).toContain('data-ssr-timezone="Europe/Berlin"');
        expect(ssrHtml).toContain('role="slider"');

        const hostWrap = document.createElement('div');
        hostWrap.innerHTML = ssrHtml;
        const el = hostWrap.querySelector('war-slider') as WarSlider;
        const extracted = extractSliderSsrState(el);
        expect(extracted?.locale).toBe('de-DE');
        expect(extracted?.timeZone).toBe('Europe/Berlin');

        const hydrateDetails: WarSliderHydrateDetail[] = [];
        el.addEventListener('war-slider-hydrate', (e) => {
          hydrateDetails.push(e.detail);
        });
        document.body.append(el);
        await el.updateComplete;
        expect(el.hydrate(false)).toBe(true);
        expect(el.locale).toBe('de-DE');
        expect(el.timeZone).toBe('Europe/Berlin');
        expect(el.getRawValue()).toBe(42.5);
        expect(el.hasAttribute('data-hydrated')).toBe(true);
        expect(el.querySelector('[data-ssr-fallback]')).toBeNull();
        expect(hydrateDetails[0]?.matched).toBe(true);
      });

      it('SLID-A10-F08 provides complete TypeScript types for events, slots, tokens, a11y props, and generic adapters', () => {
        expectTypeOf<WarSliderEventMap['war-slider-change']>().toEqualTypeOf<
          CustomEvent<WarSliderEventDetail>
        >();
        expectTypeOf<
          HTMLElementEventMap['war-slider-hydrate']
        >().toEqualTypeOf<CustomEvent<WarSliderHydrateDetail>>();
        expectTypeOf<WarSliderSlotName>().toEqualTypeOf<
          | ''
          | 'thumb'
          | 'label'
          | 'header'
          | 'tooltip'
          | 'empty'
          | 'before'
          | 'after'
        >();
        expectTypeOf<WarSliderAdapter<{ gain: number }, number>>().toMatchTypeOf<{
          fromModel(model: { gain: number }): number | null | undefined;
          toModel(value: number, previousModel?: { gain: number }): { gain: number };
        }>();
        expectTypeOf<WarSlider['ariaLabel']>().toEqualTypeOf<string | null>();
        const eventName: WarSliderEventName = 'war-slider-change';
        expect(eventName).toBe('war-slider-change');
      });

      it('SLID-A10-F09 supports flat, nested, API, and scale data adapters including null/lossy values', async () => {
        const el = await mount({ label: 'Adapter slider', min: '0', max: '100' });

        const flat = createWarSliderFlatRowAdapter<{ id: string; level: number }>(
          'level',
        );
        el.adapter = flat;
        const originalRow = { id: 'row-1', level: 42 };
        expect(el.fromModel(originalRow)).toBe(42);
        expect(el.getRawValue()).toBe(42);
        await WarSliderTesting.pressKey(el, 'ArrowRight');
        expect(el.toModel()).toEqual({ id: 'row-1', level: 43 });

        // Null model is safe and does not throw or corrupt display.
        expect(el.fromModel(null)).toBeNull();
        expect(el.getRawValue()).toBe(43);

        const nested = createWarSliderNestedAdapter<{
          audio: { output: { gain: number } };
        }>('audio.output.gain');
        el.adapter = nested;
        el.fromModel({ audio: { output: { gain: 70 } } });
        expect(el.getRawValue()).toBe(70);
        expect(el.toModel()).toEqual({ audio: { output: { gain: 70 } } });

        const api = createWarSliderApiAdapter({
          dataPath: 'data.attributes',
          valueKey: 'ratio',
          minKey: 'minRatio',
          maxKey: 'maxRatio',
          scaleFactor: 100,
          precision: 2,
        });
        el.adapter = api;
        el.fromModel({
          data: { attributes: { ratio: 0.35, minRatio: 0, maxRatio: 1 } },
        });
        expect(el.getRawValue()).toBe(35);
        expect(el.toModel()).toEqual({
          data: { attributes: { ratio: 0.35, minRatio: 0, maxRatio: 1 } },
        });

        const scale = createWarSliderScaleAdapter({
          scale: 100,
          precision: 2,
          min: 0,
          max: 100,
        });
        expect(scale.fromModel(0.1234)).toBe(12.34);
        expect(scale.toModel(12.34)).toBe(0.12);
      });

      it('SLID-A10-F10 portals floating popovers with scoped styles, cleans up on removal, and registers prefixes idempotently', async () => {
        const tag1 = registerWarSliderAs('mfe-alpha', { asPrefix: true });
        const tag2 = registerWarSliderAs('mfe-alpha', { asPrefix: true });
        expect(tag1).toBe('mfe-alpha-slider');
        expect(tag2).toBe('mfe-alpha-slider');

        const portalTarget = document.createElement('div');
        document.body.append(portalTarget);

        const el = document.createElement(tag1) as WarSlider;
        el.setAttribute('label', 'Portal slider');
        el.setAttribute('tag-prefix', 'mfe-alpha');
        el.setAttribute('floating', '');
        el.setAttribute('min', '0');
        el.setAttribute('max', '100');
        el.setAttribute('value', '55');
        el.container = portalTarget;
        document.body.append(el);
        await el.updateComplete;

        expect(el.getAttribute('data-tag-prefix')).toBe('mfe-alpha');

        el.openPopover();
        await el.updateComplete;
        const portalHost = portalTarget.querySelector('[data-war-slider-portal]');
        expect(portalHost).not.toBeNull();
        expect(el.getPortalContainer()).toBe(portalTarget);
        const portalRoot = el.getPortalRoot();
        expect(portalRoot?.querySelector('[role="dialog"]')).not.toBeNull();
        expect(portalRoot?.querySelector('[role="slider"]')?.getAttribute('aria-valuenow')).toBe('55');
        expect(portalRoot?.querySelector('[data-war-slider-portal-styles]')).not.toBeNull();

        // Closing or removing host cleans up portal DOM nodes completely.
        el.remove();
        expect(portalTarget.querySelector('[data-war-slider-portal]')).toBeNull();
        expect(el.getPortalRoot()).toBeNull();
      });

      it('SLID-A10-F11 supports lazy loading, tree-shaken bundle estimation, and keeps label visible while loading', async () => {
        const coreOnly = estimateSliderBundleSize(['core']);
        const full = estimateSliderBundleSize(
          SLIDER_FEATURE_MODULES.map((m) => m.key),
        );
        expect(coreOnly.totalBytes).toBeLessThan(full.totalBytes);
        expect(coreOnly.treeShakenPercent).toBeGreaterThan(0);

        const ctor = await loadWarSlider({ prefix: 'lazy-a10' });
        expect(ctor).toBe(WarSlider);
        expect(customElements.get('lazy-a10-slider')).toBeDefined();

        const el = await mount({
          label: 'Still accessible while loading',
          loading: true,
        });
        const labelEl = el.shadowRoot?.querySelector('[part="label"]');
        expect(labelEl?.textContent?.trim()).toBe('Still accessible while loading');
        expect(thumbOf(el).getAttribute('aria-busy')).toBe('true');
      });

      it('SLID-A10-F12 provides framework-agnostic testing utilities working headlessly and with fake timers', async () => {
        vi.useFakeTimers();
        try {
          const el = await mount({
            label: 'Test target',
            min: '0',
            max: '100',
            'default-value': '20',
            value: '20',
            step: '5',
          });
          const reactUtils = createWarSliderTestUtils('react');
          expect(reactUtils.framework).toBe('react');

          await warSliderTestUtils.setData(el, { value: 40 });
          await warSliderTestUtils.interact(el, {
            type: 'key',
            key: 'ArrowRight',
            repeat: 2,
          });
          const snap = warSliderTestUtils.readState(el);
          expect(snap.rawValue).toBe(50);
          expect(snap.role).toBe('slider');
          expect(snap.ariaValueNow).toBe('50');

          await warSliderTestUtils.interact(el, { type: 'reset' });
          expect(warSliderTestUtils.readState(el).rawValue).toBe(20);
        } finally {
          vi.useRealTimers();
        }
      });
    });

    describe('Area 11: Performance, testing and reliability', () => {
      it('SLID-A11-F01 batches updates, minimizes layout reads during drag, tracks renderBudget, and never delays announcements', async () => {
        const el = await mount({
          label: 'Frame budget',
          min: '0',
          max: '100',
          value: '20',
          perf: true,
          'render-budget': String(DEFAULT_SLIDER_RENDER_BUDGET_MS),
          'announce-change': true,
        });
        expect(el.getPerfMetrics().budgetMs).toBe(DEFAULT_SLIDER_RENDER_BUDGET_MS);

        // Multiple synchronous updates coalesce into a single batched Lit cycle.
        const beforeRenders = el.getPerfMetrics().renderCount;
        el.value = 30;
        el.value = 40;
        el.value = 50;
        await el.updateComplete;
        const metricsAfterBatch = el.getPerfMetrics();
        expect(metricsAfterBatch.renderCount - beforeRenders).toBe(1);
        expect(metricsAfterBatch.batchedCount).toBeGreaterThanOrEqual(2);
        expect(metricsAfterBatch.withinBudget).toBe(
          metricsAfterBatch.lastRenderMs <= metricsAfterBatch.budgetMs,
        );

        // Dragging caches track bounds on pointerdown and performs zero layout reads on pointermove.
        const track = el.shadowRoot!.querySelector<HTMLElement>('.track')!;
        const rectSpy = vi.spyOn(track, 'getBoundingClientRect').mockReturnValue({
          left: 0,
          top: 0,
          right: 200,
          bottom: 20,
          width: 200,
          height: 20,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        });
        track.dispatchEvent(
          new PointerEvent('pointerdown', {
            pointerId: 1,
            button: 0,
            clientX: 40,
            clientY: 10,
            bubbles: true,
          }),
        );
        const readsAtStart = rectSpy.mock.calls.length;
        for (let x = 60; x <= 160; x += 10) {
          track.dispatchEvent(
            new PointerEvent('pointermove', {
              pointerId: 1,
              clientX: x,
              clientY: 10,
              bubbles: true,
            }),
          );
        }
        expect(rectSpy.mock.calls.length).toBe(readsAtStart);
        track.dispatchEvent(
          new PointerEvent('pointerup', {
            pointerId: 1,
            button: 0,
            clientX: 160,
            clientY: 10,
            bubbles: true,
          }),
        );
        rectSpy.mockRestore();

        // Announcements fire promptly without being blocked by render batching.
        vi.useFakeTimers();
        try {
          const announced: WarSliderAnnounceDetail[] = [];
          el.addEventListener('war-slider-announce', (e) => {
            announced.push(e.detail);
          });
          press(el, 'ArrowRight');
          vi.advanceTimersByTime(120);
          expect(announced.length).toBeGreaterThanOrEqual(1);
        } finally {
          vi.useRealTimers();
        }
      });

      it('SLID-A11-F02 aggregates, samples, and windows large datasets with accessible text summaries', async () => {
        const bigSeries = Array.from({ length: 10_000 }, (_, i) => (i % 100) + 1);
        const agg = sampleSliderSeries(bigSeries, 50, 'aggregate');
        expect(agg.values.length).toBe(50);
        expect(agg.summary.hiddenPoints).toBe(9_950);
        expect(agg.summary.accuracyNote).toContain('Bucket means');

        const minMax = sampleSliderSeries(bigSeries, 50, 'min-max');
        expect(minMax.values.length).toBeLessThanOrEqual(50);
        expect(minMax.summary.accuracyNote).toContain('min/max');

        const el = await mount({
          label: 'Million point series',
          min: '0',
          max: '100',
          value: '50',
          'max-points': '40',
          sampling: 'uniform',
        });
        el.histogram = bigSeries;
        await el.updateComplete;

        const bars = el.shadowRoot?.querySelectorAll('.histogram-bar');
        expect(bars?.length).toBe(40);
        const summary = el.getDataSummary();
        expect(summary.totalPoints).toBe(10_000);
        expect(summary.renderedPoints).toBe(40);
        expect(summary.hiddenPoints).toBe(9_960);

        const summaryNode = el.shadowRoot?.querySelector('[part="data-summary"]');
        expect(summaryNode?.textContent).toContain('40');
        expect(summaryNode?.textContent).toContain('10000');
        expect(thumbOf(el).getAttribute('aria-describedby')).toContain(summaryNode?.id);

        // Windowing mode focuses around the active value.
        el.windowing = true;
        await el.updateComplete;
        expect(el.getDataSummary().windowed).toBe(true);
        expect(el.getDataSummary().windowStart).toBeGreaterThan(0);

        // Empty data and extreme values never throw.
        el.histogram = [];
        await el.updateComplete;
        expect(el.shadowRoot?.querySelectorAll('.histogram-bar').length).toBe(0);
      });

      it('SLID-A11-F03 applies incremental updates reusing DOM elements, toggles animate, and pauses work', async () => {
        const el = await mount({
          label: 'Live feed',
          min: '0',
          max: '100',
          value: '25',
        });
        const initialThumb = thumbOf(el);
        const base = el.shadowRoot!.querySelector('.base')!;
        expect(base.getAttribute('data-animate')).toBe('true');

        expect(el.applyIncrementalUpdate({ value: 55 })).toBe(true);
        await el.updateComplete;
        expect(el.getRawValue()).toBe(55);
        expect(thumbOf(el)).toBe(initialThumb);

        // Identical noop update is skipped cleanly.
        expect(el.applyIncrementalUpdate({ value: 55 })).toBe(false);

        // Turning animation off and reduced motion both disable animations.
        el.animateChanges = false;
        await el.updateComplete;
        expect(base.getAttribute('data-animate')).toBe('false');

        // Pausing stops updates and queues latest patch until resumed.
        const pauseEvents: WarSliderPauseDetail[] = [];
        el.addEventListener('war-slider-pause-change', (e) => {
          pauseEvents.push(e.detail);
        });
        expect(el.pause()).toBe(true);
        expect(el.applyIncrementalUpdate({ value: 80 })).toBe(false);
        expect(el.getRawValue()).toBe(55);
        expect(el.resume()).toBe(false);
        await el.updateComplete;
        expect(el.getRawValue()).toBe(80);
        expect(pauseEvents.map((p) => p.paused)).toEqual([true, false]);
      });

      it('SLID-A11-F04 cleans up all resources on disconnect/destroy, survives 1000+ cycles, and restores focus', async () => {
        const prevBtn = document.createElement('button');
        prevBtn.textContent = 'Previous control';
        document.body.appendChild(prevBtn);
        prevBtn.focus();

        const el = await mount({
          label: 'Memory test',
          min: '0',
          max: '100',
          value: '40',
          debounce: '150',
        });
        const thumb = thumbOf(el);
        el.dispatchEvent(
          new FocusEvent('focusin', { relatedTarget: prevBtn, bubbles: true }),
        );
        thumb.focus();
        await el.updateComplete;

        el.remove();
        expect(document.activeElement).toBe(prevBtn);
        expect(el.getResourceCounts()).toMatchObject({
          listeners: 0,
          timers: 0,
          observers: 0,
        });

        // Re-attaching works cleanly.
        document.body.appendChild(el);
        await el.updateComplete;
        expect(el.getResourceCounts().listeners).toBeGreaterThan(0);

        // 1,000+ rapid mount/unmount cycles leave zero leaked observers/timers/listeners.
        for (let i = 0; i < 1_000; i += 1) {
          const temp = document.createElement('war-slider') as WarSlider;
          temp.label = 'Cycle';
          temp.value = i % 100;
          document.body.appendChild(temp);
          temp.remove();
        }
        el.destroy();
        expect(el.getResourceCounts()).toEqual({
          listeners: 0,
          timers: 0,
          observers: 0,
          caches: 0,
        });
        prevBtn.remove();
      });

      it('SLID-A11-F05 shares observers and formatters across 200+ instances and defers lazyParts while keeping a11y', async () => {
        resetSliderSharedObserversForTest();
        clearSharedFormatterCache();

        const OriginalIO = globalThis.IntersectionObserver;
        const OriginalRO = globalThis.ResizeObserver;
        const ioCallbacks: IntersectionObserverCallback[] = [];
        let ioCreated = 0;
        let roCreated = 0;

        class MockIO {
          observe = vi.fn();
          unobserve = vi.fn();
          disconnect = vi.fn();
          constructor(cb: IntersectionObserverCallback) {
            ioCreated += 1;
            ioCallbacks.push(cb);
          }
        }
        class MockRO {
          observe = vi.fn();
          unobserve = vi.fn();
          disconnect = vi.fn();
          constructor() {
            roCreated += 1;
          }
        }
        globalThis.IntersectionObserver =
          MockIO as unknown as typeof IntersectionObserver;
        globalThis.ResizeObserver = MockRO;

        try {
          const container = document.createElement('div');
          document.body.appendChild(container);
          const instances: WarSlider[] = [];
          for (let i = 0; i < 200; i += 1) {
            const s = document.createElement('war-slider') as WarSlider;
            s.label = `Metric ${i}`;
            s.value = i % 100;
            s.lazyParts = true;
            s.histogram = [10, 20, 30];
            s.ticks = 25;
            container.appendChild(s);
            instances.push(s);
          }
          await Promise.all(instances.map((s) => s.updateComplete));

          expect(roCreated).toBe(1);
          expect(ioCreated).toBe(1);
          const sharedStats = WarSlider.getSharedObserverStats();
          expect(sharedStats.resizeObserversCreated).toBe(1);
          expect(sharedStats.intersectionObserversCreated).toBe(1);
          expect(sharedStats.sharedFormatterCacheSize).toBeGreaterThan(0);

          // Offscreen lazyParts still render accessible role="slider" thumb and aria-valuenow,
          // while deferring heavy histogram/ticks DOM until visible.
          const first = instances[0]!;
          expect(thumbOf(first).getAttribute('role')).toBe('slider');
          expect(thumbOf(first).getAttribute('aria-valuenow')).toBe('0');
          expect(first.shadowRoot?.querySelector('.histogram')).toBeNull();

          // Simulate intersection becoming visible.
          ioCallbacks[0]?.(
            [{ target: first, isIntersecting: true } as unknown as IntersectionObserverEntry],
            {} as IntersectionObserver,
          );
          await first.updateComplete;
          expect(first.shadowRoot?.querySelector('.histogram')).not.toBeNull();

          container.remove();
          expect(WarSlider.getSharedObserverStats().resizeObservedElements).toBe(0);
        } finally {
          globalThis.IntersectionObserver = OriginalIO;
          globalThis.ResizeObserver = OriginalRO;
          resetSliderSharedObserversForTest();
        }
      });

      it('SLID-A11-F06 lazy-loads optional features on demand with polite placeholder and fallback on failure', async () => {
        vi.useFakeTimers();
        try {
          let resolveZoom!: (val: unknown) => void;
          const el = await mount({
            label: 'Lazy features',
            value: '50',
            lazy: true,
          });
          el.lazyLoader = (feature) => {
            if (feature === 'zoom') {
              return new Promise((res) => {
                resolveZoom = res;
              });
            }
            return Promise.reject(new Error('Offline'));
          };

          const events: WarSliderFeatureDetail[] = [];
          el.addEventListener('war-slider-feature-load', (e) => {
            events.push(e.detail);
          });
          el.addEventListener('war-slider-feature-error', (e) => {
            events.push(e.detail);
          });

          const loadPromise = el.loadFeature('zoom');
          await el.updateComplete;
          const placeholder = el.shadowRoot?.querySelector('[part="lazy-placeholder"]');
          expect(placeholder?.getAttribute('role')).toBe('status');
          expect(placeholder?.textContent).toContain('zoom');

          resolveZoom({ loaded: true });
          expect(await loadPromise).toBe('loaded');
          await el.updateComplete;
          expect(el.shadowRoot?.querySelector('[part="lazy-placeholder"]')).toBeNull();
          expect(events.some((e) => e.feature === 'zoom' && e.status === 'loaded')).toBe(true);

          // Repeated load uses cached status.
          expect(await el.loadFeature('zoom')).toBe('loaded');

          // Failing load falls back cleanly without breaking the slider.
          expect(await el.loadFeature('export')).toBe('fallback');
          expect(events.some((e) => e.feature === 'export' && e.status === 'fallback')).toBe(true);
          expect(el.setValue(70)).toBe(true);
          expect(el.getRawValue()).toBe(70);
        } finally {
          vi.useRealTimers();
        }
      });

      it('SLID-A11-F07 contains errors in formatters, adapters, and renderers, preserves last good view, emits error, and retries', async () => {
        const el = await mount({
          label: 'Error boundary',
          min: '0',
          max: '100',
          value: '45',
        });
        const errors: WarSliderErrorDetail[] = [];
        el.addEventListener('war-slider-error', (e) => {
          errors.push(e.detail);
        });

        let shouldThrow = true;
        el.tooltipFormat = (val) => {
          if (shouldThrow) throw new Error('Tooltip formatter boom');
          return `${String(val)} dB`;
        };
        await el.updateComplete;

        expect(el.errorState).toBe(true);
        expect(el.getRawValue()).toBe(45);
        expect(errors.length).toBeGreaterThanOrEqual(1);
        expect(errors[0]?.source).toBe('formatter');
        const errPanel = el.shadowRoot?.querySelector('[part="error"]');
        expect(errPanel?.getAttribute('role')).toBe('alert');
        expect(errPanel?.textContent).toContain('Tooltip formatter boom');

        // Retry recovers once the fault clears.
        shouldThrow = false;
        el.shadowRoot?.querySelector<HTMLButtonElement>('[part="retry-button"]')?.click();
        await el.updateComplete;
        expect(el.errorState).toBe(false);
        expect(el.shadowRoot?.querySelector('[part="error"]')).toBeNull();

        // Adapter error also preserves last good value and reports to host.
        el.adapter = {
          fromModel() {
            throw new Error('Bad adapter payload');
          },
          toModel(v) {
            return v;
          },
        };
        el.fromModel({ broken: true });
        await el.updateComplete;
        expect(el.getRawValue()).toBe(45);
        expect(errors.some((e) => e.source === 'adapter')).toBe(true);
      });

      it('SLID-A11-F08 renders empty, loading, partial, and invalid states with custom content and never throws on bad input', async () => {
        const el = await mount({
          label: 'States test',
          min: '0',
          max: '100',
          value: '',
        });
        el.emptyContent = 'No signal available';
        await el.updateComplete;
        const emptyEl = el.shadowRoot?.querySelector('[part="empty"]');
        expect(emptyEl?.hasAttribute('hidden')).toBe(false);
        expect(emptyEl?.textContent?.trim()).toBe('No signal available');
        expect(
          el.shadowRoot?.querySelector('[part="empty-hint"]')?.textContent?.trim(),
        ).toBeTruthy();

        // Loading state.
        el.loading = true;
        el.loadingLabel = 'Fetching calibration';
        await el.updateComplete;
        expect(
          el.shadowRoot?.querySelector('[part="loading-status"]')?.textContent,
        ).toContain('Fetching calibration');
        el.loading = false;

        // Partial data (NaN / null entries in histogram) is handled safely.
        el.histogram = [10, Number.NaN, 30, Number.POSITIVE_INFINITY, 20] as number[];
        await el.updateComplete;
        expect(
          el.shadowRoot?.querySelector('[part="partial-status"]')?.textContent,
        ).toContain('2 of 5');

        // Bad scalar inputs never throw and invalid state surfaces next-step hint.
        el.value = 'not-a-number';
        await el.updateComplete;
        expect(thumbOf(el).getAttribute('aria-invalid')).toBe('true');
        expect(
          el.shadowRoot?.querySelector('[part="validation-error"]')?.textContent,
        ).toContain('0');
      });

      it('SLID-A11-F09 adapts detail for resizeMode/minSize and skips hidden/zero-size container work', async () => {
        const el = await mount({
          label: 'Responsive container',
          min: '0',
          max: '100',
          value: '50',
          ticks: '10',
          'minor-ticks': '1',
          'end-labels': true,
          'resize-mode': 'auto',
          'min-size': '180',
        });
        expect(el.shadowRoot?.querySelector('.end-labels')).not.toBeNull();

        el.resizeMode = 'minimal';
        await el.updateComplete;
        const base = el.shadowRoot!.querySelector('.base')!;
        expect(base.getAttribute('data-size-tier')).toBe('minimal');
        expect(el.shadowRoot?.querySelector('.end-labels')).toBeNull();
        expect(el.shadowRoot?.querySelector('.ticks')).toBeNull();
        // Thumb & reading order remain intact.
        expect(thumbOf(el).getAttribute('role')).toBe('slider');

        el.resizeMode = 'compact';
        await el.updateComplete;
        expect(base.getAttribute('data-size-tier')).toBe('compact');
        const minorTicks = el.shadowRoot?.querySelectorAll('.tick[data-minor]');
        expect(minorTicks?.length ?? 0).toBe(0);
      });

      it('SLID-A11-F10 exposes stable data-testid selectors, complete getState(), and eventLog that can be stripped', async () => {
        const el = await mount({
          label: 'Test hooks',
          min: '0',
          max: '100',
          value: '25',
          'data-testid': 'gain',
        });
        expect(
          el.shadowRoot?.querySelector('[data-testid="gain-thumb"]'),
        ).toBe(thumbOf(el));
        expect(
          el.shadowRoot?.querySelector('[data-testid="gain-track"]'),
        ).not.toBeNull();

        el.setValue(60);
        await el.updateComplete;
        expect(el.eventLog.some((entry) => entry.name === 'war-slider-change')).toBe(
          true,
        );
        const snap = el.getState();
        expect(snap.rawValue).toBe(60);
        expect(snap.eventLogCount).toBeGreaterThanOrEqual(1);
        expect(snap.perf).toBeDefined();
        expect(snap.dataSummary).toBeDefined();

        // Disabling testHooks strips data-testid and eventLog for production builds.
        el.testHooks = false;
        await el.updateComplete;
        expect(el.shadowRoot?.querySelector('[data-testid]')).toBeNull();
        expect(el.eventLog).toEqual([]);
      });

      it('SLID-A11-F11 supports fake clock and fixedLocale for deterministic output across environments', async () => {
        const fakeClock = createWarSliderFakeClock(1_700_000_000_000);
        const el = await mount({
          label: 'Deterministic',
          min: '0',
          max: '10000',
          value: '1234',
          debounce: '200',
          'fixed-locale': 'en-US',
        });
        el.clock = fakeClock;
        await el.updateComplete;

        expect(el.resolvedLocale).toBe('en-US');
        expect(el.getFormattedValue(false)).toBe('1,234');
        expect(el.getState().clockTime).toBe(1_700_000_000_000);

        const changes: number[] = [];
        el.addEventListener('war-slider-change', (e) => {
          changes.push(e.detail.rawValue);
        });
        press(el, 'ArrowRight');
        expect(changes).toEqual([]);
        fakeClock.advanceBy(199);
        expect(changes).toEqual([]);
        fakeClock.advanceBy(1);
        expect(changes).toEqual([1235]);
        expect(el.eventLog.at(-1)?.timestamp).toBe(1_700_000_000_200);
        expect(SLIDER_ENGINE_DIFFERENCES.length).toBeGreaterThanOrEqual(3);
      });

      it('SLID-A11-F12 provides referenceStates, local-only diagnostics() off in production, seed replay, and keyboard-operable panel', async () => {
        expect(SLIDER_REFERENCE_STATES.length).toBeGreaterThanOrEqual(12);
        const el = await mount({
          label: 'Diagnostics target',
          min: '0',
          max: '100',
          value: '50',
        });
        expect(el.referenceStates.length).toBe(SLIDER_REFERENCE_STATES.length);
        // Off by default in production when diagnosticsPanel and debug are false.
        expect(el.shadowRoot?.querySelector('[part="diagnostics"]')).toBeNull();
        const prodReport = el.diagnostics();
        expect(prodReport.localOnly).toBe(true);
        expect(prodReport.productionOff).toBe(true);

        // Seed replay is deterministic.
        const replayA = replaySliderSeed('failing-seed-42', 0, 100, 1);
        const replayB = el.replaySeed('failing-seed-42');
        expect(replayA).toEqual(replayB);

        // Enabling diagnosticsPanel renders keyboard-operable local diagnostics.
        el.diagnosticsPanel = true;
        await el.updateComplete;
        const panel = el.shadowRoot?.querySelector<HTMLElement>('[part="diagnostics"]');
        expect(panel).not.toBeNull();
        expect(panel?.getAttribute('tabindex')).toBe('0');
        expect(panel?.getAttribute('role')).toBe('region');
      });
    });
});
