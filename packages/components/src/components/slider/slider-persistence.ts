import { handleEnqueueAnnouncement } from './slider-announce.js';
import { syncValidity } from './slider-validation.js';
import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { formatExternalValue } from './slider-value.js';
import type { WarSliderStats } from './slider-model.js';
import type { WarSliderRestoreDetail, WarSliderInteractionDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';
import { syncReconcileFromRaw } from './slider-change.js';

/** Executes getPersistStorageArea for the slider. */
export function getPersistStorageArea(host: SliderHost): Storage | null {
  if (!host.persistKey.trim() || host.persistStorage === 'none') return null;
  try {
    const area =
      host.persistStorage === 'session'
        ? globalThis.sessionStorage
        : globalThis.localStorage;
    return area ?? null;
  } catch {
    return null;
  }
}

/** Executes persistCurrentValue for the slider. */
export function syncPersistedValue(host: SliderHost): void {
  const key = host.persistKey.trim();
  const area = getPersistStorageArea(host);
  if (!key || !area) return;
  try {
    const now = Date.now();
    const ttl =
      host.persistTtl !== null &&
      Number.isFinite(host.persistTtl) &&
      host.persistTtl > 0
        ? host.persistTtl
        : null;
    const payload = {
      v: Number.isFinite(host.persistVersion) ? host.persistVersion : 1,
      raw: host.internalRaw,
      value:
        host.getValue() instanceof Date
          ? (host.getValue() as Date).toISOString()
          : host.getValue(),
      savedAt: now,
      expiresAt: ttl !== null ? now + ttl : null,
    };
    area.setItem(key, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or disabled-storage errors.
  }
}

/** Executes restorePersistedValue for the slider. */
export function loadPersistedValue(host: SliderHost): boolean {
  const key = host.persistKey.trim();
  const area = getPersistStorageArea(host);
  if (!key || !area) return false;
  try {
    const rawJson = area.getItem(key);
    if (!rawJson) return false;
    const parsed = JSON.parse(rawJson) as {
      v?: number;
      raw?: number;
      value?: number | string;
      savedAt?: number;
      expiresAt?: number | null;
    };
    const expectedVersion = Number.isFinite(host.persistVersion)
      ? host.persistVersion
      : 1;
    if (parsed.v !== expectedVersion) {
      area.removeItem(key);
      return false;
    }
    if (
      typeof parsed.expiresAt === 'number' &&
      Date.now() > parsed.expiresAt
    ) {
      area.removeItem(key);
      return false;
    }
    const candidate = resolvePersistedRaw(host, parsed);
    if (candidate === null) return false;

    applyRestoredRaw(host, candidate);

    const savedAt = typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now();
    emitRestoreNotice(host, key, savedAt);
    return true;
  } catch {
    return false;
  }
}

/** Resolves the raw candidate stored in a persisted payload. */
function resolvePersistedRaw(host: SliderHost, parsed: { v?: number; raw?: number; value?: number | string; savedAt?: number; expiresAt?: number | null; }) {
  const candidate =
      typeof parsed.raw === 'number' && Number.isFinite(parsed.raw)
        ? parsed.raw
        : parsed.value !== undefined
          ? host.parseExternalInput(parsed.value)?.raw ?? null
          : null;
  return candidate;
}

/** Applies a restored raw value to the slider state. */
function applyRestoredRaw(host: SliderHost, candidate: number) {
  host.hasExplicitValue = true;
    syncReconcileFromRaw(host, candidate, false);
    host.value = formatExternalValue(host, host.internalRaw);
    syncFormValue(host);
    syncValidity(host);
    syncHostAttrs(host);
    host.requestUpdate();
}

/** Emits the restore event and the announcement after a persisted value was applied. */
function emitRestoreNotice(host: SliderHost, key: string, savedAt: number) {
  host.dispatchEvent(
      new CustomEvent<WarSliderRestoreDetail>('war-slider-restore', {
        detail: {
          key,
          value: host.getValue(),
          rawValue: host.internalRaw,
          savedAt,
        },
        bubbles: true,
        composed: true,
      }),
    );
    if (host.isConnected && host.restoredPersistKey !== key) {
      host.restoredPersistKey = key;
      handleEnqueueAnnouncement(host, 
        'status',
        host.getMessage('sliderRestored', {
          value: host.getFormattedValue(true),
        }),
      );
    }
}

/** Executes clearPersistedValue for the slider. */
export function handleClearPersistedValue(host: SliderHost): void {
  const key = host.persistKey.trim();
  const area = getPersistStorageArea(host);
  if (!key || !area) return;
  try {
    area.removeItem(key);
  } catch {
    // Ignore storage errors.
  }
  if (host.restoredPersistKey === key) {
    host.restoredPersistKey = '';
  }
}

/** Executes recordInteraction for the slider. */
export function updateInteractionStats(host: SliderHost, type: WarSliderInteractionDetail['type'], value: number | string | Date, rawValue: number, previousValue: number | string | Date, delta: number,): void {
  if (host.disabled) return;
  const now = Date.now();
  host.stats.interactions += 1;
  if (type === 'drag' || type === 'track' || type === 'hold') {
    host.stats.drags += 1;
  } else if (type === 'keyboard') {
    host.stats.keyPresses += 1;
  } else if (type === 'wheel') {
    host.stats.wheelSteps += 1;
  } else if (type === 'button') {
    host.stats.buttonClicks += 1;
  } else if (type === 'preset') {
    host.stats.presetSelections += 1;
  } else if (type === 'reset') {
    host.stats.resets += 1;
  }
  host.stats.minValue =
    host.stats.minValue === null
      ? rawValue
      : Math.min(host.stats.minValue, rawValue);
  host.stats.maxValue =
    host.stats.maxValue === null
      ? rawValue
      : Math.max(host.stats.maxValue, rawValue);
  host.stats.lastValue = rawValue;
  host.stats.lastInteractionAt = now;

  host.dispatchEvent(
    new CustomEvent<WarSliderInteractionDetail>('war-slider-interaction', {
      detail: {
        type,
        value,
        rawValue,
        previousValue,
        delta,
        timestamp: now,
      },
      bubbles: true,
      composed: true,
    }),
  );
}

/** Executes getStats for the slider. */
export function getStats(host: SliderHost): WarSliderStats {
  return { ...host.stats };
}

/** Executes resetStats for the slider. */
export function handleResetStats(host: SliderHost): void {
  host.stats = {
    interactions: 0,
    changes: 0,
    drags: 0,
    keyPresses: 0,
    wheelSteps: 0,
    buttonClicks: 0,
    presetSelections: 0,
    resets: 0,
    minValue: null,
    maxValue: null,
    lastValue: null,
    lastInteractionAt: null,
  };
}
