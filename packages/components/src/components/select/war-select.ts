import { type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { type WarSelectLoader } from './select-loader.js';
import { same, type WarSelectAccessor } from './select-model.js';
import {
  type WarSelectMessageOverrides,
  type WarSelectMessages,
} from './select-messages.js';
import {} from './select-multi.js';
import { type WarSelectFilter } from './select-search.js';
import { reveal as revealRow } from './select-virtual.js';

import {
  type WarSelectChangeDetail,
  type WarSelectCloseDetail,
  type WarSelectOptionState,
  type WarSelectValidator,
} from './select-types.js';
import { SelectPersist } from './select-persist.js';

export type {
  WarSelectAccessor,
  WarSelectFilter,
  WarSelectLoader,
  WarSelectMessageOverrides,
  WarSelectMessages,
};

export type {
  WarSelectChangeDetail,
  WarSelectCloseDetail,
  WarSelectOptionState,
  WarSelectValidator,
};

/**
 * Single or multiple dropdown select with tags, creatable options, virtual scrolling, search, async loading, validation, native form participation and full keyboard support.
 *
 * `options` accepts strings, numbers, objects, or groups shaped `{ label, options }`.
 * Like a native select, `value` always holds the current selection and `default-value` sets the initial one
 * (the React adapter keeps a controlled `value` until the app changes it). `null` means no selection unless an option has that value.
 *
 * @tag war-select
 * @slot prefix - Content before the selected value.
 * @slot suffix - Content or actions after the trigger.
 * @slot header - Content above the list.
 * @slot footer - Content below the list.
 * @fires {CustomEvent<{ value: unknown, expanded: boolean }>} war-tree-toggle - A tree node was opened or closed.
 * @fires {CustomEvent<{ value: unknown, error: unknown }>} war-tree-error - Children of a node could not be loaded.
 * @csspart tree-toggle - Expand button of a tree node.
 * @fires {CustomEvent<{ values: unknown[], policy: string }>} war-selection-orphaned - New options no longer hold a chosen value.
 * @fires {CustomEvent<{ value: unknown, index: number, height: number }>} war-item-measured - A virtual row was measured.
 * @fires {CustomEvent<{ height: number, width: number }>} war-viewport-resize - The virtual list was resized.
 * @fires {CustomEvent<{ count: number, duration: number }>} war-index-built - Search keys were built for options.
 * @fires {CustomEvent<{ key: unknown, count: number }>} war-option-render - An option row was rendered, with how many times so far.
 * @fires {CustomEvent<{ added: unknown, removed: unknown, updated: unknown, moved: unknown }>} war-options-change - With `diff-mode`, what changed in the options.
 * @fires {CustomEvent<{ previous: string, kind: string }>} war-source-change - Another kind of source was bound.
 * @fires {CustomEvent<{ error: unknown }>} war-source-error - A source failed.
 * @csspart orphan - Badge of a kept value that is no longer offered.
 * @fires {CustomEvent<{ state: object, source: string }>} war-state-restore - State was restored.
 * @fires {CustomEvent<{ state: object }>} war-persist - State was written to storage.
 * @fires {CustomEvent<{ reason: string, error: unknown }>} war-persist-error - Storage failed; the select keeps working.
 * @fires {CustomEvent<{ term: string }>} war-recent-search-select - A recent search was run again.
 * @fires {CustomEvent<{ terms: string[] }>} war-recent-searches-change - The recent searches changed.
 * @fires {CustomEvent<{ canUndo: boolean, canRedo: boolean }>} war-history-change - The undo history changed.
 * @fires {CustomEvent<{ value: unknown }>} war-removal-undone - A removal was undone.
 * @fires {CustomEvent<void>} war-undo-expired - The undo prompt timed out.
 * @csspart undo - Undo prompt after a removal.
 * @fires {CustomEvent<{ values: unknown[] }>} war-before-select-all - Cancelable, before select-all.
 * @fires {CustomEvent<{ values: unknown[], selected: boolean }>} war-select-all - Select-all ran.
 * @fires {CustomEvent<{ values: unknown[] }>} war-before-clear-all - Cancelable, before clear-all.
 * @fires {CustomEvent<{ value: unknown[] }>} war-clear-all - Clear-all ran.
 * @fires {CustomEvent<{ max: number }>} war-limit-reached - Select-all stopped at `max-selected`.
 * @fires {CustomEvent<{ group: string, selected: boolean }>} war-group-select-all - A group was selected or cleared by method.
 * @fires {CustomEvent<{ selectedOnly: boolean }>} war-selected-only-change - The selected-only view was toggled.
 * @fires {CustomEvent<{ value: unknown }>} war-before-apply - Cancelable, before a pending choice is applied.
 * @fires {CustomEvent<{ value: unknown, previousValue: unknown }>} war-apply - A pending choice was applied.
 * @fires {CustomEvent<{ value: unknown }>} war-cancel - A pending choice was cancelled.
 * @fires {CustomEvent<{ reason: string, action: string }>} war-dismiss - The list closed with pending changes.
 * @fires {CustomEvent<{ id: string, query: string }>} war-action - Cancelable, a command row was run.
 * @csspart panel-header - Area above the list.
 * @csspart panel-footer - Area below the list.
 * @csspart actions - Bulk action bar.
 * @csspart clear-all - Clear-all button.
 * @csspart selected-only - Selected-only toggle.
 * @csspart count - Selected count.
 * @fires {CustomEvent<{ buffer: string }>} war-typeahead - The type-ahead word changed.
 * @fires {CustomEvent<{ query: string, count: number }>} war-filter - Local filtering ran.
 * @fires {CustomEvent<{ placement: 'top' | 'bottom' }>} war-placement-change - The list flipped to the other side of the trigger.
 * @fires {CustomEvent<{ action: string, key: string, ctrlKey: boolean, shiftKey: boolean, altKey: boolean, metaKey: boolean }>} war-key-action - Cancelable, before a list key such as ArrowDown or Home acts.
 * @fires {CustomEvent<{ phase: string, duration: number, count: number }>} war-perf - Local timing of a view computation, when `instrument` is set.
 * @fires {CustomEvent<{ query: string }>} war-load-start - The loader was called.
 * @fires {CustomEvent<{ stage: string, query: string, duration: number, attempt: number, count?: number, error?: unknown }>} war-request - A loader request changed stage: start, success, error, cancel, cache-hit, retry or revalidate.
 * @fires {CustomEvent<{ page: number, count: number }>} war-load-more - A further page arrived.
 * @csspart load-more - Button that loads the next page.
 * @csspart list-end - End of a paged list.
 * @csspart total - How many options are loaded.
 * @fires {CustomEvent<{ group: string, expanded: boolean, collapsedGroups: string[] }>} war-group-toggle - A group was opened or closed.
 * @fires {CustomEvent<{ action: string, value: unknown, option: unknown }>} war-option-action - A control inside an option was used.
 * @csspart avatar - Picture or initials of an option.
 * @csspart option-action - Control inside an option.
 * @csspart group-count - Count in a group heading.
 * @csspart group-toggle - Collapse button of a selectable group heading.
 * @fires {CustomEvent<{ value: unknown, option: unknown }>} war-before-remove - Cancelable, before a tag is removed.
 * @fires {CustomEvent<{ text: string }>} war-before-create - Cancelable, before an option is created.
 * @fires {CustomEvent<{ value: unknown, option: unknown }>} war-create - An option was created.
 * @fires {CustomEvent<{ value: unknown, option: unknown, method: string }>} war-remove - A value was removed from a multiple selection.
 * @fires {CustomEvent<{ relatedTarget: EventTarget | null }>} war-focus - Focus entered the control.
 * @fires {CustomEvent<{ relatedTarget: EventTarget | null }>} war-blur - Focus left the control.
 * @fires {CustomEvent<{ page: number }>} war-scroll-end - The list was scrolled near its end.
 * @fires {CustomEvent<{ value: unknown }>} war-highlight-change - Another option became active.
 * @fires {CustomEvent<void>} war-ready - The first render and load finished.
 * @fires {CustomEvent<void>} war-destroy - The element was removed.
 * @fires {CustomEvent<{ value: unknown, reason: string }>} war-selection-rejected - A choice was refused.
 * @fires {CustomEvent<{ value: unknown, replaced: unknown[] }>} war-selection-replaced - A choice removed others.
 * @fires {CustomEvent<{ value: unknown }>} war-option-state-change - An option state changed from code.
 * @fires {CustomEvent<{ parent: unknown, count: number }>} war-dependency-change - A dependent select was filled again.
 * @fires {CustomEvent<{ count: number }>} war-availability-resolved - `resolveAvailability` answered.
 * @fires {CustomEvent<{ values: unknown[] }>} war-recent-change - The recent choices changed.
 * @fires {CustomEvent<{ values: unknown[] }>} war-pin-change - The pinned options changed.
 * @fires {CustomEvent<{ id: string }>} war-sort-change - Another sort was chosen.
 * @fires {CustomEvent<{ value: unknown, from: number, to: number }>} war-reorder - A chosen value was moved.
 * @csspart reason - Why an option is disabled.
 * @csspart pin - Pin toggle of an option.
 * @csspart sort-menu - Sort switcher.
 * @csspart unavailable - Show-unavailable toggle.
 * @csspart inspector - Availability trace.
 * @csspart tags - Chips of a multiple selection.
 * @csspart tag - One chip.
 * @csspart tag-remove - Remove button of a chip.
 * @csspart more - The `+N` button.
 * @csspart select-all - Tri-state select-all checkbox.
 * @csspart notice - Limit and creation messages.
 * @csspart description - Secondary text of an option.
 * @csspart icon - Icon of an option.
 * @csspart badge - Badge of an option.
 * @csspart footer - Done and cancel buttons.
 * @fires {CustomEvent<WarSelectChangeDetail>} war-change - The value changed through the user, `clear()`, `setValue()` or reset.
 * @fires {CustomEvent<WarSelectChangeDetail>} war-before-change - Cancelable, before the value changes.
 * @fires {CustomEvent<void>} war-before-open - Cancelable, before the list opens.
 * @fires {CustomEvent<void>} war-open - The list opened.
 * @fires {CustomEvent<WarSelectCloseDetail>} war-before-close - Cancelable, before the list closes.
 * @fires {CustomEvent<WarSelectCloseDetail>} war-close - The list closed.
 * @fires {CustomEvent<{ query: string }>} war-search - The search query changed.
 * @fires {CustomEvent<{ query: string, count: number }>} war-load - The loader resolved.
 * @fires {CustomEvent<{ query: string, error: unknown }>} war-load-error - The loader failed.
 * @csspart label - Visible label.
 * @csspart trigger - The combobox button.
 * @csspart value - Text of the selected option.
 * @csspart placeholder - Text shown while nothing is selected.
 * @csspart clear - Button that clears the selection.
 * @csspart panel - The popup.
 * @csspart search - Search field inside the popup.
 * @csspart listbox - The option list.
 * @csspart group-label - Heading of a group.
 * @csspart option - One option.
 * @csspart message - Loading, empty and error text.
 * @csspart retry - Button that repeats a failed load.
 * @csspart hint - Helper text.
 * @csspart error - Error message.
 */
export class WarSelect extends SelectPersist {
  /** Loaded when one of their properties is set; `select/full` loads all. */
  static override features = {
    multiple: {
      props: { multiple: false },
      load: () => import('./features/multiple.js'),
    },
    /** Optional public tree methods; loaded by the first call to one of them. */
    api: {
      props: {},
      load: () => import('./features/api.js'),
    },
  };

  /** Applies a pending multiple selection and closes. */
  done(): void {
    const draft = this.draft;
    const finish = () => {
      this.draft = undefined;
      this.dropKeptDraft();
      this.hide('select');
      if (draft) {
        const previousValue = this.getValue();
        this.actionName = 'apply';
        this.setList(draft, 'select', 'pointer');
        this.actionName = 'option';
        this.emit('apply', { value: draft, previousValue });
      }
      this.focusTrigger();
    };
    if (!draft) return finish();
    this.guard('before-apply', { value: draft }, finish);
  }

  /** Drops a pending multiple selection and closes. */
  cancel(): void {
    if (this.draft) this.emit('cancel', { value: this.getValue() });
    this.draft = undefined;
    this.dropKeptDraft();
    this.hide('escape');
    this.focusTrigger();
  }

  /** Changes the value and reports it with reason `api`. */
  setValue(value: unknown): void {
    if (!this.isSame(value, this.getValue()))
      this.commit(value, 'api', 'programmatic');
  }

  /** Restores the default value and the pristine validation state. */
  reset(): void {
    this.formResetCallback();
  }

  /** Whether the value differs from the default one. */
  get dirty(): boolean {
    return !this.isSame(this.getValue(), this.initial);
  }

  /** Whether focus has entered and left the control. */
  get touched(): boolean {
    return this.touchedState;
  }

  /** The option object of the current value, or `null`. */
  get selectedOption(): unknown {
    return this.selected?.option ?? null;
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }

  get validity(): ValidityState | undefined {
    return this.internals?.validity;
  }

  get validationMessage(): string {
    return this.internals?.validationMessage ?? '';
  }

  checkValidity(): boolean {
    this.syncForm();
    return this.internals?.checkValidity?.() ?? !this.problem;
  }

  reportValidity(): boolean {
    this.syncForm();
    return this.internals?.reportValidity?.() ?? !this.problem;
  }

  /** Closes the list unless vetoed. */
  hide(reason: WarSelectCloseDetail['reason'] = 'api'): void {
    if (!this.shown) return;
    const allowed = this.emit(
      'before-close',
      { reason },
      { cancelable: reason !== 'locked' },
    );
    if (!allowed) return;
    this.open = false;
    this.closeReason = reason;
    this.takeQuery(reason);
    this.settleDraft(reason);
    this.apply(false);
    this.emit('close', { reason });
  }

  toggle(): void {
    if (this.shown) this.hide();
    else this.show();
  }

  /** Sets the search query, opening the list. */
  search(query: string): void {
    this.show();
    this.setQuery(query);
  }

  /** Drops cached results and loads again. */
  reload(): void {
    this.requests.clear();
    this.load(this.appliedQuery);
  }

  formResetCallback(): void {
    const next = this.resetValue;
    if (!this.isSame(next, this.getValue()))
      this.commit(next, 'reset', 'programmatic');
    this.reveal = false;
    this.touchedState = false;
    this.afterReset();
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  formStateRestoreCallback(state: unknown): void {
    if (!this.restoreState) return;
    this.value =
      this.items.find((item) => this.formText(item.value) === state)?.value ??
      state;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const saved = this.storage?.get();
    if (saved) this.recentValues = saved;
    this.disposables.add(() => {
      clearTimeout(this.typedTimer);
      clearTimeout(this.searchTimer);
      this.requests.cancel();
      this.unlisten();
      this.shown = false;
      this.open = false;
    });
  }

  private keptScroll = -1;
  private viewport: ResizeObserver | undefined;
  private watchedForm: HTMLFormElement | null = null;
  private readonly revalidate = (event: Event) => {
    const name = (event.target as HTMLInputElement | null)?.name;
    if (name && this.dependsOn.includes(name)) this.syncForm();
  };

  override disconnectedCallback(): void {
    this.watchedForm?.removeEventListener('change', this.revalidate);
    this.watchedForm = null;
    this.viewport?.disconnect();
    this.viewport = undefined;
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    if (this.preserveScrollOnUpdate && this.shown && changed.has('options'))
      this.keptScroll =
        this.renderRoot.querySelector<HTMLElement>('[part=listbox]')
          ?.scrollTop ?? -1;
    if (!this.hasUpdated && this.value === undefined) this.value = this.initial;
    if (changed.has('loader') && this.hasUpdated) {
      this.requests.clear();
      this.warmed = false;
      this.loaded = undefined;
      this.pending = false;
      if (this.shown) this.load(this.appliedQuery);
    }
    const began = this.instrument ? performance.now() : 0;
    this.computeView();
    if (this.instrument)
      this.emit('perf', {
        phase: 'view',
        duration: performance.now() - began,
        count: this.view.length,
      });
    this.toggleAttribute('virtual-active', this.virtualised);
    if (this.locked) {
      this.hide('locked');
      this.open = false;
    } else if (this.open !== this.shown) this.apply(this.open);
    this.resolveMissing();
    this.settleSelection();
    this.settleSource();
  }

  protected resolveMissing(): void {
    const value = this.getValue();
    if (!this.resolveValue || this.empty || this.selected) return;
    if (same(this.resolving, value)) return;
    this.resolving = value;
    void this.resolveValue(value).then(
      (option) => (this.resolved = option),
      () => undefined,
    );
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.syncForm();
    const form = this.internals?.form ?? this.closest('form');
    if (form !== this.watchedForm) {
      this.watchedForm?.removeEventListener('change', this.revalidate);
      form?.addEventListener('change', this.revalidate);
      this.watchedForm = form;
    }
    if (!this.shown) return;
    if (this.keptScroll >= 0) {
      const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
      if (list) list.scrollTop = this.keptScroll;
      this.keptScroll = -1;
    }
    this.measureRows();
    this.place();
    const panel = this.renderRoot.querySelector('[part=panel]');
    if (!this.observer && panel && typeof ResizeObserver === 'function') {
      this.observer = new ResizeObserver(() => this.place());
      this.observer.observe(this);
    }
    const listbox = this.renderRoot.querySelector('[part=listbox]');
    if (!this.viewport && listbox && typeof ResizeObserver === 'function') {
      let width = -1;
      this.viewport = new ResizeObserver(() => {
        if (!this.virtualised) return;
        const box = listbox as HTMLElement;
        if (this.measureItems && width >= 0 && box.clientWidth !== width)
          this.measured.clear();
        width = box.clientWidth;
        this.emit('viewport-resize', {
          height: box.clientHeight,
          width,
        });
        this.requestUpdate();
      });
      this.viewport.observe(listbox);
    }
    if (this.active < 0) return;
    if (!this.virtualised) {
      this.renderRoot
        .querySelector(`#${this.uid}-option-${this.active}`)
        ?.scrollIntoView?.({ block: 'nearest' });
    } else if (changed.has('active')) {
      const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
      const next = revealRow(
        this.active,
        this.scrolled,
        this.listHeight,
        this.rowHeight,
      );
      if (!list || next === this.scrolled) return;
      list.scrollTop = next;
      this.scrolled = next;
    }
  }
}

defineWarElement('select', WarSelect);
