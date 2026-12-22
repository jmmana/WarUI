import { nothing } from 'lit';
import type { WarEmptyState } from './war-empty-state.js';
import { readConnection, resolvedOnline, updateSkeleton, clearFilters, resetDismissal, registerPreset, show, hide, canRender } from './empty-state-content.js';
import { getEmptyStateHost } from './empty-state-host.js';
import { type Persist, type WarEmptyStatePreset, type WarEmptyStateDataState, type WarEmptyStateActionDetail } from './empty-state-types.js';
import { startActionTimers, onDrop, importFiles, onBinding, bindTarget, dataState, action as actionMethod, onSlotClick, safeUrl } from './empty-state-actions.js';
import { updated, willUpdate } from './empty-state-lifecycle.js';
import { type WarEmptyStateMessages, type WarEmptyStateMessageKey } from './empty-state-messages.js';
import { setMessages, activeLocale, messageDirection, numberOptions, getMessageText, formattedMetric, formatIsolate, formattedDate } from './empty-state-locale.js';
import type * as Guidance from './features/guidance.js';
import { render, renderView } from './empty-state-render.js';
import { EmptyStateBaseLifecycle } from './empty-state-base-lifecycle.js';

/** Actions, messages and rendering of the empty state. */
export class EmptyStateBaseRender extends EmptyStateBaseLifecycle {
  /** Runs the step. @exception default-path */
  protected readonly readConnection = (): void => readConnection(getEmptyStateHost(this));

  protected get resolvedOnline(): boolean { return resolvedOnline(getEmptyStateHost(this)); }

  /** Update skeleton. @exception default-path */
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

  /** Sync dismissal. @exception default-path */
  protected syncDismissal(): void {
    const persist = this.feature<Persist>('persist');
    if (!persist || this.persistedFor === getEmptyStateHost(this).persistKey) return;
    this.persistedFor = getEmptyStateHost(this).persistKey;
    getEmptyStateHost(this).dismissed = persist.read(this as unknown as WarEmptyState);
  }

  /** Start action timers. @exception default-path */
  protected startActionTimers(): void { startActionTimers(getEmptyStateHost(this)); }

  protected readonly onDrop = (event: DragEvent): void => onDrop(getEmptyStateHost(this), event);

  protected importFiles(files: FileList | null | undefined): void { importFiles(getEmptyStateHost(this), files); }

  /** Register or replace a preset scoped to this component. */
  registerPreset(key: string, preset: WarEmptyStatePreset): void { registerPreset(getEmptyStateHost(this), key, preset); }

  /** Allow the view to appear when its data state permits. */
  show(): void { show(getEmptyStateHost(this)); }

  /** Hide the view until show() is called. */
  hide(): void { hide(getEmptyStateHost(this)); }

  protected readonly onBinding = (event: Event): void => onBinding(getEmptyStateHost(this), event);

  protected bindTarget(): void { bindTarget(getEmptyStateHost(this)); }

  /** Data state. @exception default-path */
  protected get dataState(): WarEmptyStateDataState | undefined { return dataState(getEmptyStateHost(this)); }

  /** Can render. @exception default-path */
  protected get canRender(): boolean { return canRender(getEmptyStateHost(this)); }

  /** Lit post-update callback. @exception default-path */
  protected override updated(changed: Map<PropertyKey, unknown>): void { updated(getEmptyStateHost(this), changed); }

  /** Lit pre-update callback. @exception default-path */
  protected override willUpdate(changed: Map<PropertyKey, unknown>): void { willUpdate(getEmptyStateHost(this), changed); }

  protected action(action: WarEmptyStateActionDetail['action'], source: WarEmptyStateActionDetail['source'], extra: Pick<WarEmptyStateActionDetail, 'value' | 'files'> = {},): void { actionMethod(getEmptyStateHost(this), action, source, extra); }

  protected readonly onSlotClick = (event: MouseEvent): void => onSlotClick(getEmptyStateHost(this), event);

  /** Safe url. @exception default-path */
  protected safeUrl(input: unknown): string { return safeUrl(getEmptyStateHost(this), input); }

  /** Replace the instance catalog and update the displayed copy. */
  setMessages(messages: WarEmptyStateMessages): void { setMessages(getEmptyStateHost(this), messages); }

  /** Active locale. @exception default-path */
  protected get activeLocale(): string { return activeLocale(getEmptyStateHost(this)); }

  /** Message direction. @exception default-path */
  protected get messageDirection(): 'ltr' | 'rtl' { return messageDirection(getEmptyStateHost(this)); }

  /** Number options. @exception default-path */
  protected get numberOptions(): Intl.NumberFormatOptions { return numberOptions(getEmptyStateHost(this)); }

  /** Message. @exception default-path */
  protected message(key: WarEmptyStateMessageKey, values: Readonly<Record<string, string | number>> = {},): string { return getMessageText(getEmptyStateHost(this), key, values); }

  /** Formatted metric. @exception default-path */
  protected get formattedMetric(): string { return formattedMetric(getEmptyStateHost(this)); }

  protected isolate(value: string) { return formatIsolate(getEmptyStateHost(this), value); }

  protected get formattedDate(): string { return formattedDate(getEmptyStateHost(this)); }

  /** Renders the guidance feature, loaded when a guidance property is used. */
  protected renderGuidance() { return this.feature<typeof Guidance>('guidance')?.renderGuidance(getEmptyStateHost(this)) ?? nothing; }

  protected override render() { return render(getEmptyStateHost(this)); }

  /** Render view. @exception default-path */
  protected renderView() { return renderView(getEmptyStateHost(this)); }
}
