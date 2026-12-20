import type * as Persistence from './features/persistence.js';
import { openTarget } from './tabs-target.js';
import { getTabsHost } from './tabs-host.js';
import { type WarTabsItem, type WarTabsState } from './types.js';
import { raw, indexIn } from './tabs-model.js';
import { change, updateTab, record, undo, redo, workspace, addTab, removeTab, close, recentlyClosed, restore, move, rename, pin, duplicate, detach, attach } from './tabs-editing.js';
import { pause, resume, shouldUpdate, destroy, getState, getStats, getEventLog, diagnostics, fromModel, printView, print } from './tabs-lifecycle.js';
import { type Edit, type Field } from './tabs-types.js';
import { fieldsOf, errorCount, focusFirstError, values, submit, dirtyTabs, settle, saveAll, discardAll, saveScroll, restoreFields } from './tabs-forms.js';
import { describe, describeChanges, say } from './tabs-locale.js';
import { materialise, unload, retire, prepare, onPanelState, applyShared } from './tabs-panels.js';
import { resize, reveal, scrollList } from './tabs-overflow.js';
import { TabsBaseBehavior1 } from './tabs-base-behavior-1.js';

/** The persistence feature once loaded. */
function getPersistence(host: TabsBaseBehavior1): typeof Persistence | undefined {
  return getTabsHost(host).feature<typeof Persistence>('persistence');
}

/** Behavior group 2 of the tabs. */
export class TabsBaseBehavior2 extends TabsBaseBehavior1 {
  protected store(): Storage | undefined { return getPersistence(this)?.store(getTabsHost(this)); }

  protected readJson<T>(key: string): T | undefined { return getPersistence(this)?.readJson<T>(getTabsHost(this), key); }

  protected writeJson(key: string, value: unknown): void { getPersistence(this)?.writeJson(getTabsHost(this), key, value); }

  protected readStored(): string | undefined { return getPersistence(this)?.readStored(getTabsHost(this)); }

  protected writeStored(value: string): void { getPersistence(this)?.writeStored(getTabsHost(this), value); }

  /**
   * Removes the stored tab, layout and form values.
   * @exception Core exception: forget()/reset() must delete synchronously, even before the persistence chunk has loaded.
   */
  forget(): void {
    const host = getTabsHost(this);
    if (!host.persistKey) return;
    try {
      const storage = host.storage ?? host.ownerDocument.defaultView?.localStorage;
      for (const suffix of ['', ':layout', ':fields']) storage?.removeItem(host.persistKey + suffix);
    } catch {
      // Storage may be blocked: nothing to forget.
    }
  }

  protected saveLayout(): void { getPersistence(this)?.saveLayout(getTabsHost(this)); }

  protected restoreLayout(): void { getPersistence(this)?.restoreLayout(getTabsHost(this)); }

  protected readAddress(): void { getPersistence(this)?.readAddress(getTabsHost(this)); }

  protected writeAddress(value: string): void { getPersistence(this)?.writeAddress(getTabsHost(this), value); }

  /** Opens the tab holding the element with this id and focuses it. */
  openTarget(id: string): boolean { return openTarget(getTabsHost(this), id); }

  protected raw(): WarTabsItem[] { return raw(getTabsHost(this)); }

  protected indexIn(items: WarTabsItem[], value: string): number { return indexIn(getTabsHost(this), items, value); }

  protected change(value: string, patch: Partial<WarTabsItem>): void { change(getTabsHost(this), value, patch); }

  /** Updates one tab in place. */
  updateTab(value: string, patch: Partial<WarTabsItem>): void { updateTab(getTabsHost(this), value, patch); }

  /** Holds rendering until `resume()`. */
  pause(): void { pause(getTabsHost(this)); }

  /** Renders the changes held by `pause()`. */
  resume(): void { resume(getTabsHost(this)); }

  protected override shouldUpdate(): boolean { return shouldUpdate(getTabsHost(this)); }

  protected record(edit: Edit): void { record(getTabsHost(this), edit); }

  /** Reverts the last close, move or rename. */
  undo(): void { undo(getTabsHost(this)); }

  /** Applies the last reverted edit again. */
  redo(): void { redo(getTabsHost(this)); }

  protected get workspace(): boolean { return workspace(getTabsHost(this)); }

  /** Adds a tab and selects it. */
  addTab(item?: WarTabsItem): boolean { return addTab(getTabsHost(this), item); }

  /** Removes a tab without asking. */
  removeTab(value: string): void { removeTab(getTabsHost(this), value); }

  /** Closes a tab as the user would: cancelable, confirmed and restorable. */
  async close(value: string): Promise<boolean> { return close(getTabsHost(this), value); }

  /** Closed tabs, most recent first. */
  get recentlyClosed(): readonly string[] { return recentlyClosed(getTabsHost(this)); }

  /** Reopens the last closed tab, or the one with this value. */
  restore(value?: string): void { restore(getTabsHost(this), value); }

  /** Moves a tab to a new position. */
  move(value: string, to: number): boolean { return move(getTabsHost(this), value, to); }

  /** Changes a label. */
  rename(value: string, label: string): boolean { return rename(getTabsHost(this), value, label); }

  /** Pins or unpins a tab. */
  pin(value: string, pinned = true): void { pin(getTabsHost(this), value, pinned); }

  /** Copies a tab next to itself. */
  duplicate(value: string): void { duplicate(getTabsHost(this), value); }

  /** Hands a panel to the host, for example to open it in a window. */
  detach(value: string): void { detach(getTabsHost(this), value); }

  /** Returns a detached panel. Its nodes and state were kept. */
  attach(value: string): void { attach(getTabsHost(this), value); }

  protected readonly detachedNodes = new Map<string, HTMLElement>();

  /** Releases timers, observers and stored references. */
  destroy(): void { destroy(getTabsHost(this)); }

  protected fieldsOf(value: string): Field[] { return fieldsOf(getTabsHost(this), value); }

  /** Invalid fields, or the count set by the host, of one tab. */
  errorCount(value: string): number { return errorCount(getTabsHost(this), value); }

  /** Opens the first tab with an error and focuses the field. */
  focusFirstError(): boolean { return focusFirstError(getTabsHost(this)); }

  /** Values of named fields in every panel, hidden ones included. */
  get values(): Record<string, string> { return values(getTabsHost(this)); }

  /** Collects every panel for one submit and lists the tabs with problems. */
  submit(): { values: Record<string, string>; problems: { value: string; count: number }[]; } { return submit(getTabsHost(this)); }

  protected dirtyTabs(): string[] { return dirtyTabs(getTabsHost(this)); }

  protected settle(name: 'save-all' | 'discard-all'): void { settle(getTabsHost(this), name); }

  /** Asks the host to save every unsaved tab. */
  saveAll(): void { saveAll(getTabsHost(this)); }

  /** Asks the host to discard every unsaved tab. */
  discardAll(): void { discardAll(getTabsHost(this)); }

  protected saveScroll(value: string): void { saveScroll(getTabsHost(this), value); }

  protected restoreFields(value: string): void { restoreFields(getTabsHost(this), value); }

  /** The tabs and the selection as a sentence and a list. */
  describe(): string { return describe(getTabsHost(this)); }

  /** What changed since the last selection, in words. */
  describeChanges(): string { return describeChanges(getTabsHost(this)); }

  /** Plain snapshot for tests and debugging. */
  getState(): WarTabsState { return getState(getTabsHost(this)); }

  /** Selections per tab, kept only in memory. */
  getStats(): Record<string, number> { return getStats(getTabsHost(this)); }

  /** The last 50 events. */
  getEventLog(): readonly { name: string; detail: unknown }[] { return getEventLog(getTabsHost(this)); }

  /** Local timings and warnings. Nothing is sent anywhere. */
  diagnostics(): { renderMs: number; tabs: number; warnings: string[] } { return diagnostics(getTabsHost(this)); }

  /** The converted data, when `adapter` can write it back. */
  fromModel(): unknown { return fromModel(getTabsHost(this)); }

  /** Builds a static view of all panels, or the current one. */
  async printView(scope: 'all' | 'active' = 'all'): Promise<HTMLElement> { return printView(getTabsHost(this), scope); }

  /** Prints through a temporary view in the page. */
  async print(scope: 'all' | 'active' = 'all'): Promise<void> { return print(getTabsHost(this), scope); }

  protected say(message: string): void { say(getTabsHost(this), message); }

  protected materialise(value: string): void { materialise(getTabsHost(this), value); }

  protected unload(value: string): void { unload(getTabsHost(this), value); }

  protected retire(value: string): void { retire(getTabsHost(this), value); }

  protected prepare(value: string): void { prepare(getTabsHost(this), value); }

  protected onPanelState(event: Event): void { onPanelState(getTabsHost(this), event); }

  protected applyShared(): void { applyShared(getTabsHost(this)); }

  protected resize(width: number): void { resize(getTabsHost(this), width); }

  protected reveal(): void { reveal(getTabsHost(this)); }

  /** Scrolls the list by most of its width; negative goes back. */
  scrollList(direction: 1 | -1): void { scrollList(getTabsHost(this), direction); }
}
