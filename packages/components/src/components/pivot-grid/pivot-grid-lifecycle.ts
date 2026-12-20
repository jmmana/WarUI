import { devWarn } from '../../base/dev-warn.js';
import type { PropertyValues } from 'lit';
import type { PivotGridHost } from './pivot-grid-host.js';
import { ENGINE_KEYS } from './pivot-grid-layout.js';
import { headerColumns } from './pivot-view.js';

/** Executes watchState for WarPivotGrid. */
export function handleWatchState(host: PivotGridHost): void {
  const sig = JSON.stringify(host.getLayoutState());
  if (host.stateSig === undefined) host.stateSig = sig;
  else if (sig !== host.stateSig) {
    host.stateSig = sig;
    clearTimeout(host.stateTimer);
    host.stateTimer = setTimeout(
      () =>
        host.emit('layout-state-change', { state: host.getLayoutState() }),
      150,
    );
  }
}

/** Executes syncHostVars for WarPivotGrid. */
export function syncHostVars(host: PivotGridHost): void {
  const set = (k: string, v: string) => host.style.setProperty(k, v);
  set('--war-pivot-indent', `${host.compactIndent}px`);
  set('--war-pivot-sticky-top', `${host.stickyOffsetTop}px`);
  set('--war-pivot-header-lines', String(host.headerMaxLines));
  const K = headerColumns(host.viewOptions());
  let left = 0;
  for (let i = 0; i < K; i += 1) {
    set(`--war-pivot-rh-${i}`, `${left}px`);
    left += host.widthOf(`rowheader:${i}`) ?? 128;
  }
}

/** Executes frozenCount for WarPivotGrid. */
export function handleFrozenCount(host: PivotGridHost): number {
  const K = headerColumns(host.viewOptions());
  const f = host.freezeRowHeaders;
  if (f === true) return K;
  if (typeof f === 'number') return Math.max(0, Math.min(K, Math.floor(f)));
  return 0;
}

/** Moves focus into the drill control after it opens. */
function focusDrillControl(host: PivotGridHost): void {
  if (!host.drillFocus || !host.drill) return;
  host.drillFocus = false;
  host.shadowRoot
    ?.querySelector<HTMLElement>('.drill button, .drill input')
    ?.focus();
}

/** Moves focus into the rule editor after it opens. */
function focusRuleEditor(host: PivotGridHost): void {
  if (!host.ruleEditorFocus || !host.ruleDraft) return;
  host.ruleEditorFocus = false;
  host.shadowRoot
    ?.querySelector<HTMLElement>(
      '.rule-editor select, .rule-editor input, .rule-editor button',
    )
    ?.focus();
}

/** Moves focus into the value dialog after it opens. */
function focusValueDialog(host: PivotGridHost): void {
  if (!host.dialogFocus || !host.dialog) return;
  host.dialogFocus = false;
  host.shadowRoot?.querySelector<HTMLElement>('.value-dialog select')?.focus();
}

/** Restores the scroll position saved before a re-render. */
function restorePendingScroll(host: PivotGridHost): void {
  const p = host.pendingScroll;
  if (!p) return;
  host.pendingScroll = undefined;
  const scroller = host.shadowRoot?.querySelector('.scroller');
  const has = [
    ...(host.shadowRoot?.querySelectorAll<HTMLElement>(
      'tbody tr[data-key]',
    ) ?? []),
  ].some((r) => r.dataset['key'] === p.anchor);
  if (scroller) scroller.scrollTop = has ? p.top : 0;
}

/** Executes updated for WarPivotGrid. */
export function handleUpdated(host: PivotGridHost, changed: PropertyValues): void {
  host.scheduleState();
  for (const b of host.chartBindings) b.binding.notify();
  if (changed.has('result') && host.result) {
    host.autoSizeFor(host.autoSeen ? 'dataChange' : 'load');
    host.autoSeen = true;
  }
  host.enforceMemoryBudget();
  host.syncHostVars();
  host.paintVirtual();
  host.measureRows();
  host.wireInteraction();
  host.a11yCtl.apply();
  host.paintTheme();
  host.paintRules();
  host.paintSelection();
  host.syncInteractionState();
  focusDrillControl(host);
  host.emitFormattingStats();
  host.saveFormatState();
  focusRuleEditor(host);
  host.watchState();
  focusValueDialog(host);
  restorePendingScroll(host);
}

/** Drops the engine when its configuration changed. */
function resetEngineOnConfig(host: PivotGridHost, changed: PropertyValues): void {
  const key = ENGINE_KEYS.map((k) =>
    k === 'fields' || k === 'hierarchies'
      ? String(
          ((host as unknown as Record<string, unknown[]>)[k] ?? []).length,
        )
      : JSON.stringify(
          (host as unknown as Record<string, unknown>)[k] ?? null,
        ),
  ).join('|');
  const calcKey = JSON.stringify([
    host.calculatedFields,
    host.expressionLimits,
    [...host.expressionFns.keys()],
  ]);
  const calcChanged =
    (changed.has('calculatedFields') || changed.has('expressionLimits')) &&
    calcKey !== host.calcSig;
  if (calcChanged) host.calcSig = calcKey;
  const configChanged =
    ENGINE_KEYS.some((k) => changed.has(k)) || calcChanged;
  if (
    configChanged &&
    (key !== host.engineKey ||
      changed.has('fields') ||
      changed.has('hierarchies'))
  ) {
    host.engineKey = key;
    host.engine?.dispose();
    host.engine = undefined;
    host.lastData = undefined;
  }
}

/** Binds the current records or recomputes when a query option changed. */
function bindRecords(host: PivotGridHost, changed: PropertyValues): void {
  const data =
    host.serverMode() && host.serverRecords
      ? host.serverRecords
      : (host.dataSource?.data ?? host.data ?? host.provided);
  if (
    !host.dataSource?.provider &&
    (data !== host.lastData || !host.engine)
  ) {
    const refresh = host.engine !== undefined && host.lastData !== undefined;
    host.lastData = data;
    host.bind(data);
    if (refresh) host.refreshExpansion();
  } else if (
    changed.has('filterEvaluationOrder') ||
    changed.has('totalsMode') ||
    changed.has('reportFilters') ||
    changed.has('allowMultipleFiltersPerField') ||
    changed.has('rows') ||
    changed.has('columns') ||
    changed.has('values') ||
    changed.has('filters') ||
    changed.has('nullHandling') ||
    changed.has('numericMode') ||
    changed.has('decimalScale') ||
    changed.has('calculatedItems')
  ) {
    void host.recompute();
  }
}

/** Executes willUpdate for WarPivotGrid. */
export function handleWillUpdate(host: PivotGridHost, changed: PropertyValues): void {
  if (!host.stateBooted && host.hasUpdated === false) host.bootState();
  if (changed.has('dataSource')) host.attachSource();
  if (changed.has('fields') && host.fields)
    host.filterModel.seed(host.fields);
  if (
    changed.has('initialExpandDepth') &&
    host.initialExpandDepth !== undefined
  ) {
    host.defaultExpandDepth = host.initialExpandDepth;
    host.overrides = { rows: new Map(), columns: new Map() };
  }
  if (
    changed.has('rows') ||
    changed.has('columns') ||
    changed.has('values') ||
    changed.has('filterFields')
  )
    host.syncModel();
  resetEngineOnConfig(host, changed);
  bindRecords(host, changed);
  host.toggleAttribute('aria-busy', false);
  host.setAttribute('aria-busy', String(host.loading));
}

/** Executes warnOnce for WarPivotGrid. */
export function handleWarnOnce(host: PivotGridHost, message: string): void {
  if (host.warned.has(message)) return;
  host.warned.add(message);
  host.warn(message);
}

/** Executes firstUpdated for WarPivotGrid. */
export function handleFirstUpdated(host: PivotGridHost): void {
  if (host.fieldList?.enabled && host.fieldList.visible) {
    host.layoutController.visible = true;
    host.requestUpdate();
  }
  const preset = host.layoutPresets?.find((p) => p.isDefault);
  if (
    preset &&
    !host.rows.length &&
    !host.columns.length &&
    !host.values.length
  )
    host.applyPreset(preset.name);
  else if (host.activePreset) host.applyPreset(host.activePreset);
}

/** Executes warn for WarPivotGrid. */
export function handleWarn(host: PivotGridHost, message: string): void {
  devWarn('war-pivot-grid', message, true);
}
