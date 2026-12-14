import { html, nothing, type PropertyDeclarations } from 'lit';
import type { PropertyValues } from 'lit';
import type { Item } from './select-model.js';
import { add, has, triState, without } from './select-multi.js';
import { duplicate } from './select-create.js';
import { collectItems } from './select-model.js';
import { SelectRender } from './select-render.js';
import { CREATE, type WarSelectCloseDetail } from './select-types.js';

/** Numbers shown by the selected-count indicator. */
export interface WarSelectCounts {
  selected: number;
  total: number;
  selectable: number;
  filtered: number;
}

/** Everything a custom header or footer needs. */
export interface WarSelectPanelContext {
  value: unknown;
  /** Choice waiting for Done when `confirm-selection` is on. */
  pendingValue: unknown;
  query: string;
  counts: WarSelectCounts;
  filteredOptions: unknown[];
  selectAll(): void;
  clearAll(): void;
  apply(): void;
  cancel(): void;
  close(): void;
  setSelectedOnly(on: boolean): void;
}

/** A row that runs a command instead of being chosen. */
export interface WarSelectActionItem {
  id: string;
  label: string | ((query: string) => string);
  icon?: string;
  position?: 'start' | 'end';
  /** Drops the row while a query is typed. */
  hideOnFilter?: boolean;
  keepOpen?: boolean;
  visible?: (
    query: string,
    matches: { count: number; exact: boolean },
  ) => boolean;
  /** An option returned here is added and selected. */
  handler?: (context: WarSelectPanelContext) => unknown;
}

export type WarSelectActionName =
  'selectAll' | 'clearAll' | 'apply' | 'selectedOnly';

const defaultShortcuts: Record<WarSelectActionName, string> = {
  selectAll: 'mod+a',
  clearAll: 'mod+Backspace',
  apply: 'mod+Enter',
  selectedOnly: '',
};

const matches = (
  event: KeyboardEvent,
  shortcut: string,
  apple = false,
): boolean => {
  if (!shortcut) return false;
  // AltGr reports Ctrl+Alt: a printable character, not a shortcut.
  if (event.ctrlKey && event.altKey && event.key.length === 1) return false;
  const parts = shortcut.split('+');
  const key = parts.pop()!.toLowerCase();
  const wanted = new Set(parts.map((part) => part.toLowerCase()));
  return (
    event.key.toLowerCase() === key &&
    (apple ? event.metaKey : event.ctrlKey) === wanted.has('mod') &&
    event.shiftKey === wanted.has('shift') &&
    event.altKey === wanted.has('alt')
  );
};

const aria = (shortcut: string): string =>
  shortcut
    .replace(/mod\+(.*)/i, 'Control+$1 Meta+$1')
    .replace(/\+([a-z])\b/g, (_, k: string) => `+${k.toUpperCase()}`);

/** Header, footer, bulk actions, pending changes and command rows. */
export abstract class SelectActions extends SelectRender {
  static override properties: PropertyDeclarations = {
    hidePanelHeader: { type: Boolean, attribute: 'hide-panel-header' },
    hidePanelFooter: { type: Boolean, attribute: 'hide-panel-footer' },
    renderPanelHeader: { attribute: false },
    renderPanelFooter: { attribute: false },
    selectAllControl: { attribute: 'select-all-control' },
    selectAllScope: { attribute: 'select-all-scope' },
    selectAllOverflow: { attribute: 'select-all-overflow' },
    showClearAll: { type: Boolean, attribute: 'show-clear-all' },
    showSelectedCount: { type: Boolean, attribute: 'show-selected-count' },
    selectedCountFormat: { attribute: 'selected-count-format' },
    actionsPosition: { attribute: 'actions-position' },
    showSelectedOnly: { type: Boolean, attribute: 'show-selected-only' },
    selectedOnly: { type: Boolean, attribute: 'selected-only' },
    keepSelectedOnly: { type: Boolean, attribute: 'keep-selected-only' },
    disableApplyWhenPristine: {
      type: Boolean,
      attribute: 'disable-apply-when-pristine',
    },
    showPendingChanges: { type: Boolean, attribute: 'show-pending-changes' },
    pendingDismiss: { attribute: 'pending-dismiss' },
    actionShortcuts: { attribute: false },
    keyBindings: { attribute: false },
    platform: {},
    disableShortcuts: { type: Boolean, attribute: 'disable-shortcuts' },
    actionItems: { attribute: false },
  };

  declare hidePanelHeader: boolean;
  declare hidePanelFooter: boolean;
  /** Custom header content, redrawn with the live context. */
  declare renderPanelHeader:
    ((context: WarSelectPanelContext) => unknown) | undefined;
  declare renderPanelFooter:
    ((context: WarSelectPanelContext) => unknown) | undefined;
  /** `button` only adds; `checkbox` adds or removes. */
  declare selectAllControl: 'checkbox' | 'button';
  /** Whether select-all takes the search results or every option. */
  declare selectAllScope: 'filtered' | 'all';
  /** What select-all does when `max-selected` cannot hold everything. */
  declare selectAllOverflow: 'fill' | 'disable';
  declare showClearAll: boolean;
  declare showSelectedCount: boolean;
  declare selectedCountFormat:
    'selected' | 'of' | ((counts: WarSelectCounts) => string);
  declare actionsPosition: 'header' | 'footer';
  /** Shows the toggle that lists only the chosen options. */
  declare showSelectedOnly: boolean;
  declare selectedOnly: boolean;
  declare keepSelectedOnly: boolean;
  declare disableApplyWhenPristine: boolean;
  declare showPendingChanges: boolean;
  /** What closing does with a choice that was not confirmed. */
  declare pendingDismiss: 'discard' | 'apply' | 'keep';
  declare actionShortcuts: Partial<Record<WarSelectActionName, string>>;
  declare disableShortcuts: boolean;
  /** Remaps or disables (empty string) shortcuts by action name. */
  declare keyBindings: Partial<Record<string, string>>;
  /** Decides what `mod` means; `auto` reads the browser. */
  declare platform: 'auto' | 'mac' | 'windows' | 'linux';

  protected get apple(): boolean {
    if (this.platform !== 'auto') return this.platform === 'mac';
    return /mac|iphone|ipad/i.test(globalThis.navigator?.platform ?? '');
  }

  /** The shortcuts in effect after remapping. */
  getKeyBindings(): Record<string, string> {
    const names = Object.keys(defaultShortcuts) as WarSelectActionName[];
    return Object.fromEntries(names.map((n) => [n, this.shortcut(n)]));
  }
  declare actionItems: readonly WarSelectActionItem[];

  private onlyValues: unknown[] | undefined;
  private keptDraft: unknown[] | undefined;
  private countSaid: string | undefined;
  private countTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    super();
    Object.assign(this, {
      hidePanelHeader: false,
      hidePanelFooter: false,
      selectAllControl: 'checkbox',
      selectAllScope: 'filtered',
      selectAllOverflow: 'fill',
      showClearAll: false,
      showSelectedCount: false,
      selectedCountFormat: 'selected',
      actionsPosition: 'header',
      showSelectedOnly: false,
      selectedOnly: false,
      keepSelectedOnly: false,
      disableApplyWhenPristine: false,
      showPendingChanges: false,
      pendingDismiss: 'discard',
      actionShortcuts: {},
      keyBindings: {},
      platform: 'auto',
      disableShortcuts: false,
      actionItems: [],
    });
  }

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

  private bulkGroup(group: string, on: boolean): void {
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

  private focusList(): void {
    const search = this.renderRoot.querySelector<HTMLElement>('[part=search]');
    (
      search ?? this.renderRoot.querySelector<HTMLElement>('[part=trigger]')
    )?.focus({ preventScroll: true });
  }

  /** Values a select-all covers. */
  private get bulkScope(): unknown[] {
    if (this.selectAllScope !== 'all') return this.scope();
    return this.visible(this.items)
      .filter((item) => !item.disabled)
      .map((item) => item.value);
  }

  private bulkSelect(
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

  private shortcut(name: WarSelectActionName): string {
    if (this.disableShortcuts) return '';
    return (
      this.keyBindings[name] ??
      this.actionShortcuts[name] ??
      defaultShortcuts[name]
    );
  }

  private shortcutAria(name: WarSelectActionName) {
    const keys = this.shortcut(name);
    return keys ? aria(keys) : nothing;
  }

  protected override multipleKey(
    event: KeyboardEvent,
    inSearch: boolean,
  ): boolean {
    const typing = inSearch && Boolean(this.typedQuery);
    if (this.shown) {
      if (!typing && matches(event, this.shortcut('selectAll'), this.apple)) {
        this.bulkSelect('keyboard', false);
        return true;
      }
      if (!typing && matches(event, this.shortcut('clearAll'), this.apple)) {
        this.clearAll();
        return true;
      }
      if (this.draft && matches(event, this.shortcut('apply'), this.apple)) {
        this.done();
        return true;
      }
      if (matches(event, this.shortcut('selectedOnly'), this.apple)) {
        this.setSelectedOnly(!this.selectedOnly);
        return true;
      }
    }
    // The configured shortcut replaces the built-in Ctrl+A.
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a')
      return false;
    return super.multipleKey(event, inSearch);
  }

  private countText(): string {
    const counts = this.getCounts();
    const format = this.selectedCountFormat;
    if (typeof format === 'function') return format(counts);
    if (format === 'of')
      return this.text('countOf', counts.selected).replace(
        '{total}',
        new Intl.NumberFormat(this.locale).format(counts.total),
      );
    return this.text('summary', counts.selected);
  }

  private renderActionBar() {
    if (!this.multiple) return nothing;
    if (!this.showClearAll && !this.showSelectedCount && !this.showSelectedOnly)
      return nothing;
    const nothingToClear = !this.removable(this.working).length;
    return html`<div part="actions">
      ${
        this.showClearAll
          ? html`<button
              part="clear-all"
              type="button"
              aria-keyshortcuts=${this.shortcutAria('clearAll')}
              ?disabled=${nothingToClear}
              @click=${() => this.clearAll()}
            >
              ${this.text('clearAll')}
            </button>`
          : nothing
      }
      ${
        this.showSelectedOnly
          ? html`<button
              part="selected-only"
              type="button"
              aria-pressed=${this.selectedOnly}
              @click=${() => this.setSelectedOnly(!this.selectedOnly)}
            >
              ${this.text('selectedOnly')}
            </button>`
          : nothing
      }
      ${
        this.showSelectedCount
          ? html`<span part="count">${this.countText()}</span>`
          : nothing
      }
    </div>`;
  }

  private area(name: 'header' | 'footer') {
    const hidden =
      name === 'header' ? this.hidePanelHeader : this.hidePanelFooter;
    const render =
      name === 'header' ? this.renderPanelHeader : this.renderPanelFooter;
    return html`<div part="panel-${name}" ?hidden=${hidden}>
      <slot name=${name} @slotchange=${() => this.requestUpdate()}></slot>
      ${render ? render(this.getPanelContext()) : nothing}
    </div>`;
  }

  protected override renderHeaderArea() {
    return this.area('header');
  }

  protected override renderTools() {
    return [
      this.actionsPosition === 'header' ? this.renderActionBar() : nothing,
      ...super.renderTools(),
    ];
  }

  protected override renderFooterArea() {
    return [
      this.actionsPosition === 'footer' ? this.renderActionBar() : nothing,
      this.area('footer'),
    ];
  }

  /** Header text read with the list. */
  protected override get listDescription(): string {
    if (this.hidePanelHeader) return '';
    const slot =
      this.renderRoot?.querySelector<HTMLSlotElement>('slot[name=header]');
    return (slot?.assignedNodes() ?? [])
      .map((node) => node.textContent?.trim())
      .join(' ')
      .trim();
  }

  /** Tab goes into the panel's own controls before leaving. */
  protected override tabIntoPanel(event: KeyboardEvent): boolean {
    if (event.shiftKey) return false;
    const panel = this.renderRoot.querySelector('[part=panel]');
    if (!panel) return false;
    const wanted = 'a[href], button:not(:disabled), input, [tabindex="0"]';
    const own = [
      ...panel.querySelectorAll<HTMLElement>(
        'button[part=group-label], [part=group-toggle], [part=panel-footer] :is(a[href], button), [part=actions] button:not(:disabled), [part=footer] button:not(:disabled)',
      ),
    ];
    const slotted = [
      ...this.querySelectorAll<HTMLElement>(':scope > [slot=footer]'),
    ].flatMap((node) => [
      ...(node.matches(wanted) ? [node] : []),
      ...node.querySelectorAll<HTMLElement>(wanted),
    ]);
    const target = this.hidePanelFooter ? own[0] : (slotted[0] ?? own[0]);
    if (!target) return false;
    event.preventDefault();
    target.focus();
    return true;
  }

  /** Added plus removed values of the pending choice. */
  get pendingChangeCount(): number {
    const draft = this.draft ?? this.keptDraft;
    if (!draft) return 0;
    const list = this.list;
    return (
      without(draft, list, this.equal).length +
      without(list, draft, this.equal).length
    );
  }

  get hasPendingChanges(): boolean {
    return this.pendingChangeCount > 0;
  }

  protected override renderPendingMark() {
    return this.keptDraft
      ? html`<span part="pending-mark" title=${this.text('pending')}>•</span>`
      : nothing;
  }

  protected override renderCommitBar() {
    if (!this.multiple || !this.confirmSelection) return nothing;
    const count = this.pendingChangeCount;
    return html`<div part="footer">
      <button part="cancel" type="button" @click=${() => this.cancel()}>
        ${this.text('cancel')}
      </button>
      <button
        part="apply"
        type="button"
        aria-keyshortcuts=${this.shortcutAria('apply')}
        ?disabled=${this.disableApplyWhenPristine && !count}
        @click=${() => this.done()}
      >
        ${this.text('done')}
      </button>
      ${
        this.showPendingChanges && count
          ? html`<span part="pending-count"
              >${this.text('changes', count)}</span
            >`
          : nothing
      }
    </div>`;
  }

  /** Called while the list is closing. */
  protected settleDraft(reason: WarSelectCloseDetail['reason']): void {
    const draft = this.draft;
    if (!draft || !this.hasPendingChanges) return;
    if (reason === 'locked' || reason === 'select') return;
    const action = this.pendingDismiss;
    this.emit('dismiss', { reason, action });
    if (action === 'apply') this.setList(draft, 'select', 'programmatic');
    else if (action === 'keep') this.keptDraft = draft;
  }

  protected dropKeptDraft(): void {
    this.keptDraft = undefined;
  }

  protected override apply(open: boolean): void {
    const was = this.shown;
    super.apply(open);
    if (was === open) return;
    this.onlyValues = undefined;
    this.countSaid = undefined;
    if (!open) {
      if (!this.keepSelectedOnly) this.selectedOnly = false;
      return;
    }
    const kept = this.keptDraft;
    this.keptDraft = undefined;
    if (!kept || !this.draft) return;
    this.draft = kept;
    this.computeView();
  }

  protected override narrow(items: Item[]): Item[] {
    if (!this.selectedOnly) {
      this.onlyValues = undefined;
      return items;
    }
    // Fixed when switched on, so unchecking does not make rows jump away.
    const only = (this.onlyValues ??= [...this.working]);
    return items.filter((item) => has(only, item.value, this.equal));
  }

  protected override get statusText(): string {
    const text = super.statusText;
    if (!this.selectedOnly || text !== this.text('empty')) return text;
    return this.appliedQuery
      ? this.text('emptySelectedQuery', this.appliedQuery)
      : this.text('emptySelected');
  }

  protected override withActions(view: Item[], query: string): Item[] {
    if (!this.actionItems.length) return view;
    const exact = Boolean(duplicate(this.items, query, this.locale));
    const count = view.filter((item) => item.value !== CREATE).length;
    const rows = this.actionItems
      .filter(
        (action) =>
          !(action.hideOnFilter && query) &&
          (action.visible?.(query, { count, exact }) ?? true),
      )
      .map((action): [string, Item] => {
        const label =
          typeof action.label === 'function'
            ? action.label(query)
            : action.label;
        return [
          action.position ?? 'end',
          {
            option: action.icon ? { icon: action.icon } : null,
            value: action,
            label,
            key: `action:${action.id}`,
            disabled: false,
            group: '',
            action: action.id,
          },
        ];
      });
    return [
      ...rows.filter(([at]) => at === 'start').map(([, item]) => item),
      ...view,
      ...rows.filter(([at]) => at !== 'start').map(([, item]) => item),
    ];
  }

  protected override runAction(item: Item): void {
    const action = item.value as WarSelectActionItem;
    const query = this.appliedQuery;
    if (!this.emit('action', { id: action.id, query }, { cancelable: true }))
      return;
    const result = action.handler?.(this.getPanelContext());
    if (result !== undefined && result !== null) {
      const [added] = collectItems([result], this);
      if (added) {
        this.created = [...this.created, result];
        this.setQuery('');
        this.computeView();
        if (this.multiple) this.toggleValues([added.value], 'pointer');
        else this.setValue(added.value);
      }
    }
    if (!action.keepOpen) {
      this.hide('select');
      this.focusTrigger();
    }
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (!this.shown || !this.showSelectedCount) return;
    const text = this.countText();
    const before = this.countSaid;
    this.countSaid = text;
    if (before === undefined || before === text) return;
    clearTimeout(this.countTimer);
    this.countTimer = setTimeout(() => (this.announcement = text), 300);
  }
}
