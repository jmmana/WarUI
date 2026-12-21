
import { clamp } from '../../base/variants.js';
import { MAX_OFFSET_PX, MAX_OFFSET_PERCENT, MAX_COUNT, STORAGE_PREFIX, MAX_KEY_LENGTH, UNSAFE_HREF } from './badge-constants.js';
import { type WarBadgePlacement, type Box } from './badge-types.js';

/** Returns the URL when it is safe to navigate to, otherwise `undefined`. */
export function resolveSafeHref(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  // Browsers ignore tabs, newlines and control characters inside a scheme.
  const compact = text.replace(/[\u0000-\u0020]/g, '');
  if (!text || UNSAFE_HREF.test(compact)) return undefined;
  return text;
}

/** Returns the storage key of a persist key, or undefined when it is empty. */
export function resolveStorageKey(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const key = value.trim();
  return key && key.length <= MAX_KEY_LENGTH ? STORAGE_PREFIX + key : undefined;
}

/** Returns the local storage, or undefined when it is not available. */
export function getStorage(): Storage | undefined {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined; // Private mode or blocked storage: persistence is optional.
  }
}

/** Reads the persisted "seen" total; unknown schemas are discarded. */
export function loadSeen(key: unknown): number {
  const name = resolveStorageKey(key);
  if (!name) return 0;
  try {
    const raw = getStorage()?.getItem(name);
    if (raw == null) return 0;
    const data: unknown = JSON.parse(raw);
    const seen = (data as { v?: unknown; seen?: unknown } | null)?.seen;
    if (
      (data as { v?: unknown } | null)?.v === 1 &&
      typeof seen === 'number' &&
      Number.isFinite(seen) &&
      seen >= 0
    )
      return Math.min(Math.floor(seen), MAX_COUNT);
    getStorage()?.removeItem(name);
  } catch {
    // Corrupt or inaccessible storage is treated as "nothing seen".
  }
  return 0;
}

/** Persists the seen total under the key; undefined removes it. */
export function setSeen(key: unknown, seen: number | undefined): void {
  const name = resolveStorageKey(key);
  if (!name) return;
  try {
    if (seen === undefined) getStorage()?.removeItem(name);
    else getStorage()?.setItem(name, JSON.stringify({ v: 1, seen }));
  } catch {
    // Quota or private mode: the badge keeps working without persistence.
  }
}

/**
 * Validates an anchor offset: a finite number (pixels) or a number with a `px`
 * or `%` unit. Pixels are limited to ±1000 and percentages to ±200. Returns the
 * normalised CSS length, or `undefined` for anything else.
 */
export function parseOffset(value: unknown): string | undefined {
  const text = typeof value === 'number' ? String(value) : value;
  if (typeof text !== 'string') return undefined;
  const match = /^\s*(-?\d+(?:\.\d+)?)(px|%)?\s*$/.exec(text);
  if (!match) return undefined;
  const unit = match[2] ?? 'px';
  const limit = unit === '%' ? MAX_OFFSET_PERCENT : MAX_OFFSET_PX;
  return `${clamp(Number(match[1]), -limit, limit)}${unit}`;
}

/**
 * Auto-flip rule: a badge overhangs its anchor corner by half its size. When
 * that overhang would leave the viewport on an axis, the badge moves inside the
 * host on that axis. Returns which axes flip.
 */
export function computeFlipAxes(
  anchor: Box,
  size: { width: number; height: number },
  viewport: { width: number; height: number },
  placement: WarBadgePlacement,
  rtl: boolean,
): { x: boolean; y: boolean } {
  const physicalRight = placement.endsWith('end') !== rtl;
  const x = physicalRight
    ? anchor.right + size.width / 2 > viewport.width
    : anchor.left - size.width / 2 < 0;
  const y = placement.startsWith('top')
    ? anchor.top - size.height / 2 < 0
    : anchor.bottom + size.height / 2 > viewport.height;
  return { x, y };
}
