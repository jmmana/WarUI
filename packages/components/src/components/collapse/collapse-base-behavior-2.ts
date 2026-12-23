import type { WarCollapse } from './war-collapse.js';
import { pluralCategory, sortLabels, numberLocale, metaText, headerTitle, shortenTitle, contentText } from './collapse-messages.js';
import { getCollapseHost } from './collapse-host.js';
import { changeSummary, describe, describeChanges, announce, flush, triggerName, displayName, stateText, summaryText, snapshot } from './collapse-accessibility.js';
import { renderName } from './collapse-render.js';
import { type ChangeSnapshot, type WarCollapseSource, type WarCollapseToggleDetail } from './collapse-types.js';
import { toggle, show, hide, reset, syncItem } from './collapse-toggle.js';
import { type WarCollapseFrameReport, FrameMeter, type WarCollapseDiagnostics } from './reliability.js';
import { perf, diagnostics, getState, eventLog, destroy, exportState, observeContainer } from './collapse-diagnostics.js';
import { logEvent } from '../../base/event-log.js';
import { error, errorState, retry, loadProvided, showProvidedError, removeProvidedError } from './collapse-data.js';
import { exportTokens, scopedTheme, unwatchScopes, syncScopedTheme, applyBrand } from './collapse-branding.js';
import { collapseGroupRequests } from './group-control.js';
import { onKeydown, usesHeaderTooltip, syncTooltip, setTipEntered, setTipLeft, onTriggerFocus, onTriggerBlur, onTrigger, onHeaderClick } from './collapse-interaction.js';
import { CollapseBaseBehavior1 } from './collapse-base-behavior-1.js';

/** Behavior group 2 of the collapse. */
export class CollapseBaseBehavior2 extends CollapseBaseBehavior1 {
  /** Plural category (`one`, `few`, …) of a count in the current language. */
  pluralCategory(count: number): Intl.LDMLPluralRule { return pluralCategory(getCollapseHost(this), count); }

  /** Sort labels by the locale's rules; empty or missing labels go last. */
  sortLabels(labels: readonly (string | null | undefined)[]): string[] { return sortLabels(getCollapseHost(this), labels); }

  /** The last summary produced by describeChanges(). */
  get changeSummary(): string { return changeSummary(getCollapseHost(this)); }

  /** The panel as text: name, state, position and content. */
  describe(): string { return describe(getCollapseHost(this)); }

  /** Summarise what changed since the previous call and announce it. */
  describeChanges(): string { return describeChanges(getCollapseHost(this)); }

  /** Queue a message for the single polite live region; bursts are grouped. */
  announce(message: string, key = message): void { announce(getCollapseHost(this), message, key); }

  protected readonly flush = (): void => flush(getCollapseHost(this));

  protected get numberLocale(): string { return numberLocale(getCollapseHost(this)); }

  /** Formatted amount and date; `long` gives the spoken form. */
  protected metaText(long: boolean): string { return metaText(getCollapseHost(this), long); }

  protected get headerTitle(): string { return headerTitle(getCollapseHost(this)); }

  /** Shorten the visible title while retaining the full accessible name. */
  protected shortenTitle(title: string): string { return shortenTitle(getCollapseHost(this), title); }

  protected renderName(shownTitle: string, title: string) { return renderName(getCollapseHost(this), shownTitle, title); }

  protected get contentText(): string { return contentText(getCollapseHost(this)); }

  protected get triggerName(): string { return triggerName(getCollapseHost(this)); }

  protected get displayName(): string { return displayName(getCollapseHost(this)); }

  protected get stateText(): string { return stateText(getCollapseHost(this)); }

  protected get summaryText(): string { return summaryText(getCollapseHost(this)); }

  protected snapshot(): ChangeSnapshot { return snapshot(getCollapseHost(this)); }

  /** Request a change. Resolve true once the committed change finishes. */
  toggle(open = getCollapseHost(this).open !== true): Promise<boolean> { return toggle(getCollapseHost(this), open); }

  /** Timing of recent updates against the frame budget. */
  get perf(): WarCollapseFrameReport { return perf(getCollapseHost(this)); }

  protected override performUpdate(): void {
    const started = performance.now();
    super.performUpdate();
    const took = performance.now() - started;
    getCollapseHost(this).meter.budget = FrameMeter.validBudget(getCollapseHost(this).renderBudget);
    getCollapseHost(this).meter.record(took);
    if (getCollapseHost(this).diagnose) {
      getCollapseHost(this).diagRenders += 1;
      if (took > getCollapseHost(this).meter.budget && getCollapseHost(this).diagWarnings.length < 20)
        getCollapseHost(this).diagWarnings.push(
          `update took ${took.toFixed(1)} ms, over the ${getCollapseHost(this).meter.budget} ms budget`,
        );
    }
  }

  /** Local timings and warnings. Disabled unless `diagnose` is set; nothing is ever sent anywhere. */
  diagnostics(): WarCollapseDiagnostics { return diagnostics(getCollapseHost(this)); }

  /** Complete snapshot of the public state, for tests and diagnostics. */
  getState(): Readonly<Record<string, unknown>> { return getState(getCollapseHost(this)); }

  /** Recent events, newest last. Recorded only while `testHooks` is on. */
  get eventLog(): readonly { name: string; detail: unknown; at: number }[] { return eventLog(getCollapseHost(this)); }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    getCollapseHost(this).logCount += 1;
    if (getCollapseHost(this).testHooks) logEvent(getCollapseHost(this).log, name, detail, getCollapseHost(this).logCount, 'name');
    return super.emit(name, detail, options);
  }

  /** Release everything now and remove the element. Safe to call twice. */
  destroy(): void { destroy(getCollapseHost(this)); }

  /** Last content error, if the provider failed. */
  get error(): Error | undefined { return error(getCollapseHost(this)); }

  /** `error` while the last attempt failed, otherwise `none`. */
  get errorState(): 'none' | 'error' { return errorState(getCollapseHost(this)); }

  /** Try the content provider again. Resolves true when it succeeded. */
  async retry(): Promise<boolean> { return retry(getCollapseHost(this)); }

  protected async loadProvided(): Promise<boolean> { return loadProvided(getCollapseHost(this)); }

  protected showProvidedError(): void { showProvidedError(getCollapseHost(this)); }

  protected removeProvidedError(): void { removeProvidedError(getCollapseHost(this)); }

  /** Export the panel state as text. The feature loads on first use and falls back to plain JSON if loading fails. */
  async exportState(format: 'json' | 'csv' = 'json'): Promise<string> { return exportState(getCollapseHost(this), format); }

  protected observeContainer(): void { observeContainer(getCollapseHost(this)); }

  /** Open the panel. Resolves true once the committed change finishes, false when refused. Safe before mount. */
  show(): Promise<boolean> { return show(getCollapseHost(this)); }

  /** Close the panel. Resolves true once the committed change finishes, false when refused. Safe before mount. */
  hide(): Promise<boolean> { return hide(getCollapseHost(this)); }

  /** Every token, including the values generated from `brand`, as plain text. */
  exportTokens(): string { return exportTokens(getCollapseHost(this)); }

  /** Theme currently followed from the nearest `data-theme` region, if any. */
  get scopedTheme(): string | undefined { return scopedTheme(getCollapseHost(this)); }

  protected unwatchScopes(): void { unwatchScopes(getCollapseHost(this)); }

  protected syncScopedTheme(): void { syncScopedTheme(getCollapseHost(this)); }

  protected applyBrand(): void { applyBrand(getCollapseHost(this)); }

  /** Restore the starting state. */
  reset(): Promise<boolean> { return reset(getCollapseHost(this)); }

  protected async request(
    open: boolean,
    source: WarCollapseSource,
  ): Promise<boolean> {
    const previous = getCollapseHost(this).open === true;
    if (
      getCollapseHost(this).disabled === true ||
      typeof open !== 'boolean' ||
      open === previous
    )
      return false;
    const detail: WarCollapseToggleDetail = { open, previous, source };
    if (!this.emit('before-toggle', detail, { cancelable: true })) return false;
    if (collapseGroupRequests.get(this as unknown as WarCollapse)?.(detail) === false) return false;
    getCollapseHost(this).source = source;
    if (getCollapseHost(this).controlled === true) {
      this.emit('toggle-request', detail);
      if (getCollapseHost(this).open !== open) {
        getCollapseHost(this).source = 'property';
        return false;
      }
    } else {
      getCollapseHost(this).open = open;
    }
    if (!this.isConnected) return true;
    await this.updateComplete;
    return getCollapseHost(this).open === open && ((await getCollapseHost(this).transition) ?? true);
  }

  protected readonly onKeydown = (event: KeyboardEvent): void => onKeydown(getCollapseHost(this), event);

  protected get usesHeaderTooltip(): boolean { return usesHeaderTooltip(getCollapseHost(this)); }

  protected syncTooltip(): void { syncTooltip(getCollapseHost(this)); }

  protected tipEnter(part: 'hover' | 'tooltip', event?: PointerEvent): void { setTipEntered(getCollapseHost(this), part, event); }

  protected tipLeave(part: 'hover' | 'tooltip'): void { setTipLeft(getCollapseHost(this), part); }

  protected readonly onTriggerFocus = (): void => onTriggerFocus(getCollapseHost(this));

  protected readonly onTriggerBlur = (): void => onTriggerBlur(getCollapseHost(this));

  protected syncItem(): void { syncItem(getCollapseHost(this)); }

  protected readonly onTrigger = (): void => onTrigger(getCollapseHost(this));

  protected readonly onHeaderClick = (event: MouseEvent): void => onHeaderClick(getCollapseHost(this), event);
}
