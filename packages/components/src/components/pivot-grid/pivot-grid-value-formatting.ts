import { formatCellText } from './pivot-aggregators.js';
import { formatFull, formatNumber, matchingOverride } from './pivot-format.js';
import type { WarPivotGridCellContext, WarPivotGridCellKind, WarPivotGridNumberFormat } from './pivot-format.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import { headerColumns } from './pivot-view.js';

/** Executes headerCaptions for WarPivotGrid. */
export function handleHeaderCaptions(host: PivotGridHost): string[] {
  const o = host.viewOptions();
  const K = headerColumns(o);
  const caps: string[][] = Array.from({ length: K }, () => []);
  host.rows.forEach((f, i) => {
    const col = Math.min(K - 1, host.columnIndexOf(i));
    caps[col]?.push(host.fieldHeaderCaptions?.[f] ?? f);
  });
  return caps.map((c, i) =>
    K === 1 && host.compactHeaderCaption !== undefined
      ? host.compactHeaderCaption
      : c.join(' / ') || (i === 0 ? host.rows.join(' / ') : ''),
  );
}

/** Executes formatFor for WarPivotGrid. */
export function formatFor(host: PivotGridHost, vi: number, kind: WarPivotGridCellKind, ctx?: WarPivotGridCellContext,): WarPivotGridNumberFormat | undefined {
  const d = host.values[vi];
  if (ctx && host.formatOverrides.length) {
    const o = matchingOverride(host.formatOverrides, ctx);
    if (o) return { ...d?.format, ...o.format };
  }
  if (kind === 'grandTotal' && d?.grandTotalFormat) return d.grandTotalFormat;
  if (kind !== 'value' && d?.totalFormat) return d.totalFormat;
  return d?.format ?? host.defaultFormat;
}

/** Executes formatValue for WarPivotGrid. */
export function formatValue(host: PivotGridHost, fieldId: string, raw: unknown, kind: WarPivotGridCellKind = 'value',): string {
  const vi = Math.max(
    0,
    host.values.findIndex((v) => (v.id ?? v.field) === fieldId),
  );
  return host.fmt(raw, vi, kind);
}

/** Formats an empty value according to the empty-cell display options. */
function formatEmptyValue(host: PivotGridHost, vi: number, kind: WarPivotGridCellKind, ctx?: WarPivotGridCellContext, state?: string): string {
  const ed = host.values[vi]?.emptyCellDisplay ?? host.emptyCellDisplay;
  if (state === 'no-data' && ed?.noData !== undefined) {
    if (ed.noData !== 'zero') return ed.noData;
    return host.fmt(0, vi, kind, ctx);
  }
  return ed?.nullValue ?? host.emptyCellText;
}

/** Formats a finite number using the format, percent mode or default. */
function formatNumeric(host: PivotGridHost, v: number, vi: number, kind: WarPivotGridCellKind, ctx?: WarPivotGridCellContext): string {
  const cfg = host.values[vi]?.showValuesAs;
  const decimals = cfg?.format?.decimals;
  const mode = cfg?.mode ?? 'none';
  const warn = (m: string) => host.warn(m);
  const loc = host.locale;
  const base = host.formatFor(vi, kind, ctx);
  if (mode.startsWith('percent') && mode !== 'none')
    return (
      formatNumber(
        v,
        {
          style: 'percent',
          maximumFractionDigits: decimals ?? 1,
          signDisplay:
            mode === 'percentDifferenceFrom' ? 'exceptZero' : 'auto',
          locale: base?.locale,
        },
        loc,
        host.formatCache,
        warn,
      ) ?? ''
    );
  if (base)
    return formatNumber(v, base, loc, host.formatCache, warn) ?? String(v);
  if (mode === 'differenceFrom')
    return new Intl.NumberFormat(loc, {
      maximumFractionDigits: decimals ?? 2,
      signDisplay: 'exceptZero',
    }).format(v);
  if (mode === 'index') return v.toFixed(decimals ?? 2);
  return new Intl.NumberFormat(loc, {
    maximumFractionDigits: decimals ?? 2,
  }).format(v);
}

/** Executes fmt for WarPivotGrid. */
export function handleFmt(host: PivotGridHost, v: unknown, vi = 0, kind: WarPivotGridCellKind = 'value', ctx?: WarPivotGridCellContext, state?: string,): string {
  if (
    v === null ||
    v === undefined ||
    (typeof v === 'number' && Number.isNaN(v))
  )
    return formatEmptyValue(host, vi, kind, ctx, state);
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) return String(v);
    return formatNumeric(host, v, vi, kind, ctx);
  }
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return formatCellText(v);
}

/** Executes sheetFormat for WarPivotGrid. */
export function handleSheetFormat(host: PivotGridHost, vi: number): string {
  const d = host.values[vi];
  const map = host.exportOptions?.formatMapping?.[d?.id ?? d?.field ?? ''];
  if (map) return map;
  const f = d?.format;
  const mode = d?.showValuesAs?.mode ?? 'none';
  if (mode.startsWith('percent')) return '0.0%';
  if (!f) return 'General';
  const digits = '0'.repeat(
    f.minimumFractionDigits ??
      f.maximumFractionDigits ??
      (f.style === 'currency' ? 2 : 0),
  );
  const body = `#,##0${digits ? `.${digits}` : ''}`;
  if (f.style === 'percent') return `0${digits ? `.${digits}` : ''}%`;
  if (f.style === 'currency')
    return `[$${(f.currency ?? 'USD').toUpperCase()}] ${body}`;
  return body;
}

/** Executes fullText for WarPivotGrid. */
export function handleFullText(host: PivotGridHost, v: unknown, vi: number, kind: WarPivotGridCellKind,): string | undefined {
  const f = host.formatFor(vi, kind);
  if (!f || f.notation !== 'compact' || typeof v !== 'number')
    return undefined;
  return formatFull(
    v,
    { maximumFractionDigits: f.maximumFractionDigits ?? 2, ...f },
    host.locale,
    host.formatCache,
    (m) => host.warn(m),
  );
}

/** Executes isAccountingNegative for WarPivotGrid. */
export function isAccountingNegative(host: PivotGridHost, v: unknown, vi: number, kind: WarPivotGridCellKind, ctx: WarPivotGridCellContext,): boolean {
  const f = host.formatFor(vi, kind, ctx);
  return (
    f?.style === 'currency' &&
    f.currencySign === 'accounting' &&
    typeof v === 'number' &&
    v < 0
  );
}
