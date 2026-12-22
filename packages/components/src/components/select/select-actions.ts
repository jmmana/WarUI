import { type WarSelectCloseDetail, CREATE } from './select-types.js';
import { type Item, collectItems } from './select-model.js';
import { has } from './select-multi.js';
import { duplicate } from './select-create.js';
import { featureModule } from '../../base/features.js';
import type { PropertyValues } from 'lit';
import { SelectActionsPanel } from './select-actions-panel.js';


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

/** Header, footer, bulk actions, pending changes and command rows. */
export abstract class SelectActions extends SelectActionsPanel {

  /** Called while the list is closing. */
  protected settleDraft(reason: WarSelectCloseDetail['reason']): void {
    const draft = this.draft;
    if (!draft || !this.hasPendingChanges) return;
    if (reason === 'locked' || reason === 'select') return;
    // Without the chunk there is no Apply button, so closing keeps the picks.
    const action = featureModule(this, 'multiple') ? this.pendingDismiss : 'apply';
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


  /** Hook: filters applied before the search. */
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


  /** Hook: command rows around the options. */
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


  /** Announces the selected count shortly after it changes. */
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

