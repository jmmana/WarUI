import { type PropertyValues } from 'lit';
import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { applyClassNames } from './combo-class-names.js';
import { ALL, CREATE, MORE, action } from './combo-box-actions.js';
import { text } from './combo-box-values.js';
import { ComboBoxInputMethods } from './combo-box-base-input-methods.js';

/** Reactive update cycle, connection and touch handling. */
export abstract class ComboBoxLifecycleMethods extends ComboBoxInputMethods {
  protected reportedQuery: string | undefined;

  protected matchCount = 0;

  protected lastQuery: string | undefined;

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    const query = this.typed ? this.inputValue : undefined;
    if (query !== undefined && query !== this.reportedQuery)
      this.emit('filter-change', { query, count: this.matchCount });
    this.reportedQuery = query;
    applyClassNames(this.renderRoot, this.classNames, this.warnedClassNames);
    this.runValidator();
    if (this.renderCounter)
      this.emit('render-commit', {
        changed: this.commitChanged,
        rows: this.renderRoot.querySelectorAll('[role=option]').length,
      });
    this.commitChanged = 0;
    this.applyMobileAttributes();
    this.resolveMissing();
    this.measureRows();
    this.watchPopup();
    this.markState();
    this.keepScroll();
    const state = { dirty: this.dirty, touched: this.touched };
    const key = `${state.dirty}:${state.touched}`;
    if (this.reportedState && key !== this.reportedState)
      this.emit('state-change', state);
    this.reportedState = key;
    this.toggleAttribute('data-invalid', this.inputInvalid);
    this.toggleAttribute('data-dirty', state.dirty);
    this.toggleAttribute('data-touched', state.touched);
    this.syncForm();
    if (this.completion !== undefined && this.input) {
      const typed = this.inputValue.length;
      this.input.value = this.completion;
      this.input.setSelectionRange(typed, this.completion.length);
      this.completion = undefined;
    }
  }

  protected override computeResults(): readonly OptionItem<unknown>[] {
    const found = super.computeResults();
    this.matchCount = found.length;
    const extra: OptionItem<unknown>[] = [];
    const text = this.typed ? this.inputValue.trim() : '';
    if (
      this.creatable &&
      text &&
      !this.optionModel.options.some(
        (o) => o.label.toLowerCase() === text.toLowerCase(),
      )
    )
      extra.push(
        action(
          CREATE,
          this.createLabel
            ? this.createLabel.replace('{text}', text)
            : this.t('create', { text }),
        ),
      );
    if (this.source?.hasMore && !this.infiniteScroll)
      extra.push(action(MORE, this.loadMoreText || this.t('loadMore')));
    if (this.multiple && this.selectAll && !this.groupBy && found.length)
      return [
        action(
          ALL,
          found.every((o) => o.disabled || this.isSelected(o))
            ? this.t('deselectAll')
            : this.t('selectAll'),
        ),
        ...found,
        ...extra,
      ];
    return extra.length ? [...found, ...extra] : found;
  }

  protected early: { text: string; focused: boolean } | undefined;

  override connectedCallback(): void {
    if (!this.serving && this.preserveEarlyInput && !this.hasUpdated) {
      const input =
        this.shadowRoot?.querySelector<HTMLInputElement>('[part=input]');
      if (input)
        this.early = {
          text: input.value,
          focused: this.shadowRoot?.activeElement === input,
        };
    }
    super.connectedCallback();
  }

  protected foldEarlyInput(): void {
    const early = this.early;
    if (!early) return;
    this.early = undefined;
    const typed = early.text !== this.inputValue && early.text !== '';
    if (typed) {
      this.typed = true;
      this.model.setInputValue(early.text, { emitEvent: false });
      this.setOpen(true);
      this.requestUpdate();
    }
    if (early.focused) this.input?.focus();
    this.emit('hydrated', { preserved: typed ? early.text : '' });
  }

  protected applyMobileAttributes(): void {
    const input = this.input;
    if (!input) return;
    for (const [name, value] of [
      ['inputmode', this.inputMode],
      ['enterkeyhint', this.enterKeyHint],
    ] as const)
      if (value) input.setAttribute(name, value);
      else input.removeAttribute(name);
  }

  protected touch: { x: number; y: number; moved: number } | undefined;

  protected watchTouch(): void {
    const root = this.renderRoot;
    root.addEventListener(
      'pointerdown',
      (e) => {
        const p = e as PointerEvent;
        this.touch =
          p.pointerType === 'touch'
            ? { x: p.clientX, y: p.clientY, moved: 0 }
            : undefined;
      },
      true,
    );
    root.addEventListener(
      'pointermove',
      (e) => {
        const p = e as PointerEvent;
        if (this.touch)
          this.touch.moved = Math.max(
            this.touch.moved,
            Math.hypot(p.clientX - this.touch.x, p.clientY - this.touch.y),
          );
      },
      true,
    );
    root.addEventListener(
      'click',
      (e) => {
        if (this.touch && this.touch.moved > this.touchSelectThreshold) {
          e.stopPropagation();
          e.preventDefault();
        }
        this.touch = undefined;
      },
      true,
    );
  }

  protected override firstUpdated(): void {
    this.watchTouch();
    this.injectStyles();
    this.foldEarlyInput();
    this.renderRoot.addEventListener(
      'scroll',
      (event) => {
        const list = event.target as HTMLElement;
        if (this.open) this.lastScroll = list.scrollTop;
        this.onListScroll(list);
      },
      true,
    );
  }
}
