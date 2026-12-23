import type { ButtonGroupHost } from './button-group-host.js';
import {
  type WarButtonGroupOption,
  defaultFormatOptions,
  defaultSegmentedOptions,
  defaultRangeOptions,
  buildPagerItems,
  normalizeOptions,
  reconcileOptionButtons,
  resolveStorage,
  readPersistedChoice,
  clampPage,
  writePersistedChoice,
  resolveDateRange,
  type WarButtonGroupSplitItem,
} from './button-group-toolbar.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { serialize, effective, sameValue } from './group-selection.js';
import type { WarButtonGroup } from './war-button-group.js';
import { hasUserButtons, patternMessages } from './button-group-undo-repeat.js';
import { getVisibleButtons, computeSplitItems } from './button-group-layout-state.js';
import { getTrailing, applyMark } from './button-group-overflow-fit.js';
import { limits, buttonValue, getButtonValues } from './button-group-value-queries.js';
import { setSelection } from './button-group-selection-actions.js';
import { focusElement, emitInteraction } from './button-group-roving-keyboard.js';

/** Executes syncManagedOptions for WarButtonGroup. */
export function syncManagedOptions(host: ButtonGroupHost): void {
  const msgs = patternMessages(host);
  let rawOptions: readonly WarButtonGroupOption[] | undefined = host.options;
  let isPager = false;

  if (
    rawOptions === undefined &&
    host.pattern !== 'none' &&
    !hasUserButtons(host)
  ) {
    if (host.pattern === 'format') rawOptions = defaultFormatOptions(msgs);
    else if (host.pattern === 'segmented')
      rawOptions = defaultSegmentedOptions(msgs);
    else if (host.pattern === 'range') rawOptions = defaultRangeOptions(msgs);
    else if (host.pattern === 'pager') isPager = true;
  } else if (
    host.pattern === 'pager' &&
    rawOptions === undefined &&
    !hasUserButtons(host)
  ) {
    isPager = true;
  }

  applyMutatingOptions(host, isPager, msgs, rawOptions);
}
/** Applies mutating options for syncManagedOptions. */
function applyMutatingOptions(host: ButtonGroupHost, isPager: boolean, msgs: { bold: string; italic: string; underline: string; list: string; grid: string; pagerPrevious: string; pagerNext: string; pagerPage: (p: number, c: number) => string; rangeDay: string; rangeWeek: string; rangeMonth: string; rangeCustom: string; }, rawOptions: readonly WarButtonGroupOption[] | undefined) {
  host.mutatingOptions = true;
  try {
    if (isPager) {
      computePagerItems(host, msgs);
    } else if (rawOptions !== undefined) {
      const normalized = normalizeOptions(rawOptions, host.optionFields);
      for (const entry of normalized) {
        if (entry.duplicate) {
          devWarn(
            'war-button-group',
            `duplicate option value "${serialize(entry.value)}" in options.`,
            (host.constructor as unknown as typeof WarButtonGroup)
              .development || isDevMode()
          );
        }
      }
      reconcileOptionButtons(host, normalized, host.optionData);
    } else {
      for (const el of host.querySelectorAll(
        ':scope > war-button[data-war-group-option]'
      )) {
        el.remove();
      }
    }
    host.observer?.takeRecords();
  } finally {
    host.mutatingOptions = false;
  }
}

/** Computes pager items for syncManagedOptions. */
function computePagerItems(host: ButtonGroupHost, msgs: { bold: string; italic: string; underline: string; list: string; grid: string; pagerPrevious: string; pagerNext: string; pagerPage: (p: number, c: number) => string; rangeDay: string; rangeWeek: string; rangeMonth: string; rangeCustom: string; }) {
  const pagerItems = buildPagerItems(
    host.page,
    host.totalPages,
    host.siblingCount,
    msgs
  );
  const normalized = normalizeOptions(
    pagerItems.map((item, idx) => ({
      value: item.kind === 'page' ? item.page : `__${item.kind}_${idx}`,
      label: item.label,
      disabled: item.disabled,
      ariaCurrent: item.current ? 'page' : undefined,
      data: item,
    }))
  );
  const nodes = reconcileOptionButtons(host, normalized, host.optionData);
  nodes.forEach((node, idx) => {
    const item = pagerItems[idx]!;
    node.setAttribute('data-war-group-pager-nav', item.kind);
    if (item.page !== undefined) {
      node.setAttribute('data-war-group-page', String(item.page));
    } else {
      node.removeAttribute('data-war-group-page');
    }
    if (item.kind !== 'page' && item.kind !== 'ellipsis') {
      node.setAttribute('label', item.ariaLabel);
    } else if (item.kind === 'page') {
      node.setAttribute('label', item.ariaLabel);
    }
  });
}

/** Executes applyRestorePersisted for WarButtonGroup. */
export function applyRestorePersisted(host: ButtonGroupHost): void {
  if (host.persistedLoaded) return;
  const key = host.persistKey?.trim();
  if (!key || host.persistStorage === 'none') return;
  host.persistedLoaded = true;
  const storage = resolveStorage(
    host.persistStorage,
    host.ownerDocument.defaultView,
  );
  const saved = readPersistedChoice(storage, key);
  if (!saved) {
    host.emit('button-group-persist', { action: 'load', key, ok: false });
    return;
  }
  if (host.mode !== 'action' && !host.controlled && saved.values.length > 0) {
    const valid = effective(
      saved.values,
      getButtonValues(host),
      limits(host).max,
    );
    if (valid.length > 0) setSelection(host, valid);
  }
  if (host.pattern === 'pager' && typeof saved.page === 'number') {
    host.page = clampPage(saved.page, host.totalPages);
    setSelection(host, [host.page]);
  }
  if (saved.splitValue !== undefined && computeSplitItems(host).length > 0) {
    const match = computeSplitItems(host).find((item) =>
      sameValue(item.value, saved.splitValue),
    );
    if (match) applySplitRemember(host, match, false);
  }
  host.emit('button-group-persist', { action: 'load', key, ok: true });
}
/** Executes applySavePersisted for WarButtonGroup. */
export function applySavePersisted(host: ButtonGroupHost): void {
  const key = host.persistKey?.trim();
  if (!key || host.persistStorage === 'none') return;
  const storage = resolveStorage(
    host.persistStorage,
    host.ownerDocument.defaultView,
  );
  const ok = writePersistedChoice(storage, key, {
    v: 1,
    mode: host.mode,
    values: host.current(),
    ...(host.splitRemembered ? { splitValue: host.splitRemembered.value } : {}),
    ...(host.pattern === 'pager' ? { page: host.page } : {}),
  });
  host.emit('button-group-persist', { action: 'save', key, ok });
}
/** Executes syncRangeValidity for WarButtonGroup. */
export function syncRangeValidity(host: ButtonGroupHost): void {
  const range = host.selectedRange;
  host.rangeInvalid = Boolean(range && range.preset !== null && !range.valid);
  for (const button of host.buttons()) {
    const custom = sameValue(buttonValue(host, button), 'custom');
    applyMark(host, button, 'data-war-group-error', custom && host.rangeInvalid);
  }
}
/** Executes emitRangeChange for WarButtonGroup. */
export function emitRangeChange(
  host: ButtonGroupHost,
  activeValue: unknown,
): void {
  const preset = typeof activeValue === 'string' ? activeValue : null;
  const button = host
    .buttons()
    .find((b) => sameValue(buttonValue(host, b), activeValue));
  const resolved = resolveDateRange(
    preset,
    host.rangeStart,
    host.rangeEnd,
    undefined,
    host.localize.locale,
    button ? host.optionData.get(button) : undefined,
  );
  host.rangeInvalid = resolved.preset !== null && !resolved.valid;
  host.emit('button-group-range-change', {
    preset: resolved.preset,
    start: resolved.start,
    end: resolved.end,
    valid: resolved.valid,
    data: resolved.data,
  });
}
/** Executes applyGoToPage for WarButtonGroup. */
export function applyGoToPage(
  host: ButtonGroupHost,
  nextRaw: number,
  source: 'pointer' | 'keyboard' | 'api',
): boolean {
  if (
    host.disabled ||
    host.disabledByForm ||
    host.readOnly ||
    host.totalPages <= 0
  ) {
    return false;
  }
  const previousPage = host.page;
  const next = clampPage(nextRaw, host.totalPages);
  if (next === previousPage) return false;
  host.page = next;
  setSelection(host, [next]);
  applySavePersisted(host);
  host.emit('button-group-page-change', {
    page: next,
    previousPage,
    totalPages: host.totalPages,
  });
  emitInteraction(host, 'page', next, next - 1, source);
  return true;
}
/** Executes applySplitRemember for WarButtonGroup. */
export function applySplitRemember(
  host: ButtonGroupHost,
  item: WarButtonGroupSplitItem,
  persist: boolean,
): void {
  host.splitRemembered = item;
  const primary = host.buttons()[0];
  if (primary && host.splitRemember) {
    if (!host.splitPrimaryOriginal) {
      host.splitPrimaryOriginal = {
        value: buttonValue(host, primary),
        label: host.text(primary),
      };
    }
    (primary as HTMLElement & { value?: unknown }).value = item.value;
    if (
      typeof item.value === 'string' ||
      typeof item.value === 'number' ||
      typeof item.value === 'boolean'
    ) {
      primary.setAttribute('value', String(item.value));
    }
    primary.textContent = item.label;
  }
  if (persist) applySavePersisted(host);
}
/** Executes applyChooseSplitItem for WarButtonGroup. */
export function applyChooseSplitItem(
  host: ButtonGroupHost,
  item: WarButtonGroupSplitItem,
): void {
  if (item.disabled || host.disabled || host.readOnly) return;
  host.hideMenu();
  if (host.splitRemember) applySplitRemember(host, item, true);
  host.emit('button-group-split-select', {
    value: item.value,
    label: item.label,
    remembered: host.splitRemember,
  });
  emitInteraction(host, 'split', item.value, 0, 'pointer');
  focusElement(host, host.trigger('menu') ?? host.buttons()[0]);
}
/** Executes getRovingElements for WarButtonGroup. */
export function getRovingElements(host: ButtonGroupHost): HTMLElement[] {
  const items: HTMLElement[] = [...getVisibleButtons(host)];
  for (const kind of getTrailing(host)) {
    const el =
      kind === 'clear'
        ? host.shadowRoot?.querySelector<HTMLElement>(
            '.trigger[data-kind="clear"]',
          )
        : host.trigger(kind);
    if (el && !el.hasAttribute('data-idle')) items.push(el);
  }
  return items;
}
