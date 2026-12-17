import { add, without, triState } from './select-multi.js';
import { nothing, html } from 'lit';
import type { WarSelectCounts, WarSelectPanelContext, WarSelectActionName } from './select-actions.js';
import { SelectActionsProperties } from './select-actions-properties.js';

const defaultShortcuts: Record<WarSelectActionName, string> = {
  selectAll: 'mod+a',
  clearAll: 'mod+Backspace',
  apply: 'mod+Enter',
  selectedOnly: '',
};

const aria = (shortcut: string): string =>
  shortcut
    .replace(/mod\+(.*)/i, 'Control+$1 Meta+$1')
    .replace(/\+([a-z])\b/g, (_, k: string) => `+${k.toUpperCase()}`);

/** Bulk selection, counts and keyboard shortcuts of the select panel. */
export abstract class SelectActionsBulk extends SelectActionsProperties {
  protected get apple(): boolean {
    if (this.platform !== 'auto') return this.platform === 'mac';
    return /mac|iphone|ipad/i.test(globalThis.navigator?.platform ?? '');
  }


  /** The shortcuts in effect after remapping. */
  getKeyBindings(): Record<string, string> {
    const names = Object.keys(defaultShortcuts) as WarSelectActionName[];
    return Object.fromEntries(names.map((n) => [n, this.shortcut(n)]));
  }


  protected onlyValues: unknown[] | undefined;

  protected keptDraft: unknown[] | undefined;

  protected countSaid: string | undefined;

  protected countTimer: ReturnType<typeof setTimeout> | undefined;


  abstract setValue(value: unknown): void;

  abstract done(): void;


  /** Counts over every option, whatever the query, except `filtered`. */
  getCounts(): WarSelectCounts {
    const all = this.visible(this.items);
    return {
      selected: this.working.length,
      total: all.length,
      selectable: all.filter((item) => !item.disabled).length,
      filtered: this.view.filter((item) => this.isOption(item)).length,
    };
  }


  getPanelContext(): WarSelectPanelContext {
    return {
      value: this.getValue(),
      pendingValue: this.draft,
      query: this.appliedQuery,
      counts: this.getCounts(),
      filteredOptions: this.view
        .filter((item) => this.isOption(item))
        .map((item) => item.option),
      selectAll: () => this.bulkSelect('pointer', true),
      clearAll: () => this.clearAll(),
      apply: () => this.done(),
      cancel: () => this.cancel(),
      close: () => this.hide('api'),
      setSelectedOnly: (on) => this.setSelectedOnly(on),
    };
  }


  setSelectedOnly(on: boolean): void {
    if (on === this.selectedOnly) return;
    this.onlyValues = undefined;
    this.selectedOnly = on;
    this.emit('selected-only-change', { selectedOnly: on });
  }


  /** Selects a whole group by its label. */
  selectGroup(group: string): void {
    this.bulkGroup(group, true);
  }


  clearGroup(group: string): void {
    this.bulkGroup(group, false);
  }


  protected bulkGroup(group: string, on: boolean): void {
    this.computeView();
    const values = this.scope(group);
    const next = on
      ? add(this.working, values, this.maxSelected, this.equal)
      : without(this.working, this.removable(values), this.equal);
    if (this.locked || this.isSame(next, this.working)) return;
    if (this.draft) this.draft = next;
    else this.setList(next, on ? 'select' : 'deselect', 'programmatic');
    this.emit('group-select-all', { group, selected: on });
  }


  /** Removes every choice that is not locked, in one change. */
  clearAll(): void {
    if (this.locked) return;
    const working = this.working;
    const kept = working.filter((value) => !this.removable([value]).length);
    const next = add(
      kept,
      working,
      this.minSelected || kept.length,
      this.equal,
    ).slice(0, Math.max(kept.length, this.minSelected));
    if (this.isSame(next, working)) return;
    this.guard('before-clear-all', { values: working }, () => {
      this.actionName = 'clearAll';
      if (this.draft) this.draft = next;
      else this.setList(next, 'clear', 'pointer');
      this.actionName = 'option';
      this.emit('clear-all', { value: next });
      // The button is about to be disabled; focus must not fall to the page.
      if (this.shown) this.focusList();
    });
  }


  protected focusList(): void {
    const search = this.renderRoot.querySelector<HTMLElement>('[part=search]');
    (
      search ?? this.renderRoot.querySelector<HTMLElement>('[part=trigger]')
    )?.focus({ preventScroll: true });
  }


  /** Values a select-all covers. */
  protected get bulkScope(): unknown[] {
    if (this.selectAllScope !== 'all') return this.scope();
    return this.visible(this.items)
      .filter((item) => !item.disabled)
      .map((item) => item.value);
  }


  protected bulkSelect(
    source: 'pointer' | 'keyboard',
    onlyAdd = this.selectAllControl === 'button',
  ): void {
    if (this.locked || !this.multiple) return;
    const values = this.bulkScope;
    const all = triState(this.working, values, this.equal) === 'true';
    if (all && onlyAdd) return;
    this.guard('before-select-all', { values }, () => {
      this.actionName = 'selectAll';
      const missing = without(values, this.working, this.equal).length;
      const room = this.maxSelected - this.working.length;
      this.toggleValues(values, source);
      this.actionName = 'option';
      if (!all && this.maxSelected > 0 && missing > room)
        this.emit('limit-reached', { max: this.maxSelected });
      this.emit('select-all', { values, selected: !all });
    });
  }


  protected override renderSelectAll() {
    if (!this.multiple || !this.selectAll) return nothing;
    const values = this.bulkScope;
    const state = triState(this.working, values, this.equal);
    const button = this.selectAllControl === 'button';
    const missing = without(values, this.working, this.equal).length;
    const over =
      this.selectAllOverflow === 'disable' &&
      this.maxSelected > 0 &&
      missing > this.maxSelected - this.working.length;
    const reason = over ? this.text('maxReached', this.maxSelected) : '';
    const label =
      this.selectAllScope === 'all'
        ? this.text('selectAllCount', values.length)
        : this.appliedQuery
          ? this.text('selectResults', values.length)
          : this.text('selectAll');
    return html`<button
      part="select-all"
      type="button"
      role=${button ? nothing : 'checkbox'}
      aria-checked=${button ? nothing : state}
      aria-description=${reason || nothing}
      aria-keyshortcuts=${this.shortcutAria('selectAll')}
      title=${reason || nothing}
      ?disabled=${over || (button && state === 'true')}
      @mousedown=${(event: Event) => event.preventDefault()}
      @click=${() => this.bulkSelect('pointer')}
    >
      ${
        button
          ? nothing
          : html`<span class="check" aria-hidden="true"
              >${state === 'true' ? '✓' : state === 'mixed' ? '–' : '☐'}</span
            >`
      }${label}
    </button>`;
  }


  protected shortcut(name: WarSelectActionName): string {
    if (this.disableShortcuts) return '';
    return (
      this.keyBindings[name] ??
      this.actionShortcuts[name] ??
      defaultShortcuts[name]
    );
  }


  protected shortcutAria(name: WarSelectActionName) {
    const keys = this.shortcut(name);
    return keys ? aria(keys) : nothing;
  }
}
