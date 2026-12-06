import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  WarSlider,
  registerWarSlider,
  type WarSliderClampDetail,
  type WarSliderEventDetail,
  type WarSliderHoldDetail,
  type WarSliderSyncErrorDetail,
} from './war-slider.js';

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
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('dir');
  document.documentElement.removeAttribute('lang');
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
        inputs.push((e as CustomEvent<WarSliderEventDetail>).detail),
      );
      el.addEventListener('war-slider-change', (e) =>
        changes.push((e as CustomEvent<WarSliderEventDetail>).detail),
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
        clamps.push((e as CustomEvent<WarSliderClampDetail>).detail),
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
        changes.push((e as CustomEvent<WarSliderEventDetail>).detail),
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
        events.push((e as CustomEvent<WarSliderEventDetail>).detail),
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
          (e as CustomEvent<WarSliderEventDetail>).detail.rawValue,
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
        errors.push((e as CustomEvent<WarSliderSyncErrorDetail>).detail),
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
        changes.push((e as CustomEvent<WarSliderEventDetail>).detail),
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
        inputs.push((e as CustomEvent<WarSliderEventDetail>).detail.rawValue),
      );
      el.addEventListener('war-slider-change', (e) =>
        changes.push((e as CustomEvent<WarSliderEventDetail>).detail.rawValue),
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
        const detail = (e as CustomEvent<WarSliderEventDetail>).detail;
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
        cancels.push((e as CustomEvent<WarSliderHoldDetail>).detail),
      );
      el.addEventListener('war-slider-hold-complete', (e) =>
        completes.push((e as CustomEvent<WarSliderHoldDetail>).detail),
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
});
