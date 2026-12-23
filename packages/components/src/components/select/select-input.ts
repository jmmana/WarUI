import type { Item } from './select-model.js';
import { add } from './select-multi.js';

import { CREATE } from './select-types.js';
import { SelectPopup } from './select-popup.js';

const listActions: Record<string, string> = {
  ArrowDown: 'moveNext',
  ArrowUp: 'movePrevious',
  PageDown: 'pageDown',
  PageUp: 'pageUp',
  Home: 'first',
  End: 'last',
  Enter: 'choose',
  Escape: 'close',
};

/** Internal layer of `war-select`. */
export abstract class SelectInput extends SelectPopup {
  protected choose(
    index: number,
    source: 'pointer' | 'keyboard',
    event?: MouseEvent | KeyboardEvent,
  ): void {
    const item = this.view[index];
    if (!item || this.locked) return;
    if (item.disabled) return this.reject(item);
    if (item.action) return this.runAction(item);
    if (item.value === CREATE) return this.createFrom(this.typedQuery, source);
    if (this.multiple) return this.chooseMany(index, source, event);
    const again = this.isSame(item.value, this.getValue());
    this.remembered = item;
    this.hide('select');
    this.focusTrigger();
    if (!again) this.commit(item.value, 'select', source);
    else if (this.allowDeselect)
      this.commit(this.clearValue, 'deselect', source);
  }

  /** Called before the expansion handler moves focus. */
  protected readonly onKeydown = (event: KeyboardEvent): void => {
    if (this.locked || event.isComposing || this.composing) return;
    const { key } = event;
    const inSearch = (event.target as Element).matches('[part=search]');
    const current = this.shown ? this.view[this.active] : undefined;
    if (this.handleEditingKey(event, current, inSearch)) return;
    const printable =
      key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
    if (!inSearch && printable && (key !== ' ' || this.typed)) {
      event.preventDefault();
      if (this.searching) {
        this.show();
        this.setQuery(key);
      } else this.typeahead(key);
      return;
    }
    if (!this.shown) return this.handleClosedKey(event);
    this.handleListKey(event, inSearch);
  };

  /** Handles pinning, recent deletion, group, multiple and token keys. */
  private handleEditingKey(
    event: KeyboardEvent,
    current: Item | undefined,
    inSearch: boolean,
  ): boolean {
    const { key } = event;
    if (current && event.altKey && event.code === 'KeyP' && this.allowPinning) {
      event.preventDefault();
      this.togglePin(current.value);
      return true;
    }
    if (
      current?.section === 'recent' &&
      this.recentClearable &&
      key === 'Delete'
    ) {
      event.preventDefault();
      this.removeRecent(current.value);
      return true;
    }
    if (this.shown && this.groupKey(event)) {
      event.preventDefault();
      return true;
    }
    if (this.multiple && this.multipleKey(event, inSearch)) {
      event.preventDefault();
      return true;
    }
    if (
      key === 'Tab' &&
      this.creatable &&
      this.tokenSeparators.includes('\t') &&
      this.typedQuery
    ) {
      event.preventDefault();
      this.createFrom(this.typedQuery, 'keyboard');
      return true;
    }
    return false;
  }

  /** Handles the keys of a closed select. */
  private handleClosedKey(event: KeyboardEvent): void {
    const { key } = event;
      if (this.closedKey(event)) {
        event.preventDefault();
        return;
      }
      if (this.clearable && (key === 'Delete' || key === 'Backspace')) {
        event.preventDefault();
        this.userClear('keyboard');
        return;
      }
      if (!['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Home', 'End'].includes(key))
        return;
      event.preventDefault();
      this.show();
      if (key === 'Home') this.active = this.edge(1);
      if (key === 'End') this.active = this.edge(-1);
      return;
  }

  /** Handles the keys of an open list: tab, key actions and navigation. */
  private handleListKey(event: KeyboardEvent, inSearch: boolean): void {
    const { key } = event;
    if (key === 'Tab') {
      if (this.tabIntoPanel(event)) return;
      if (inSearch) this.focusTrigger();
      this.hide('tab');
      return;
    }
    if (inSearch && ['Home', 'End', ' '].includes(key)) return;
    const action = listActions[key];
    if (
      action &&
      !this.emit(
        'key-action',
        {
          action,
          key,
          ctrlKey: event.ctrlKey,
          shiftKey: event.shiftKey,
          altKey: event.altKey,
          metaKey: event.metaKey,
        },
        { cancelable: true },
      )
    ) {
      event.preventDefault();
      return;
    }
    if (key === 'Escape') {
      event.stopPropagation();
      this.hide('escape');
      this.focusTrigger();
    } else if (key === 'ArrowDown') this.active = this.next(this.active, 1);
    else if (key === 'ArrowUp') this.active = this.next(this.active, -1);
    else if (key === 'PageDown') this.page(1);
    else if (key === 'PageUp') this.page(-1);
    else if (key === 'Home') this.active = this.edge(1);
    else if (key === 'End') this.active = this.edge(-1);
    else if (key === 'Enter' && this.freeText && !this.view[this.active]) {
      this.takeQuery('tab');
      this.hide('select');
      this.focusTrigger();
    } else if (key === 'Enter' || key === ' ')
      this.choose(this.active, 'keyboard', event);
    else return;
    event.preventDefault();
  }

  /** Chip and bulk shortcuts; returns whether the key was used. */
  protected multipleKey(event: KeyboardEvent, inSearch: boolean): boolean {
    const { key } = event;
    const idle = !inSearch || !this.typedQuery;
    if (key === 'Backspace' && idle) {
      const last = this.removable(this.working).at(-1);
      if (last !== undefined) this.removeTag(last, 'keyboard');
      return true;
    }
    const rtl = this.direction === 'rtl';
    if (key === (rtl ? 'ArrowRight' : 'ArrowLeft') && idle) {
      const chips =
        this.renderRoot.querySelectorAll<HTMLElement>('[part=tag-remove]');
      chips[chips.length - 1]?.focus();
      return chips.length > 0;
    }
    if (!this.shown) return false;
    if ((event.ctrlKey || event.metaKey) && key.toLowerCase() === 'a') {
      if (inSearch && this.typedQuery) return false;
      this.toggleValues(this.scope(), 'keyboard');
      return true;
    }
    if (event.shiftKey && (key === 'ArrowDown' || key === 'ArrowUp')) {
      const from = this.view[this.active];
      this.active = this.next(this.active, key === 'ArrowDown' ? 1 : -1);
      const values = [from, this.view[this.active]]
        .filter((item) => item && this.isOption(item))
        .map((item) => item!.value);
      this.pick(
        add(this.working, values, this.maxSelected, this.equal),
        'select',
        'keyboard',
      );
      return true;
    }
    return false;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  protected closedKey(_event: KeyboardEvent): boolean {
    return false;
  }

  protected abstract groupKey(event: KeyboardEvent): boolean;

  protected abstract runAction(item: Item): void;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  protected tabIntoPanel(_event: KeyboardEvent): boolean {
    return false;
  }

  private focused = false;

  protected readonly onFocusIn = (event: FocusEvent): void => {
    if (this.focused) return;
    this.focused = true;
    this.emit('focus', { relatedTarget: event.relatedTarget });
  };

  protected readonly onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (next && (this.contains(next) || this.renderRoot.contains(next))) return;
    this.touchedState = true;
    this.focused = false;
    this.emit('blur', { relatedTarget: next });
    if (this.validateOn === 'blur') this.reveal = true;
    if (next) this.hide('blur');
  };
}
