import type { WarSliderZone, NormalizedSliderZone, WarSliderZoneTone, WarSliderMarker, NormalizedSliderMarker, WarSliderMarkerKind } from './slider-option-types.js';

/** Normalizes threshold zones, clamping to `[min, max]` and sorting by start value. */
export function normalizeZones(
  zones: ReadonlyArray<WarSliderZone> | null | undefined,
  parseInput: (input: number | string | Date) => number | null,
  min: number,
  max: number,
): NormalizedSliderZone[] {
  if (!Array.isArray(zones) || zones.length === 0 || max <= min) return [];
  const validTones = new Set<WarSliderZoneTone>([
    'neutral',
    'info',
    'success',
    'warning',
    'danger',
  ]);
  const out: NormalizedSliderZone[] = [];
  for (const item of zones as readonly WarSliderZone[]) {
    if (!item || typeof item !== 'object') continue;
    const rawFrom = parseInput(item.from);
    const rawTo = parseInput(item.to);
    if (rawFrom === null || rawTo === null) continue;
    const lo = Math.min(rawFrom, rawTo);
    const hi = Math.max(rawFrom, rawTo);
    const clampedFrom = Math.min(max, Math.max(min, lo));
    const clampedTo = Math.min(max, Math.max(min, hi));
    if (clampedTo <= clampedFrom) continue;
    const tone: WarSliderZoneTone =
      item.tone && validTones.has(item.tone) ? item.tone : 'neutral';
    out.push({
      from: clampedFrom,
      to: clampedTo,
      label: typeof item.label === 'string' ? item.label : '',
      tone,
    });
  }
  out.sort((a, b) => a.from - b.from || a.to - b.to);
  return out;
}


/** Returns the zone containing `rawValue`, or `null` if none match. */
export function findActiveZone(
  rawValue: number,
  zones: readonly NormalizedSliderZone[],
): NormalizedSliderZone | null {
  let match: NormalizedSliderZone | null = null;
  for (const z of zones) {
    if (rawValue >= z.from && rawValue <= z.to) {
      match = z;
    }
  }
  return match;
}


/** Normalizes reference markers within `[min, max]`. */
export function normalizeMarkers(
  markers: ReadonlyArray<WarSliderMarker> | null | undefined,
  parseInput: (input: number | string | Date) => number | null,
  min: number,
  max: number,
): NormalizedSliderMarker[] {
  if (!Array.isArray(markers) || markers.length === 0) return [];
  const out: NormalizedSliderMarker[] = [];
  for (const item of markers as readonly WarSliderMarker[]) {
    if (!item || typeof item !== 'object') continue;
    const raw = parseInput(item.value);
    if (raw === null || !Number.isFinite(raw)) continue;
    if (raw < min || raw > max) continue;
    const kind: WarSliderMarkerKind =
      item.kind === 'default' ||
      item.kind === 'recommended' ||
      item.kind === 'reference'
        ? item.kind
        : 'reference';
    out.push({
      rawValue: raw,
      label: typeof item.label === 'string' ? item.label : '',
      snap: Boolean(item.snap),
      kind,
    });
  }
  out.sort((a, b) => a.rawValue - b.rawValue);
  return out;
}


/** Normalizes histogram bins into 0..1 heights with peak index metadata. */
export function normalizeHistogram(
  data: ReadonlyArray<number> | null | undefined,
): { heights: number[]; maxVal: number; peakIndex: number } {
  if (!Array.isArray(data) || data.length === 0) {
    return { heights: [], maxVal: 0, peakIndex: -1 };
  }
  const clean = (data as readonly number[]).map((n) =>
    Number.isFinite(n) && n > 0 ? n : 0,
  );
  let maxVal = 0;
  let peakIndex = 0;
  for (let i = 0; i < clean.length; i += 1) {
    if (clean[i]! > maxVal) {
      maxVal = clean[i]!;
      peakIndex = i;
    }
  }
  const heights = clean.map((v) => (maxVal > 0 ? v / maxVal : 0));
  return { heights, maxVal, peakIndex };
}
