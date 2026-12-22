import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';

import type { WarDayMeta } from './range-annotations.js';

/** Executes holidayFor for WarDateTimePicker. */
export function handleHolidayFor(host: DateTimePickerHost, day: string): string | undefined {
  const year = Number(day.slice(0, 4));
  let table = host.holidays;
  if (!table && host.holidayProvider) {
    let cached = host.holidayCache.get(year);
    if (!cached) {
      cached = host.holidayProvider(year);
      host.holidayCache.set(year, cached);
    }
    table = cached;
  }
  return table?.[day];
}

/** Executes getDayMeta for WarDateTimePicker. */
export function getDayMeta(host: DateTimePickerHost, day: string): WarDayMeta | undefined {
  let meta: WarDayMeta | undefined = {
    ...host.dayMeta?.[day],
    ...host.loadedMeta.get(day),
  };
  if (host.dayMetaResolver) {
    const key = host.dayRenderKey?.(day);
    const hit = key === undefined ? undefined : host.resolved.get(day);
    if (hit && hit.key === key) meta = { ...meta, ...hit.meta };
    else {
      const fresh = host.dayMetaResolver(day);
      if (key !== undefined) host.resolved.set(day, { key, meta: fresh });
      meta = { ...meta, ...fresh };
    }
  }
  const holiday = handleHolidayFor(host, day);
  if (holiday) meta.holiday = meta.holiday ?? holiday;
  return Object.keys(meta).length ? meta : undefined;
}

/** Executes invalidateMeta for WarDateTimePicker. */
export function handleInvalidateMeta(host: DateTimePickerHost): void {
  host.loadedMeta.clear();
  host.metaMonths.clear();
  host.resolved.clear();
  host.holidayCache.clear();
  host.requestUpdate();
}

/** Executes loadMeta for WarDateTimePicker. */
export function loadMeta(host: DateTimePickerHost): void {
  const load = host.dayMetaLoader;
  if (!load || host.view !== 'day') return;
  const { year, month } = wallParts(host.cursor);
  const key = `${year}-${month}`;
  if (host.metaMonths.has(key)) return;
  host.metaMonths.add(key);
  host.metaAbort?.abort();
  const abort = (host.metaAbort = new AbortController());
  const pad = (n: number) => String(n).padStart(2, '0');
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  host.metaPending = true;
  host.requestUpdate();
  void Promise.resolve()
    .then(() =>
      load(
        {
          from: `${year}-${pad(month)}-01`,
          to: `${year}-${pad(month)}-${pad(last)}`,
        },
        abort.signal,
      ),
    )
    .then((data) => {
      if (abort.signal.aborted) return;
      for (const [d, m] of Object.entries(data)) host.loadedMeta.set(d, m);
    })
    .catch((error: unknown) => {
      host.metaMonths.delete(key);
      host.emit('meta-error', { year, month, error });
    })
    .finally(() => {
      if (abort.signal.aborted) return;
      host.metaPending = false;
      host.emit('meta-loaded', { year, month });
      host.requestUpdate();
    });
}
