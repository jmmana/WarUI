import type { MonthYearPickerHost } from './month-year-picker-host.js';
import type { GridCellItem } from './month-year-picker-types.js';
import type {
  WarMonthYearPickerConstraintCallbackContext,
  WarMonthYearPickerTemplateResult,
} from './exports.js';
import { formatLocaleMonth } from './month-year-picker-views.js';
import {
  MYP_DEFAULT_REASON_PRECEDENCE,
  mypFormatAvailabilitySummary,
  mypResolveReasonPrecedence,
  type WarMonthYearPickerConstraintSource,
} from './month-year-picker-constraints.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';

/** Formats the default reason of a month blocked without a reason of its own. */
export function formatBlockedReason(
  host: MonthYearPickerHost,
  year: number,
  month: number,
): string {
  const own = host.disabledReason;
  const text = typeof own === 'function' ? own({ year, month }) : own;
  return text || (host.localeText?.unavailable ?? 'Unavailable');
}

/** Formats the reason of a bound that comes from a linked field. */
export function formatLinkedReason(
  host: MonthYearPickerHost,
  side: 'before' | 'after',
  label: string,
  bound: { year: number; month: number },
): string {
  const template =
    side === 'before'
      ? (host.localeText?.beforeLinked ?? 'Must be on or after {label} ({period})')
      : (host.localeText?.afterLinked ?? 'Must be on or before {label} ({period})');
  const month = formatLocaleMonth(bound.year, bound.month, host.locale, 'short');
  return template.replace('{label}', label).replace('{period}', `${month} ${bound.year}`);
}

/** What a cell shows and describes: `renderReason`, or every reason in precedence order. */
export function formatCellReason(
  host: MonthYearPickerHost,
  cell: GridCellItem,
): string | WarMonthYearPickerTemplateResult {
  const state = cell.periodState;
  if (!state || !state.reasons.length) return cell.reasonText ?? '';
  const year = cell.value.year ?? host.viewYear;
  if (host.renderReason) {
    return host.renderReason(state, { year, month: cell.value.month });
  }
  const texts = state.reasons.map((reason) => reason.text).filter(Boolean);
  const word = host.localeText?.readOnly ?? 'Read-only';
  // Read-only is said even when the period has a reason of its own.
  if (cell.readOnly && !texts.some((text) => text.toLowerCase().includes(word.toLowerCase()))) {
    texts.unshift(word);
  }
  return texts.join('. ');
}

interface SeenResults {
  inputs: unknown[];
  results: Map<string, boolean>;
}

const seen = new WeakMap<MonthYearPickerHost, SeenResults>();

/**
 * In development, warns when `isMonthDisabled` answers differently for the same
 * month while the callback, its context and the limits are unchanged.
 */
export function isRepeatableResult(
  host: MonthYearPickerHost,
  context: WarMonthYearPickerConstraintCallbackContext,
  key: string,
  disabled: boolean,
): boolean {
  if (!isDevMode()) return true;
  const inputs = [host.isMonthDisabled, host.constraintKey, context.constraintContext, context.view, context.min, context.max];
  let entry = seen.get(host);
  if (!entry || entry.inputs.some((input, index) => input !== inputs[index])) {
    seen.set(host, (entry = { inputs, results: new Map() }));
  }
  const before = entry.results.get(key);
  entry.results.set(key, disabled);
  if (before === undefined || before === disabled) return true;
  devWarn(
    'war-month-year-picker',
    `isMonthDisabled answered differently for ${key}; change constraintKey when its data changes.`,
  );
  return false;
}

const dismissers = new WeakMap<MonthYearPickerHost, (event: KeyboardEvent) => void>();

/** Lets Escape close the reason tooltip wherever the focus is, while one is shown. */
export function syncReasonDismiss(host: MonthYearPickerHost): void {
  const current = dismissers.get(host);
  if (!host._activeReasonText || current) return;
  const dismiss = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' && host.isConnected && host._activeReasonText) return;
    host._activeReasonText = '';
    host._activeReasonId = '';
    dismissers.delete(host);
    document.removeEventListener('keydown', dismiss);
  };
  dismissers.set(host, dismiss);
  document.addEventListener('keydown', dismiss);
}

const warnedKeys = new Set<string>();

/** The reason order in force; an unknown key is warned about once and ignored. */
export function getReasonOrder(host: MonthYearPickerHost): WarMonthYearPickerConstraintSource[] {
  const known = host.reasonPrecedence?.filter((key) => {
    if (MYP_DEFAULT_REASON_PRECEDENCE.includes(key)) return true;
    if (!warnedKeys.has(String(key))) {
      warnedKeys.add(String(key));
      console.warn(`[war-month-year-picker] Unknown reasonPrecedence key "${String(key)}"; ignoring.`);
    }
    return false;
  });
  return mypResolveReasonPrecedence(known);
}

/** Formats the availability summary, with the plural form of the locale when one is given. */
export function formatSummary(
  host: MonthYearPickerHost,
  year: number,
  available: number,
  total: number,
): string {
  const text = host.localeText;
  const forms = text?.availabilitySummaryForms;
  const form = forms?.[new Intl.PluralRules(host.locale || 'en').select(available)];
  return mypFormatAvailabilitySummary(
    year,
    available,
    total,
    form ? { ...text, availabilitySummary: form } : text,
  );
}
