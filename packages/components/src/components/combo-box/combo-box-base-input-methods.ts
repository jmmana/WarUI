import { formatKeyChord } from './combo-key-names.js';
import { tokenize } from '@warlockcode/warui-core/listbox/tokenizer';
import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { ACTIONS, ALL, CREATE, MORE } from './combo-box-actions.js';
import { getFieldValue } from './combo-box-values.js';
import { ComboBoxChipMethods } from './combo-box-base-chip-methods.js';

/** Keyboard, paste, creation and choosing an option. */
export abstract class ComboBoxInputMethods extends ComboBoxChipMethods {
  protected typeahead = '';

  protected typeaheadAt = 0;

  protected completion: string | undefined;

  protected keptQuery = '';

  protected override choose(option: OptionItem<unknown>): void {
    if (
      this.chooseDepth === 0 &&
      (this.pipeline.length || this.stateReducer || this.devtools)
    ) {
      this.chooseThrough(option);
      return;
    }
    if (this.treeMode && this.treeChoose(option)) return;
    if (option.id === MORE) {
      this.source?.loadMore();
      return;
    }
    if (getFieldValue(option.item, this.readonlyField)) return;
    if (
      !ACTIONS.includes(option.id) &&
      !this.emit(
        'selecting',
        { value: this.optionModel.committedOf(option) },
        { cancelable: true },
      )
    )
      return;
    if (option.id === CREATE) {
      this.createFrom(this.inputValue);
    } else if (option.id === ALL) {
      this.toggleAll();
    } else if (!this.multiple) {
      super.choose(option);
      if (this.closeOnSelect === 'false') this.setOpen(true);
      return;
    } else if (!option.disabled) {
      this.multi?.toggle(this.optionModel.committedOf(option));
      this.resetText();
    }
    if (
      this.closeOnSelect === 'true' ||
      (!this.multiple && option.id === CREATE)
    )
      this.setOpen(false);
    this.input?.focus();
    this.requestUpdate();
  }

  protected chooseThrough(option: OptionItem<unknown>): void {
    this.chooseDepth = 1;
    this.action = 'select';
    try {
      const ctx = this.through('select', option, undefined, () =>
        this.choose(option),
      );
      if (!ctx.stopped && this.stateReducer) {
        const final = this.reduce('select', {
          inputValue: this.inputValue,
        });
        if (
          final.inputValue !== undefined &&
          final.inputValue !== this.inputValue
        ) {
          this.model.setInputValue(final.inputValue, { emitEvent: false });
          this.requestUpdate();
        }
      }
    } finally {
      this.chooseDepth = 0;
      this.action = undefined;
    }
  }

  protected toggleAll(): void {
    const rows = this.results.filter(
      (o) => ![ALL, CREATE, MORE].includes(o.id) && !o.disabled,
    );
    const values = rows.map((o) => this.optionModel.committedOf(o));
    if (rows.every((o) => this.isSelected(o)))
      this.multi?.setValue(
        this.selectedValues.filter(
          (v) => this.multi?.isLocked(v) || !values.includes(v),
        ),
        { reason: 'clear' },
      );
    else this.multi?.selectMany(values, 'selectAll');
  }

  /** Keys handled here; `false` leaves them to the base field. */
  protected handleKey(event: KeyboardEvent): boolean {
    if (this.disabled || this.readonly || event.isComposing) return false;
    const bound = this.keyBindings?.[formatKeyChord(event)];
    if (bound) {
      event.preventDefault();
      if (typeof bound === 'function') bound();
      else if (bound === 'clear') this.clear();
      else this.setOpen(bound === 'open');
      return true;
    }
    if (this.popupType !== 'listbox' && this.open && this.popupKey(event))
      return true;
    const input = this.input;
    const empty = !input?.value;
    const last = this.results.length - 1;
    const key = event.key;
    if (this.multiple && this.selectedValues.length)
      if (this.handleChipKey(event, empty)) return true;
    if (this.open && this.handleListKey(event, last)) return true;
    if (key === 'Tab' && this.commitOnTab && this.open && this.tracker.active)
      this.choose(this.tracker.active);
    if (
      this.multiple &&
      this.creatable &&
      !empty &&
      ((key === 'Enter' && !this.tracker.active) ||
        this.delimiters.includes(key))
    ) {
      event.preventDefault();
      this.createFrom(this.inputValue);
      return true;
    }
    if (
      this.selectOnly &&
      key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();
      this.jump(key);
      return true;
    }
    return false;
  }

  protected handleChipKey(event: KeyboardEvent, empty: boolean): boolean {
    const key = event.key;
    const atStart = (this.input?.selectionStart ?? 0) === 0;
    const back = this.direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    if (key === back && atStart) {
      event.preventDefault();
      this.chips().at(-1)?.focus();
      return true;
    }
    if (key === 'Backspace' && empty && this.backspace !== 'none') {
      event.preventDefault();
      if (this.backspace === 'highlight') this.chips().at(-1)?.focus();
      else {
        const value = [...this.selectedValues]
          .reverse()
          .find((v) => !this.multi?.isLocked(v));
        if (value !== undefined) this.multi?.deselect(value, 'backspace');
      }
      return true;
    }
    return false;
  }

  protected handleListKey(event: KeyboardEvent, last: number): boolean {
    const key = event.key;
    if (this.noWrap) {
      const at = this.tracker.index;
      if (
        (key === 'ArrowDown' && at === last) ||
        (key === 'ArrowUp' && at <= 0)
      ) {
        event.preventDefault();
        return true;
      }
    }
    if ((key === 'PageDown' || key === 'PageUp')) {
      event.preventDefault();
      const to = this.tracker.index + (key === 'PageDown' ? 10 : -10);
      this.tracker.setActiveIndex(Math.min(last, Math.max(0, to)));
      this.revealActive();
      this.requestUpdate();
      return true;
    }
    return false;
  }

  protected jump(key: string): void {
    const now = Date.now();
    this.typeahead =
      (now - this.typeaheadAt > 700 ? '' : this.typeahead) + key.toLowerCase();
    this.typeaheadAt = now;
    const at = this.results.findIndex(
      (o) => !o.disabled && o.label.toLowerCase().startsWith(this.typeahead),
    );
    if (at < 0) return;
    this.setOpen(true);
    this.tracker.setActiveIndex(at);
    this.revealActive();
    this.requestUpdate();
  }

  protected createFrom(text: string): boolean {
    if (this.pipeline.length) {
      let isDone = false;
      const ctx = this.through('create', text, undefined, () => {
        isDone = this.createCore(text);
      });
      return ctx.stopped ? false : isDone;
    }
    return this.createCore(text);
  }

  protected createCore(text: string): boolean {
    const value = text.trim();
    if (!value) return false;
    const refused = this.validateTag?.(value);
    if (refused) {
      this.say(refused);
      this.emit('reject', { text: value, message: refused });
      return false;
    }
    const existing = this.optionModel.options.find(
      (o) => o.label.toLowerCase() === value.toLowerCase(),
    );
    const next = existing
      ? this.optionModel.committedOf(existing)
      : (this.createValue?.(value) ?? value);
    if (!this.multiple) {
      this.model.select(next);
      return true;
    }
    if (this.multi?.has(next)) {
      this.say(this.t('duplicate', { label: value }));
      this.emit('reject', { text: value, message: 'duplicate' });
      this.resetText();
      return false;
    }
    const added = this.multi?.select(next, 'create') ?? false;
    if (added) this.resetText();
    return added;
  }

  protected handlePaste(event: ClipboardEvent): void {
    if (!this.multiple || !this.delimiters) return;
    const text = event.clipboardData?.getData('text') ?? '';
    const separators = [...this.delimiters, '\n', '\t'];
    if (!separators.some((d) => text.includes(d))) return;
    event.preventDefault();
    for (const token of tokenize(text, { delimiters: separators }, true)
      .tokens) {
      const known = this.optionModel.options.find(
        (o) => o.label.toLowerCase() === token.trim().toLowerCase(),
      );
      if (known) this.multi?.select(this.optionModel.committedOf(known));
      else if (this.creatable) this.createFrom(token);
      else this.emit('reject', { text: token, message: 'unknown' });
    }
    this.resetText();
  }

  protected resetText(): void {
    this.typed = false;
    this.model.setInputValue('', { emitEvent: false });
    if (this.input) this.input.value = '';
    this.requestUpdate();
  }

  protected get strayText(): boolean {
    const text = this.inputValue.trim().toLowerCase();
    return (
      !!text &&
      !this.optionModel.options.some((o) => o.label.toLowerCase() === text)
    );
  }

  protected snapshot(): string {
    return JSON.stringify(
      this.multiple ? this.selectedValues : (this.selectedValue ?? null),
    );
  }
}
