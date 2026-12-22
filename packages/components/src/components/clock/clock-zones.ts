import type { WarClockZone } from './clock-types.js';

/** Zones of the `zones` attribute: `"Asia/Tokyo, Europe/Paris"` or a JSON array. */
export function parseZones(text: string | null): (string | WarClockZone)[] {
  const source = text?.trim();
  if (!source) return [];
  if (!source.startsWith('['))
    return source
      .split(',')
      .map((zone) => zone.trim())
      .filter(Boolean);
  try {
    return JSON.parse(source) as WarClockZone[];
  } catch {
    return [];
  }
}
