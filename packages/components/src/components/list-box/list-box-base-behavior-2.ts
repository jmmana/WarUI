import { shared } from './list-box-constants.js';
import { clear, invert } from './list-box-selection.js';
import { getListBoxHost } from './list-box-host.js';
import { activeIndex, setActiveIndex, setActive, scrollTo_, scrollToValue, focus, activate, expand, toggleGroup } from './list-box-navigation.js';
import { source, valueOf } from './list-box-entries.js';
import { type WarListBoxSource, type WarListBoxState } from './list-box-types.js';
import { snapshot, move, moveUp, moveDown, moveToTop, moveToBottom, undo, redo } from './list-box-reorder.js';
import { type WarListBoxInput, readText, type WarListBoxItem } from './list-box-model.js';
import { setItems, add, removeItem, rename, patch, toggleChecked, progress, markRead, create } from './list-box-items.js';
import { text } from './list-box-locale.js';
import { more, getState, setState, model, setModel, diagnostics } from './list-box-state.js';
import { search, matchedValues, showMatch, nextMatch, toggleFacet } from './list-box-search.js';
import { formResetCallback, formDisabledCallback, formStateRestoreCallback } from './list-box-validation.js';
import { ListBoxBaseBehavior1 } from './list-box-base-behavior-1.js';
import type { WarListBox } from './war-list-box.js';

/** Behavior group 2 of the list-box. */
export class ListBoxBaseBehavior2 extends ListBoxBaseBehavior1 {
  clear(): void { clear(getListBoxHost(this)); }

  invert(): void { invert(getListBoxHost(this)); }

  /** Index of the active option among the shown ones. */
  get activeIndex(): number { return activeIndex(getListBoxHost(this)); }

  set activeIndex(index: number) { setActiveIndex(getListBoxHost(this), index); }

  protected setActive(value: string, scroll = true): void { setActive(getListBoxHost(this), value, scroll); }

  protected scrollTo_(value: string): void { scrollTo_(getListBoxHost(this), value); }

  /** Scrolls an option into view and makes it active. */
  scrollToValue(value: string): void { scrollToValue(getListBoxHost(this), value); }

  override focus(options?: FocusOptions): void { focus(getListBoxHost(this), options); }

  protected activate(value: string, source: WarListBoxSource): void { activate(getListBoxHost(this), value, source); }

  expand(value: string, open?: boolean): void { expand(getListBoxHost(this), value, open); }

  toggleGroup(name: string): void { toggleGroup(getListBoxHost(this), name); }

  protected snapshot(): void { snapshot(getListBoxHost(this)); }

  protected setItems(items: readonly WarListBoxInput[], reason: string): void { setItems(getListBoxHost(this), items, reason); }

  protected valueOf(item: WarListBoxInput): string { return valueOf(getListBoxHost(this), item); }

  add(item: WarListBoxInput): void { add(getListBoxHost(this), item); }

  removeItem(value: string): void { removeItem(getListBoxHost(this), value); }

  /** Renames an option in place. */
  rename(value: string, text: string): void { rename(getListBoxHost(this), value, text); }

  protected move(to: 'up' | 'down' | 'top' | 'bottom', value?: string): void { move(getListBoxHost(this), to, value); }

  moveUp(value?: string): void { moveUp(getListBoxHost(this), value); }

  moveDown(value?: string): void { moveDown(getListBoxHost(this), value); }

  moveToTop(value?: string): void { moveToTop(getListBoxHost(this), value); }

  moveToBottom(value?: string): void { moveToBottom(getListBoxHost(this), value); }

  protected dropInto(
    from: WarListBox,
    values: readonly string[],
    before: string | null,
  ): void {
    if (getListBoxHost(this).locked) return;
    const moving = from.items.filter((i) => values.includes(from.valueOf(i)));
    const allowed = moving.filter(
      (i) =>
        !getListBoxHost(this).dropRule ||
        getListBoxHost(this).dropRule!(typeof i === 'string' ? { text: i } : i),
    );
    if (!allowed.length) {
      getListBoxHost(this).speak(getListBoxHost(this).text('listBoxDropRefused'), 'minimal');
      getListBoxHost(this).send('invalid', { errors: [getListBoxHost(this).text('listBoxDropRefused')] });
      return;
    }
    const ids = new Set(allowed.map((i) => from.valueOf(i)));
    const rest = getListBoxHost(this).items.filter((i) => !ids.has(this.valueOf(i)));
    let at = rest.findIndex((i) => this.valueOf(i) === before);
    if (at < 0) at = rest.length;
    const next = [...rest.slice(0, at), ...allowed, ...rest.slice(at)];
    if (from === (this as unknown as object)) {
      this.setItems(next, 'reorder');
      getListBoxHost(this).send('reorder', { order: next.map((i) => this.valueOf(i)) });
      return;
    }
    this.setItems(next, 'transfer');
    const copy = from.copyOnDrop;
    if (!copy) {
      from.setItems(
        from.items.filter((i) => !ids.has(from.valueOf(i))),
        'transfer',
      );
      from.value = from.value.filter((v) => !ids.has(v));
    }
    getListBoxHost(this).send('transfer', { values: [...ids], copy });
  }

  /** Moves the selected options to another list (an element or an id). */
  transfer(target?: WarListBox | string, all = false): void {
    const id = target ?? getListBoxHost(this).transferTo;
    const other =
      typeof id === 'string'
        ? (this.getRootNode() as Document).querySelector<WarListBox>(
            `#${CSS.escape(id)}`,
          )
        : id;
    if (!other) return;
    const values = all
      ? getListBoxHost(this).entries.filter((e) => getListBoxHost(this).enabled(e)).map((e) => e.value)
      : getListBoxHost(this).value;
    other.dropInto(this as unknown as WarListBox, values, null);
  }

  undo(): boolean { return undo(getListBoxHost(this)); }

  redo(): boolean { return redo(getListBoxHost(this)); }

  /** Appends the next page from `loadMore`, or reveals the next local page. */
  async more(): Promise<void> { return more(getListBoxHost(this)); }

  /** Copies the selected options as text lines. */
  copySelection(): string {
    shared.clipboard = getListBoxHost(this).selectedItems
      .map((i) =>
        getListBoxHost(this).pasteFormat === 'value'
          ? String(i.value ?? '')
          : readText(i, getListBoxHost(this).textField) || String(i.value ?? ''),
      )
      .join('\n');
    void this.ownerDocument.defaultView?.navigator.clipboard
      ?.writeText(shared.clipboard)
      .catch(() => undefined);
    return shared.clipboard;
  }

  /** Selects the options named in pasted text. */
  pasteSelection(text: string = shared.clipboard): number {
    const wanted = text
      .split(/[\n,;\t]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    const found = getListBoxHost(this).entries
      .filter((e) =>
        wanted.includes(getListBoxHost(this).pasteFormat === 'value' ? e.value : e.text),
      )
      .map((e) => e.value);
    getListBoxHost(this).apply(getListBoxHost(this).multiple ? found : found.slice(0, 1), 'paste');
    return found.length;
  }

  protected patch(value: string, changes: WarListBoxItem): void { patch(getListBoxHost(this), value, changes); }

  /** Settings and checklist rows: flips `checked`. */
  toggleChecked(value: string): void { toggleChecked(getListBoxHost(this), value); }

  /** Share of checked rows, 0 to 1. */
  get progress(): number { return progress(getListBoxHost(this)); }

  markRead(value?: string): void { markRead(getListBoxHost(this), value); }

  protected create(): void { create(getListBoxHost(this)); }

  /** Sets the query; with `loadItems` the results come from the service. */
  async search(query: string): Promise<void> { return search(getListBoxHost(this), query); }

  /** Options whose text matches the query. */
  get matchedValues(): string[] { return matchedValues(getListBoxHost(this)); }

  protected showMatch(): void { showMatch(getListBoxHost(this)); }

  /** Jumps to the next match in find mode (negative goes back). */
  nextMatch(step = 1): void { nextMatch(getListBoxHost(this), step); }

  toggleFacet(field: string, value: string): void { toggleFacet(getListBoxHost(this), field, value); }

  getState(): WarListBoxState { return getState(getListBoxHost(this)); }

  setState(state: Partial<WarListBoxState>): void { setState(getListBoxHost(this), state); }

  /** The items through `adapter.fromModel`, or the plain array. */
  get model(): unknown { return model(getListBoxHost(this)); }

  set model(source: unknown) { setModel(getListBoxHost(this), source); }

  diagnostics(): { renders: number; lastRenderMs: number; items: number; nodes: number; timers: number; } { return diagnostics(getListBoxHost(this)); }

  formResetCallback(): void { formResetCallback(getListBoxHost(this)); }

  formDisabledCallback(disabled: boolean): void { formDisabledCallback(getListBoxHost(this), disabled); }

  formStateRestoreCallback(state: string): void { formStateRestoreCallback(getListBoxHost(this), state); }
}
