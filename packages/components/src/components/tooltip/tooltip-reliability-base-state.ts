import { getReliabilityInternals, getReliabilityHost } from './tooltip-reliability-internals.js';
import { type WarTooltipDataState, messages, env, LOG_LIMIT, type WarTooltipLogEntry, type WarTooltipDiagnostics, parsePositiveInteger } from './tooltip-reliability-registry.js';
import { syncPanel, syncHooks } from './tooltip-reliability-hooks.js';
import { syncLazy, syncResize, syncCompact } from './tooltip-reliability-lazy.js';
import { TooltipReliabilityDataBase } from './tooltip-reliability-base-data.js';

/** Holds the data states, locale, hooks, event log and diagnostics of the tooltip reliability state. */
export abstract class TooltipReliabilityStateBase extends TooltipReliabilityDataBase {
  /** Visible failure message, unless errors are silent. */
  errorText(): string {
    const internals = getReliabilityInternals(this);
    return internals.failures.size && getReliabilityHost(this).host.errorState !== 'silent'
      ? this.message('tooltipRenderFailed')
      : '';
  }


  // ---- data states ----------------------------------------------------------------------

  /** Where the data stands: ready, loading, empty, invalid or partial. */
  get dataState(): WarTooltipDataState {
    const host = getReliabilityHost(this).host;
    if (host.loading) return 'loading';
    const value: unknown = host.value;
    const missing =
      value === null ||
      value === undefined ||
      (typeof value === 'number' && Number.isNaN(value));
    const min = host.valueMin;
    const max = host.valueMax;
    if (
      (host.pattern === 'chart' && !Array.isArray(host.chartPoints)) ||
      (!missing &&
        (typeof value !== 'number' ||
          !Number.isFinite(value) ||
          (typeof min === 'number' && value < min) ||
          (typeof max === 'number' && value > max)))
    )
      return 'invalid';
    const summary = this.summary;
    if (summary && summary.invalid > 0 && summary.shown > 0) return 'partial';
    return getReliabilityHost(this).text() === '' ? 'empty' : 'ready';
  }


  /** True when a state message may open an otherwise empty tooltip. */
  hasStateContent(): boolean {
    const state = this.dataState;
    return (
      state === 'invalid' || (state === 'empty' && !!getReliabilityHost(this).host.emptyMessage)
    );
  }


  /** Polite status text for non-ready states, the summary and lazy placeholders. */
  statusText(): string {
    const state = this.dataState;
    const parts = [
      this.featureStatus,
      state === 'invalid'
        ? getReliabilityHost(this).host.invalid || this.message('tooltipInvalidData')
        : state === 'empty'
          ? getReliabilityHost(this).host.emptyMessage
          : state === 'partial'
            ? this.message('tooltipPartialData')
            : '',
      this.summaryText(),
    ];
    return parts.filter(Boolean).join(' ');
  }


  // ---- locale ------------------------------------------------------------------------------

  locale(): string {
    return getReliabilityHost(this).host.fixedLocale || getReliabilityHost(this).host.locale || 'en';
  }


  message(key: string, values?: Record<string, string | number>): string {
    const fixed = getReliabilityHost(this).host.fixedLocale;
    return fixed
      ? messages.format(key, fixed, values)
      : getReliabilityHost(this).translate(key, values);
  }


  // ---- hooks and event log -----------------------------------------------------------------

  /** Whether test hooks are enabled outside production. */
  get hooks(): boolean {
    return getReliabilityHost(this).host.testHooks !== false && !env.production;
  }


  record(name: string): void {
    const internals = getReliabilityInternals(this);
    if (!this.hooks) return;
    internals.log.push({
      type: `war-${name}`,
      at: this.clock.now(),
      sequence: ++internals.sequence,
    });
    if (internals.log.length > LOG_LIMIT) internals.log.shift();
  }


  get eventLog(): WarTooltipLogEntry[] {
    const internals = getReliabilityInternals(this);
    return this.hooks ? internals.log.map((entry) => ({ ...entry })) : [];
  }


  // ---- diagnostics ---------------------------------------------------------------------------------

  diagnostics(): WarTooltipDiagnostics {
    const internals = getReliabilityInternals(this);
    const enabled = !env.production;
    const warnings: string[] = [];
    const budget = parsePositiveInteger(getReliabilityHost(this).host.renderBudget, 16);
    if (internals.overBudget)
      warnings.push(
        `${internals.overBudget} render(s) exceeded the ${budget} ms budget`,
      );
    const failure = this.failure;
    if (failure) warnings.push(`${failure.source} failed: ${failure.message}`);
    for (const [name, state] of internals.featureState)
      if (state === 'failed') warnings.push(`feature ${name} failed to load`);
    const summary = this.summary;
    if (summary && summary.hidden > 0)
      warnings.push(
        `${summary.hidden} of ${summary.total} points summarised (${summary.method})`,
      );
    return {
      enabled,
      renders: internals.renders,
      updates: internals.updates,
      batches: internals.batches,
      coalesced: Math.max(0, internals.calls - internals.flushed),
      perf: {
        enabled: getReliabilityHost(this).host.perf === true,
        budget,
        lastMs: internals.lastMs,
        worstMs: internals.worstMs,
        overBudget: internals.overBudget,
      },
      resize: {
        observed: internals.resizes,
        skipped: internals.resizeSkipped,
        hiddenSkips: internals.hiddenSkips,
      },
      timings: enabled ? internals.timings.map((entry) => ({ ...entry })) : [],
      warnings: enabled ? warnings : [],
      resources: this.resources(),
    };
  }


  clearLog(): void {
    const internals = getReliabilityInternals(this);
    internals.timings = [];
    internals.log = [];
    internals.overBudget = 0;
    internals.worstMs = 0;
    syncPanel(getReliabilityHost(this));
  }


  /** Called after every render. All writes are guarded to change only real differences. */
  synced(): void {
    const internals = getReliabilityInternals(this);
    const fixed = getReliabilityHost(this).host.fixedLocale;
    if (fixed && fixed !== internals.requestedLocale) {
      internals.requestedLocale = fixed;
      void messages.load(fixed).then(
        () => internals.connected && getReliabilityHost(this).host.requestUpdate(),
        () => undefined,
      );
    }
    syncLazy(getReliabilityHost(this));
    syncResize(getReliabilityHost(this));
    syncCompact(getReliabilityHost(this));
    syncHooks(getReliabilityHost(this));
    syncPanel(getReliabilityHost(this));
    const summary = this.summary;
    this.setAttr(
      getReliabilityHost(this).host,
      'data-summarised',
      summary && summary.hidden > 0 ? '' : null,
    );
  }
}
