import { shared } from './list-box-constants.js';
import { form, showInvalid } from './list-box-validation.js';
import { getListBoxHost } from './list-box-host.js';
import { readOptions } from './list-box-entries.js';
import { sizeTargets } from './list-box-constants.js';
import { destroy, willUpdate, firstUpdated, updated, loadLazy } from './list-box-state.js';
import { type PropertyValues, type TemplateResult } from 'lit';
import { onFocus, onScroll } from './list-box-navigation.js';
import { typeTo } from './list-box-search.js';
import { type WarListBoxEntry } from './list-box-model.js';
import { type WarListBoxSource } from './list-box-types.js';
import { choose, onClick } from './list-box-selection.js';
import { edit, endEdit } from './list-box-items.js';
import './list-box-locale.js';
import { renderText, renderBody } from './list-box-render-body.js';
import { renderOption } from './list-box-render-option.js';
import { ListBoxBaseBehavior2 } from './list-box-base-behavior-2.js';
import { WarListBox } from './war-list-box.js';

/** Behavior group 3 of the list-box. */
export class ListBoxBaseBehavior3 extends ListBoxBaseBehavior2 {
  get form(): HTMLFormElement | null { return form(getListBoxHost(this)); }

  protected readOptions(): void { readOptions(getListBoxHost(this)); }

  override connectedCallback(): void {
    super.connectedCallback();
    this.readOptions();
    const view = this.ownerDocument.defaultView;
    if (view?.ResizeObserver) {
      shared.sizeObserver ??= new view.ResizeObserver((entries) => {
        for (const entry of entries) sizeTargets.get(entry.target)?.();
      });
      sizeTargets.set(this, () => {
        const width = this.getBoundingClientRect().width;
        const narrow =
          getListBoxHost(this).resizeMode === 'auto' && width > 0 && width < getListBoxHost(this).minSize;
        if (narrow !== getListBoxHost(this).narrow) {
          getListBoxHost(this).narrow = narrow;
          requestAnimationFrame(() => this.requestUpdate());
        }
      });
      shared.sizeObserver.observe(this);
      this.disposables.add(() => {
        shared.sizeObserver?.unobserve(this);
        sizeTargets.delete(this);
        if (!sizeTargets.size) {
          shared.sizeObserver?.disconnect();
          shared.sizeObserver = undefined;
        }
      });
    }
    if (getListBoxHost(this).lazyParts && view?.IntersectionObserver) {
      getListBoxHost(this).visible = false;
      const observer = new view.IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          getListBoxHost(this).visible = true;
          observer.disconnect();
          this.requestUpdate();
        }
      });
      observer.observe(this);
      this.disposables.add(() => observer.disconnect());
    }
    this.disposables.add(() => {
      for (const timer of getListBoxHost(this).timers.values()) clearTimeout(timer);
      getListBoxHost(this).timers.clear();
      getListBoxHost(this).request += 1;
    });
  }

  /** Releases timers, observers and history, and removes the element. */
  destroy(): void { destroy(getListBoxHost(this)); }

  protected override willUpdate(changed: PropertyValues<WarListBox>): void { willUpdate(getListBoxHost(this), changed); }

  protected override firstUpdated(): void { firstUpdated(getListBoxHost(this)); }

  protected override updated(changed: PropertyValues<WarListBox>): void { updated(getListBoxHost(this), changed); }

  protected get showInvalid(): boolean { return showInvalid(getListBoxHost(this)); }

  protected onFocus(): void { onFocus(getListBoxHost(this)); }

  protected loadLazy(): void { loadLazy(getListBoxHost(this)); }

  protected typeTo(char: string): void { typeTo(getListBoxHost(this), char); }

  protected onKeyDown(event: KeyboardEvent): void {
    const list = getListBoxHost(this).navigable;
    const index = list.findIndex((e) => e.value === getListBoxHost(this).activeValue);
    const action = this.resolveKeyAction(event);
    if (!action) {
      const mod = event.ctrlKey || event.metaKey;
      if (getListBoxHost(this).typeahead && event.key.length === 1 && !mod && !event.altKey) {
        event.preventDefault();
        this.typeTo(event.key);
      }
      return;
    }
    event.preventDefault();
    getListBoxHost(this).send('keymap', { key: event.key, action });
    this.handleKeyAction(action, event, list, index);
  }

  /** Maps a key press to an action name, honouring the host keymap; empty when unmapped. */
  private resolveKeyAction(event: KeyboardEvent): string {
    const mapped = getListBoxHost(this).keymap?.[event.key];
    const mod = event.ctrlKey || event.metaKey;
    let action = mapped ?? '';
    if (!action) {
      if (event.altKey && getListBoxHost(this).reorderable && event.key === 'ArrowUp')
        action = 'move-up';
      else if (event.altKey && getListBoxHost(this).reorderable && event.key === 'ArrowDown')
        action = 'move-down';
      else if (event.key === 'ArrowDown') action = 'next';
      else if (event.key === 'ArrowUp') action = 'previous';
      else if (event.key === 'Home') action = 'first';
      else if (event.key === 'End') action = 'last';
      else if (event.key === 'PageDown') action = 'page-down';
      else if (event.key === 'PageUp') action = 'page-up';
      else if (event.key === ' ') action = 'toggle';
      else if (event.key === 'Enter') action = 'activate';
      else if (event.key === 'ArrowRight') action = 'open';
      else if (event.key === 'ArrowLeft') action = 'close';
      else if (event.key === 'Escape') action = 'dismiss';
      else if (event.key === 'Delete' && getListBoxHost(this).editable) action = 'remove';
      else if (event.key === 'F2' && getListBoxHost(this).editOnDoubleClick) action = 'edit';
      else if (mod && event.key.toLowerCase() === 'a') action = 'select-all';
      else if (mod && event.key.toLowerCase() === 'c' && getListBoxHost(this).clipboard)
        action = 'copy';
      else if (mod && event.key.toLowerCase() === 'z') action = 'undo';
      else if (
        (event.key === 'ContextMenu' ||
          (event.shiftKey && event.key === 'F10')) &&
        getListBoxHost(this).actions
      )
        action = 'menu';
    }
    return action;
  }

  /** Moves the active entry to `next` (wrapping when allowed) and extends a range when shift is held. */
  private setActiveAt(event: KeyboardEvent, list: ReturnType<typeof getListBoxHost>['navigable'], next: number): void {
    const size = list.length;
    const at = getListBoxHost(this).wrap
      ? (next + size) % size
      : Math.max(0, Math.min(size - 1, next));
    const entry = list[at];
    if (!entry) return;
    getListBoxHost(this).setActive(entry.value);
    if (event.shiftKey && getListBoxHost(this).multiple && getListBoxHost(this).rangeSelect)
      getListBoxHost(this).selectRange(entry.value, 'keyboard');
  }

  /** Runs the action a key press resolved to on the active entry. */
  private handleKeyAction(
    action: string,
    event: KeyboardEvent,
    list: ReturnType<typeof getListBoxHost>['navigable'],
    index: number,
  ): void {
    const current = list[index];
    const page = getListBoxHost(this).visibleRows ?? 8;
    const go = (next: number) => this.setActiveAt(event, list, next);
    if (action === 'next') go(index + 1);
    else if (action === 'previous') go(index - 1);
    else if (action === 'first') go(0);
    else if (action === 'last') go(list.length - 1);
    else if (action === 'page-down')
      go(Math.min(list.length - 1, index + page));
    else if (action === 'page-up') go(Math.max(0, index - page));
    else if (action === 'move-up') getListBoxHost(this).moveUp(current?.value);
    else if (action === 'move-down') getListBoxHost(this).moveDown(current?.value);
    else if (action === 'dismiss') {
      getListBoxHost(this).dismissedTooltip = true;
      getListBoxHost(this).menuOpen = false;
      this.requestUpdate();
    } else if (action === 'select-all') getListBoxHost(this).selectAll('keyboard');
    else if (action === 'copy') getListBoxHost(this).copySelection();
    else if (action === 'undo') getListBoxHost(this).undo();
    else if (action === 'menu') {
      getListBoxHost(this).menuOpen = true;
      this.requestUpdate();
    } else if (!current) return;
    else if (action === 'toggle') this.choose(current, 'keyboard');
    else if (action === 'activate') {
      if (getListBoxHost(this).mode === 'select') this.choose(current, 'keyboard');
      if (getListBoxHost(this).mode === 'navigate')
        this.renderRoot
          .querySelector<HTMLElement>(
            `a[data-value="${CSS.escape(current.value)}"]`,
          )
          ?.click();
      getListBoxHost(this).activate(current.value, 'keyboard');
    } else if (action === 'open' && current.childValues.length)
      getListBoxHost(this).expand(current.value, true);
    else if (action === 'close')
      if (getListBoxHost(this).expandedKeys?.includes(current.value))
        getListBoxHost(this).expand(current.value, false);
      else {
        if (current.parent !== null) getListBoxHost(this).setActive(current.parent);
      }
    else if (action === 'remove') getListBoxHost(this).removeItem(current.value);
    else if (action === 'edit') this.edit(current.value);
  }

  protected choose(entry: WarListBoxEntry, source: WarListBoxSource): void { choose(getListBoxHost(this), entry, source); }

  protected onClick(event: MouseEvent, entry: WarListBoxEntry): void { onClick(getListBoxHost(this), event, entry); }

  protected edit(value: string): void { edit(getListBoxHost(this), value); }

  protected endEdit(text: string | null): void { endEdit(getListBoxHost(this), text); }

  protected onScroll(event: Event): void { onScroll(getListBoxHost(this), event); }

  protected onDragStart(event: DragEvent, value: string): void {
    const values = getListBoxHost(this).value.includes(value) ? getListBoxHost(this).value : [value];
    event.dataTransfer?.setData(
      'application/x-war-list-box',
      JSON.stringify({ id: getListBoxHost(this).uid, group: getListBoxHost(this).dragGroup, values }),
    );
    shared.dragSource = this;
  }

  protected onDrop(event: DragEvent, before: string | null): void {
    const raw = event.dataTransfer?.getData('application/x-war-list-box');
    const from = shared.dragSource;
    if (!raw || !from) return;
    event.preventDefault();
    event.stopPropagation();
    const data = JSON.parse(raw) as { group: string; values: string[] };
    if (from !== this && (!getListBoxHost(this).dragGroup || data.group !== getListBoxHost(this).dragGroup))
      return;
    getListBoxHost(this).dropInto(from as never, data.values, before);
    shared.dragSource = null;
  }

  protected renderText(entry: WarListBoxEntry) { return renderText(getListBoxHost(this), entry); }

  protected renderBody(entry: WarListBoxEntry, selected: boolean) { return renderBody(getListBoxHost(this), entry, selected); }

  protected renderOption(entry: WarListBoxEntry, position: number, total: number, colors: readonly string[],): TemplateResult { return renderOption(getListBoxHost(this), entry, position, total, colors); }
}
