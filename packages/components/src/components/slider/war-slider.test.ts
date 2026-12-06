import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  WarSlider,
  registerWarSlider,
  type WarSliderClampDetail,
  type WarSliderEventDetail,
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
