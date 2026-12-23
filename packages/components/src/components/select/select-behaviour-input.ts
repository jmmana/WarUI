import { str } from './select-model.js';
import { SelectBehaviourProperties } from './select-behaviour-properties.js';


/** Open, choose and keyboard handling of the select behaviour. */
export abstract class SelectBehaviourInput extends SelectBehaviourProperties {
  protected pageNumber = 1;

  protected more = false;

  protected total: number | undefined;

  protected paging: AbortController | undefined;

  protected pointerDown = false;

  protected returning = false;

  protected locking = false;


  protected warmTimer: ReturnType<typeof setTimeout> | undefined;


  /** Starts the first load ahead of opening, once. */
  protected warm(delay: number): void {
    if (!this.loader || this.shown || this.loaded !== undefined) return;
    if (this.pending || this.warmed) return;
    clearTimeout(this.warmTimer);
    this.warmTimer = setTimeout(() => {
      if (this.shown || this.pending) return;
      this.warmed = true;
      this.load(this.appliedQuery);
    }, delay);
  }


  protected maybeOpen(event: FocusEvent): void {
    const from = event.relatedTarget as Node | null;
    // Focus moving inside the control, or coming back after closing.
    if (from && (this.contains(from) || this.renderRoot.contains(from))) return;
    if (this.openOnFocus === 'off' || this.returning || this.shown) return;
    if (this.pointerDown) return;
    this.show();
  }


  protected override focusTrigger(): void {
    this.returning = true;
    const rule = this.returnFocus;
    if (this.shown || rule === true) super.focusTrigger();
    else if (typeof rule === 'function')
      (rule(this.closeReason) ?? undefined)?.focus();
    else if (rule) rule.focus();
    this.returning = false;
  }


  protected override choose(
    index: number,
    source: 'pointer' | 'keyboard',
    event?: MouseEvent | KeyboardEvent,
  ): void {
    const item = this.view[index];
    const enter =
      event instanceof KeyboardEvent && event.key === 'Enter' && this.multiple;
    if (enter && this.enterBehavior === 'close') {
      this.hide('select');
      this.focusTrigger();
      return;
    }
    super.choose(index, source, event);
    if (
      this.multiple &&
      item &&
      this.isOption(item) &&
      !item.disabled &&
      !this.confirmSelection &&
      (this.closeOnSelect || (enter && this.enterBehavior === 'toggle-close'))
    ) {
      this.hide('select');
      this.focusTrigger();
    }
  }


  /** Moves the value to the neighbouring enabled option. */
  protected step(direction: 1 | -1): void {
    this.computeView();
    const at = this.view.findIndex((item) =>
      this.isSame(item.value, this.getValue()),
    );
    const from = at < 0 && direction < 0 ? this.view.length : at;
    const next = this.view[this.next(from, direction)];
    if (next && this.isOption(next) && !next.disabled)
      if (!this.isSame(next.value, this.getValue()))
        this.commit(next.value, 'select', 'keyboard');
  }


  protected override closedKey(event: KeyboardEvent): boolean {
    const { key } = event;
    if (key !== 'ArrowDown' && key !== 'ArrowUp') return false;
    if (event.altKey || this.closedArrowBehavior === 'open') return false;
    if (this.closedArrowBehavior === 'step' && !this.multiple)
      this.step(key === 'ArrowDown' ? 1 : -1);
    return true;
  }


  protected override multipleKey(
    event: KeyboardEvent,
    inSearch: boolean,
  ): boolean {
    const idle = !inSearch || !this.typedQuery;
    if (event.key !== 'Backspace' || !idle || event.ctrlKey || event.metaKey) {
      this.armed = undefined;
      return super.multipleKey(event, inSearch);
    }
    if (this.keepTagsOnBackspace) return true;
    const last = this.removable(this.working).at(-1);
    if (last === undefined) return true;
    if (this.confirmBackspace && !this.equal(this.armed, last)) {
      this.armed = last;
      this.announcement = this.text(
        'confirmRemove',
        this.itemOf(last)?.label ?? str(last),
      );
      return true;
    }
    this.armed = undefined;
    const handled = super.multipleKey(event, inSearch);
    if (this.editLastOnBackspace && inSearch && handled) {
      event.preventDefault();
      this.setQuery(this.itemOf(last)?.label ?? str(last));
    }
    return handled;
  }


  protected override removed(
    value: unknown,
    method: 'chip' | 'backspace' | 'api',
  ): void {
    super.removed(value, method);
    if (method === 'backspace')
      this.announcement = this.text(
        'removedValue',
        this.itemOf(value)?.label ?? str(value),
      );
  }


  /* Forms */

  /** Value submitted with the form, serialised as configured for multiple selections. */
  protected override submission(disabled: boolean) {
    if (disabled || !this.multiple || this.serialization === 'repeated')
      return super.submission(disabled);
    const values = this.list.map((value) => this.formText(value));
    const data = new FormData();
    if (this.serialization === 'brackets')
      for (const value of values) data.append(`${this.name}[]`, value);
    else if (this.serialization === 'json')
      data.append(this.name, JSON.stringify(values));
    else
      data.append(
        this.name,
        values
          .map((value) =>
            value
              .replaceAll('\\', '\\\\')
              .replaceAll(this.delimiter, `\\${this.delimiter}`),
          )
          .join(this.delimiter),
      );
    return data;
  }
}
