import { html, nothing } from 'lit';
import {
  hasFeatureFailed,
  isFeatureRequested,
  loadFailedFeatures,
} from '../../base/feature-failure.js';
import { clamp } from '../../base/variants.js';
import type { WarEmptyState } from './war-empty-state.js';
import { readConnection, resolvedOnline, updateSkeleton, clearFilters, resetDismissal, registerPreset, show, hide, canRender } from './empty-state-content.js';
import { getEmptyStateHost } from './empty-state-host.js';
import { type Persist, type WarEmptyStatePreset, type WarEmptyStateDataState, type WarEmptyStateActionDetail } from './empty-state-types.js';
import { onBinding, dataState, action as actionMethod, onSlotClick, safeUrl } from './empty-state-actions.js';
import { updated, willUpdate } from './empty-state-lifecycle.js';
import { type WarEmptyStateMessages, type WarEmptyStateMessageKey } from './empty-state-messages.js';
import { setMessages, activeLocale, messageDirection, numberOptions, getMessageText, formattedMetric, formatIsolate, formattedDate } from './empty-state-locale.js';
import type * as Guidance from './features/guidance.js';
import type * as Timers from './features/timers.js';
import type * as Binding from './features/binding.js';
import { render, renderView } from './empty-state-render.js';
import { EmptyStateBaseLifecycle } from './empty-state-base-lifecycle.js';

/** Actions, messages and rendering of the empty state. */
export class EmptyStateBaseRender extends EmptyStateBaseLifecycle {
  /** Handles readConnection callback for WarEmptyState. */
  protected readonly readConnection = (): void => readConnection(getEmptyStateHost(this));

  protected get resolvedOnline(): boolean { return resolvedOnline(getEmptyStateHost(this)); }

  /** Shows the loading skeleton at once or after the configured delay. */
  protected updateSkeleton(): void { updateSkeleton(getEmptyStateHost(this)); }

  /** Request that the host clear search and filter selections. */
  clearFilters(): void { clearFilters(getEmptyStateHost(this)); }

  /** Restore a dismissed state and clear its stored dismissal. */
  resetDismissal(): void { resetDismissal(getEmptyStateHost(this)); }

  protected saveDismissal(dismissed: boolean): void {
    this.feature<Persist>('persist')?.save(this as unknown as WarEmptyState, dismissed);
  }

  /** Reads a stored dismissal once the persist feature has loaded. */
  protected persistedFor: string | undefined;

  /** Reads the stored dismissal again when the persistence key changes. */
  protected syncDismissal(): void {
    const persist = this.feature<Persist>('persist');
    if (!persist || this.persistedFor === getEmptyStateHost(this).persistKey) return;
    this.persistedFor = getEmptyStateHost(this).persistKey;
    getEmptyStateHost(this).dismissed = persist.read(this as unknown as WarEmptyState);
  }

  /** Starts the retry countdown and the undo window of the current state. */
  protected startActionTimers(): void {
    const host = getEmptyStateHost(this);
    host.retryTimer?.();
    host.undoTimer?.();
    // The shown countdown and undo offer are computed here: server render has them too.
    const retry = clamp(host.retryIn, 0, 3_600_000);
    const undo = clamp(host.undo, 0, 3_600_000);
    host.remaining =
      host.type === 'error' && !host.loading ? Math.ceil(retry / 1000) : 0;
    host.undoActive = undo > 0 && !host.loading;
    if (host.isConnected)
      this.feature<typeof Timers>('timers')?.handleActionTimers(host, retry, undo);
  }

  /** Register or replace a preset scoped to this component. */
  registerPreset(key: string, preset: WarEmptyStatePreset): void { registerPreset(getEmptyStateHost(this), key, preset); }

  /** Allow the view to appear when its data state permits. */
  show(): void { show(getEmptyStateHost(this)); }

  /** Hide the view until show() is called. */
  hide(): void { hide(getEmptyStateHost(this)); }

  protected readonly onBinding = (event: Event): void => onBinding(getEmptyStateHost(this), event);

  protected bindTarget(): void {
    this.feature<typeof Binding>('binding')?.syncBindingTarget(getEmptyStateHost(this));
  }

  /** Where the data stands: ready, loading, empty, invalid or partial. */
  protected get dataState(): WarEmptyStateDataState | undefined { return dataState(getEmptyStateHost(this)); }

  /** Whether the empty state has anything to show: not hidden, dismissed or filled. */
  protected get canRender(): boolean { return canRender(getEmptyStateHost(this)); }

  /** Reflects theme and timing on the host and runs the follow-up work after a render. */
  protected override updated(changed: Map<PropertyKey, unknown>): void { updated(getEmptyStateHost(this), changed); }

  /** Saves focus and applies changed tooltip, announcement and state properties before a render. */
  protected override willUpdate(changed: Map<PropertyKey, unknown>): void { willUpdate(getEmptyStateHost(this), changed); }

  protected action(action: WarEmptyStateActionDetail['action'], source: WarEmptyStateActionDetail['source'], extra: Pick<WarEmptyStateActionDetail, 'value' | 'files'> = {},): void { actionMethod(getEmptyStateHost(this), action, source, extra); }

  protected readonly onSlotClick = (event: MouseEvent): void => onSlotClick(getEmptyStateHost(this), event);

  /** Safe url. */
  protected safeUrl(input: unknown): string { return safeUrl(getEmptyStateHost(this), input); }

  /** Replace the instance catalog and update the displayed copy. */
  setMessages(messages: WarEmptyStateMessages): void { setMessages(getEmptyStateHost(this), messages); }

  /** Locale in effect, from the element, the nearest `lang` or the document. */
  protected get activeLocale(): string { return activeLocale(getEmptyStateHost(this)); }

  /** Text direction of the messages, from the locale and the inherited `dir`. */
  protected get messageDirection(): 'ltr' | 'rtl' { return messageDirection(getEmptyStateHost(this)); }

  /** Number format options including the chosen numbering system. */
  protected get numberOptions(): Intl.NumberFormatOptions { return numberOptions(getEmptyStateHost(this)); }

  /** Text only: node content is reduced to its text. */
  protected message(key: WarEmptyStateMessageKey, values: Readonly<Record<string, string | number>> = {},): string { return getMessageText(getEmptyStateHost(this), key, values); }

  /** Localized metric with its currency or unit, or an empty string without a number. */
  protected get formattedMetric(): string { return formattedMetric(getEmptyStateHost(this)); }

  protected isolate(value: string) { return formatIsolate(getEmptyStateHost(this), value); }

  protected get formattedDate(): string { return formattedDate(getEmptyStateHost(this)); }

  /** Renders the guidance feature, or a Retry notice if its chunk failed to load. */
  protected renderGuidance() {
    const host = getEmptyStateHost(this);
    const guidance = this.feature<typeof Guidance>('guidance');
    if (guidance) return guidance.renderGuidance(host);
    if (!isFeatureRequested(this, 'guidance') || !hasFeatureFailed(this, 'guidance'))
      return nothing;
    return html`<p role="alert">
      ${host.message('error')}
      <button type="button" @click=${() => loadFailedFeatures(this)}>
        ${host.message('retry')}
      </button>
    </p>`;
  }

  protected override render() { return render(getEmptyStateHost(this)); }

  /** Renders the preset of the current state with its texts, art and actions. */
  protected renderView() { return renderView(getEmptyStateHost(this)); }
}
