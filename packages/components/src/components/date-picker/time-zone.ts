import {
  instantToWall,
  isValidZone,
  resolveZone,
  wallParts,
} from '@warlockcode/warui-core/datetime/zone';
import { devWarn } from '../../base/dev-warn.js';
import type { WarDatePicker } from './war-date-picker.js';

/** `timeZone`, or the zone of the system when there is none or it is unknown. */
export function getZone(host: WarDatePicker): string {
  const asked = host.timeZone;
  if (!asked || isValidZone(resolveZone(asked))) return resolveZone(asked);
  devWarn('war-date-picker', `unknown time zone ${asked}`);
  return resolveZone(undefined);
}

/** A date whose local fields read the clock of the picker's zone, now. */
export function getClock(host: WarDatePicker): Date {
  const now = host.getNow?.() ?? new Date();
  if (!host.timeZone) return new Date(now.getTime());
  const p = wallParts(instantToWall(now.getTime(), getZone(host)));
  return new Date(
    p.year,
    p.month - 1,
    p.day,
    p.hour,
    p.minute,
    p.second,
    p.millisecond,
  );
}

/** A moment as wall time of the picker's zone; text without `Z` or offset is one already. */
export function getWallText(host: WarDatePicker, moment: string): string {
  if (!/T.*(Z|[+-]\d\d:?\d\d)$/.test(moment)) return moment;
  const at = Date.parse(moment);
  if (Number.isNaN(at)) return moment;
  return new Date(instantToWall(at, getZone(host))).toISOString().slice(0, 19);
}
