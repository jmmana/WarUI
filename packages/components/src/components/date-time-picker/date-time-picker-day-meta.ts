import { wallParts } from '@warlockcode/warui-core/datetime/zone';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { html, nothing } from 'lit';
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

/** Computes annotated for WarDateTimePicker. */
export function getAnnotated(host: DateTimePickerHost): boolean {
  return !!(
    host.dayMeta ||
    host.dayMetaResolver ||
    host.holidays ||
    host.holidayProvider ||
    host.dayMetaLoader
  );
}

/** Executes heatRange for WarDateTimePicker. */
export function handleHeatRange(host: DateTimePickerHost): { min: number; max: number } {
  const values = [
    ...Object.values(host.dayMeta ?? {}),
    ...host.loadedMeta.values(),
  ]
    .map((m) => m.value)
    .filter((v): v is number => typeof v === 'number');
  return { min: Math.min(...values, 0), max: Math.max(...values, 1) };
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

/** Executes showReason for WarDateTimePicker. */
export function handleShowReason(host: DateTimePickerHost, message: string | undefined): void {
  const node = host.renderRoot.querySelector('[part=reason]');
  if (node) node.textContent = message ?? '';
}

/** Executes showTip for WarDateTimePicker. */
export function handleShowTip(host: DateTimePickerHost, day: string | undefined): void {
  clearTimeout(host.tipTimer);
  host.tipAbort?.abort();
  if (!host.dayTooltip || !day) {
    if (host.tipDay) {
      host.tipDay = undefined;
      host.requestUpdate();
    }
    return;
  }
  host.tipTimer = setTimeout(() => {
    host.tipDay = day;
    host.requestUpdate();
    const load = host.tooltipLoader;
    if (!load || host.tipText.has(day)) return;
    const abort = (host.tipAbort = new AbortController());
    void load(day, abort.signal)
      .then((text) => {
        if (abort.signal.aborted) return;
        host.tipText.set(day, text);
        host.requestUpdate();
      })
      .catch(() => undefined);
  }, host.tooltipDelay ?? 300);
}

/** Executes annotations for WarDateTimePicker. */
export function handleAnnotations(host: DateTimePickerHost, day: string, meta: WarDayMeta | undefined) {
  if (!meta && host.tipDay !== day) return nothing;
  const dots = meta?.dots ?? [];
  const tip =
    host.tipDay === day
      ? host.tooltipTemplate
        ? host.tooltipTemplate(day, meta, host.tipText.get(day))
        : (host.tipText.get(day) ??
          meta?.tooltip ??
          (host.tooltipLoader ? '…' : ''))
      : nothing;
  return html`${
    dots.length
      ? html`<span part="day-dots" aria-hidden="true"
          >${dots.map((d) => html`<i part="day-dot" data-dot=${d}></i>`)}</span
        >`
      : nothing
  }${
    meta?.badge !== undefined
      ? html`<sup part="day-badge" aria-hidden="true">${meta.badge}</sup>`
      : nothing
  }${
    meta?.price
      ? html`<small part="day-price" aria-hidden="true">${meta.price}</small>`
      : nothing
  }${
    tip !== nothing && tip !== ''
      ? html`<span part="day-tooltip" role="tooltip" id=${`tip-${day}`}
          >${tip}</span
        >`
      : nothing
  }`;
}
