import type { MultiSelectHost } from './multi-select-host.js';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { multiSelectCommandStates } from './ms-commands.js';
import { multiSelectBestTier, multiSelectRank } from './ms-filter.js';
import { MsI18n, msInterpolate } from './ms-i18n.js';
import { multiSelectSelectedFirst } from './ms-option-view.js';
import { multiSelectLockScroll } from './ms-pointer.js';
import { multiSelectTime } from './ms-scroll.js';
import { GroupModel } from '@warlockcode/warui-core/listbox/group-model';
import { ensureLoaded, resolveVariant } from './multi-select-data-source.js';
import { afterOpenScroll } from './multi-select-virtual-scroll.js';

/** Executes requestChange for WarMultiSelect. */
export async function requestChange(host: MultiSelectHost, values: readonly unknown[], confirm: (proposed: readonly unknown[]) => Promise<boolean>,): Promise<boolean> {
  host.pendingChange = values;
  host.toggleAttribute('data-pending-change', true);
  host.emit('change-pending', { proposed: [...values] });
  let ok = false;
  try {
    ok = await Promise.race([
      confirm(values),
      new Promise<boolean>((r) =>
        setTimeout(() => r(false), host.beforeChangeTimeout),
      ),
    ]);
  } catch {
    ok = false;
  }
  host.pendingChange = undefined;
  host.toggleAttribute('data-pending-change', false);
  if (ok) host.model.setValue([...values], { force: true, reason: 'api' });
  return ok;
}

/** Executes computeResults for WarMultiSelect. */
export function computeResults(host: MultiSelectHost): readonly OptionItem<unknown>[] {
  return multiSelectTime(
    'filter',
    host.optionModel.options.length,
    host.onTiming,
    () => computeResultsInner(host),
  );
}

/** Executes computeResultsInner for WarMultiSelect. */
export function computeResultsInner(host: MultiSelectHost): readonly OptionItem<unknown>[] {
  host.matchRanges.clear();
  let found: readonly OptionItem<unknown>[] = host.source ? host.optionModel.options : searchOptions(host);
  if (host.selectedFirst) {
    const live = host.stableOrder ? host.openSnapshot : undefined;
    found = multiSelectSelectedFirst(found, (o) => {
      const v = host.optionModel.committedOf(o);
      return live ? live.has(v) : host.model.has(v);
    });
  }
  host.hiddenResultCount = 0;
  if (host.filterMaxResults > 0 && found.length > host.filterMaxResults) {
    host.hiddenResultCount = found.length - host.filterMaxResults;
    found = found.slice(0, host.filterMaxResults);
  }
  const flat = host.hideSelected
    ? found.filter((o) => !host.model.has(host.optionModel.committedOf(o)))
    : found;
  if (!host.groupBy) {
    host.groupModel = undefined;
    host.groupRows = undefined;
    return flat;
  }
  host.groupModel ??= new GroupModel<unknown>({ groupBy: host.groupBy });
  host.groupModel.update({
    groupBy: host.groupBy,
    fallbackGroup: 'Other',
    collapsible: host.collapsibleGroups,
  });
  host.groupRows = host.groupModel.setItems(flat, host.query);
  return host.groupModel.options;
}

/** Matches the typed text against the options, ranks the hits and records the highlight ranges. */
function searchOptions(host: MultiSelectHost): readonly OptionItem<unknown>[] {
  const active =
    host.query.length >= host.filterMinLength ? host.query : '';
  let hits = host.engine.search(active).hits;
  if (host.filterMatchMode === 'startsWith' && active !== '') {
    const q = active.toLowerCase();
    hits = hits.filter((h) => h.option.label.toLowerCase().startsWith(q));
  }
  const loc = host.filterLocale || undefined;
  if (active !== '' && host.filterMatcher) {
    const m = host.filterMatcher;
    hits = host.optionModel.options
      .filter((o) => m(active, o.item, o.label))
      .map((option) => ({ option, field: 0, ranges: [] }) as never);
  } else if (
    active !== '' &&
    (host.filterFields.length > 0 || host.filterLocale !== '')
  ) {
    const extra = host.optionModel.options.filter(
      (o) => multiSelectBestTier(active, getFilterTexts(host, o), loc) < 4,
    );
    const known = new Set(hits.map((h) => h.option.id));
    hits = [
      ...hits,
      ...extra
        .filter((o) => !known.has(o.id))
        .map((option) => ({ option, field: 1, ranges: [] }) as never),
    ];
  }
  if (host.filterSort && active !== '')
    hits = [
      ...multiSelectRank(hits, (h) =>
        multiSelectBestTier(active, getFilterTexts(host, h.option), loc),
      ),
    ];
  for (const hit of hits)
    if (hit.field === 0 && hit.ranges.length > 0)
      host.matchRanges.set(hit.option.id, hit.ranges);
  return hits.map((h) => h.option);
}

/** Texts of one option the filter looks at: its label plus the configured extra fields. */
function getFilterTexts(host: MultiSelectHost, o: OptionItem<unknown>): string[] {
  const item = o.item as Record<string, unknown> | null;
  const extra =
    item !== null && typeof item === 'object'
      ? host.filterFields.map((k) => {
          const v = item[k];
          return typeof v === 'string' || typeof v === 'number'
            ? String(v)
            : '';
        })
      : [];
  return [o.label, ...extra];
}

/** Executes runCommand for WarMultiSelect. */
export async function runCommand(host: MultiSelectHost, id: string): Promise<boolean> {
  const cmd = host.commands.find((c) => c.id === id);
  const state = multiSelectCommandStates(
    host.commands,
    host.model.values,
  ).find((c) => c.id === id);
  if (!cmd || !state?.enabled || !state.visible) return false;
  await cmd.run(host.model.values);
  host.emit('command', { id });
  return true;
}

/** Executes handleStateChange for WarMultiSelect. */
export function handleStateChange(host: MultiSelectHost): void {
  host.toggleAttribute('data-touched', host.touched);
  host.toggleAttribute('data-dirty', host.dirty);
  host.toggleAttribute('data-invalid', host.errors.length > 0);
  host.toggleAttribute('data-user-invalid', host.errorsVisible);
  host.toggleAttribute('data-pending', host.asyncRunner.pending);
  host.toggleAttribute('data-validating', host.asyncRunner.pending);
  // `invalid` shows without a failed rule, so it does not count.
  if (host.errorsVisible && host.errors.length > 0) host.shownError = true;
  host.requestUpdate();
  const next = {
    touched: host.touched,
    dirty: host.dirty,
    pristine: host.pristine,
    invalid: host.errors.length > 0,
  };
  const previous = host.lastState ?? { touched: false, dirty: false, pristine: true, invalid: false };
  host.lastState = next;
  host.emit('statechange', { ...next, previous, next });
}

/** Executes setOpen for WarMultiSelect. */
export function setOpen(host: MultiSelectHost, open: boolean): void {
  if (open === host.open) return;
  if (open && host.locked) return;
  if (
    !host.emit(
      open ? 'before-open' : 'before-close',
      { reason: 'api' },
      { cancelable: true },
    )
  )
    return;
  host.openSnapshot = open ? new Set(host.model.values) : undefined;
  if (host.selectedFirst) {
    host.results = computeResults(host);
    host.tracker.update(host.results);
  }
  if (open) {
    host.draftBase =
      host.applyMode === 'deferred' ? host.model.values : undefined;
    resolveVariant(host);
  } else if (host.draftBase) {
    const base = host.draftBase;
    host.draftBase = undefined;
    host.model.setValue(base, { force: true, reason: 'api' });
  }
  if (!open && host.restoreScroll)
    host.savedScroll = { top: host.listScroll, index: host.tracker.index };
  host.mark(open ? 'open' : 'close');
  host.open = open;
  host.machine?.send(open ? 'OPEN' : 'CLOSE');
  host.emit(open ? 'opened' : 'closed', {});
  if (open && host.lockScroll && !host.unlockScroll)
    host.unlockScroll = multiSelectLockScroll(document);
  if (!open) {
    if (host.shadowRoot?.activeElement?.getAttribute('role') === 'option')
      host.input?.focus();
    host.unlockScroll?.();
    host.unlockScroll = undefined;
    host.selectionMode = false;
  }
  if (open) afterOpenScroll(host);
  if (open) ensureLoaded(host, 'open');
  if (open && host.fetchOn === 'open') host.source?.input(host.query);
  if (!open) {
    host.tracker.setActiveIndex(-1);
    host.activeGroup = undefined;
    if (host.filterResetOn.includes('close')) host.query = '';
  }
  host.emit(open ? 'open' : 'close', undefined);
}

/** Executes resultsMessage for WarMultiSelect. */
export function resultsMessage(host: MultiSelectHost, n: number): string {
  const template = host.keyAnnouncements?.results;
  if (template !== undefined)
    return msInterpolate(template, { n }, host.locale || 'en');
  return new MsI18n(host.locale || 'en').plural('results', n);
}

/** The published name. */
export { handleStateChange as afterStateChange };
