import type { WarSelectAccessor } from './select-model.js';
import type { WarSelectFilter } from './select-search.js';
import type { WarSelectLoader } from './select-load-cache.js';
import type { WarSelectMessageOverrides, WarSelectMessages } from './select-messages.js';
import type { WarSelectChangeDetail, WarSelectCloseDetail, WarSelectOptionState, WarSelectValidator } from './select-types.js';
import { defineFeatures } from '../../base/features.js';
import type { PropertyValues } from 'lit';
import { reveal as revealRow } from './select-virtual.js';
import { defineWarElement } from '../../base/registration.js';
import { SelectForm } from './select-form.js';
import {} from './select-multi.js';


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
export class WarSelect extends SelectForm {
  /** Loaded when one of their properties is set; `select/full` loads all. */
  static override features = defineFeatures({
    multiple: {
      props: { multiple: false },
      load: () => import('./features/multiple.js'),
    },
    // Fetched by `willUpdate`, so setting `loader` again never replays it.
    loader: {
      props: [] as string[],
      load: () => import('./features/loader.js'),
    },
  });


  /** Restores the saved signature when the element connects. */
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


  /** Aborts any handoff in progress when the element disconnects. */
  override disconnectedCallback(): void {
    this.watchedForm?.removeEventListener('change', this.revalidate);
    this.watchedForm = null;
    this.viewport?.disconnect();
    this.viewport = undefined;
    super.disconnectedCallback();
  }


  /** Syncs the form and restores scroll after a render. */
  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.syncForm();
    this.syncWatchedForm();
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
    this.measureViewport(listbox);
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

  /** Moves the change listener to the form the select now belongs to. */
  private syncWatchedForm() {
    const form = this.internals?.form ?? this.closest('form');
    if (form !== this.watchedForm) {
      this.watchedForm?.removeEventListener('change', this.revalidate);
      form?.addEventListener('change', this.revalidate);
      this.watchedForm = form;
    }
  }

  /** Observes the list size and reports viewport resizes. */
  private measureViewport(listbox: Element | null) {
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
  }
}


defineWarElement('select', WarSelect);
