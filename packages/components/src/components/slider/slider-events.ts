import { handleEnqueueAnnouncement } from './slider-announce.js';
import { getNormalizedZones } from './slider-scale-getters.js';
import { findActiveZone, type NormalizedSliderZone } from './slider-model.js';
import type { WarSliderEventDetail, WarSliderHoldDetail, WarSliderClampDetail, WarSliderZoneChangeDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';

/** Executes dispatchSliderEvent for the slider. */
export function emitSliderEvent(host: SliderHost, name: | 'war-slider-input-start' | 'war-slider-input' | 'war-slider-input-end' | 'war-slider-change', detail: WarSliderEventDetail,): boolean {
  return host.dispatchEvent(
    new CustomEvent<WarSliderEventDetail>(name, {
      detail,
      bubbles: true,
      composed: true,
      cancelable: name !== 'war-slider-input-end',
    }),
  );
}

/** Executes dispatchHoldEvent for the slider. */
export function emitHoldEvent(host: SliderHost, name: 'war-slider-hold-complete' | 'war-slider-hold-cancel', detail: WarSliderHoldDetail,): void {
  host.dispatchEvent(
    new CustomEvent<WarSliderHoldDetail>(name, {
      detail,
      bubbles: true,
      composed: true,
    }),
  );
}

/** Executes dispatchZoneChange for the slider. */
export function emitZoneChange(host: SliderHost, zone: NormalizedSliderZone | null, previousZone: NormalizedSliderZone | null, value: number | string | Date, rawValue: number,): void {
  host.dispatchEvent(
    new CustomEvent<WarSliderZoneChangeDetail>('war-slider-zone-change', {
      detail: { zone, previousZone, value, rawValue },
      bubbles: true,
      composed: true,
    }),
  );
}

/** Executes checkZoneTransition for the slider. */
export function handleZoneTransition(host: SliderHost, rawValue: number, externalValue: number | string | Date, userTriggered: boolean,): void {
  const zones = getNormalizedZones(host);
  if (zones.length === 0) {
    host.lastActiveZone = null;
    return;
  }
  const nextZone = findActiveZone(rawValue, zones);
  const prevZone = host.lastActiveZone;
  const same =
    prevZone === nextZone ||
    (prevZone !== null &&
      nextZone !== null &&
      prevZone.from === nextZone.from &&
      prevZone.to === nextZone.to &&
      prevZone.label === nextZone.label);
  if (same) return;

  host.lastActiveZone = nextZone;
  emitZoneChange(host, nextZone, prevZone, externalValue, rawValue);

  if (nextZone?.label && host.isConnected) {
    handleEnqueueAnnouncement(host, 
      'status',
      host.getMessage('sliderZoneEntered', { zone: nextZone.label }),
    );
  }
  if (userTriggered && host.haptics && nextZone) {
    try {
      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.vibrate === 'function'
      ) {
        navigator.vibrate(12);
      }
    } catch {
      // Ignore unsupported vibration APIs.
    }
  }
}

/** Executes dispatchClamp for the slider. */
export function emitClamp(host: SliderHost, attemptedValue: number, clampedValue: number, min: number, max: number, bound: 'min' | 'max',): void {
  host.dispatchEvent(
    new CustomEvent<WarSliderClampDetail>('war-slider-clamp', {
      detail: { attemptedValue, clampedValue, min, max, bound },
      bubbles: true,
      composed: true,
    }),
  );
}
