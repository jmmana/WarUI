import type { DateTimePickerHost } from './date-time-picker-host.js';
import { html, nothing } from 'lit';
import type { WarDayMeta } from './range-annotations.js';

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
