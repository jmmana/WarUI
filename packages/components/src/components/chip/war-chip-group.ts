import { type CSSResultGroup, type PropertyValues } from 'lit';

import { chipGroupStyles } from './chip-group-styles.js';

import { defineWarElement } from '../../base/registration.js';
import { LocaleController } from '../../controllers/locale-controller.js';

import { WarChip } from './war-chip.js';

import {
  type WarChipRecent,
  type ChipGroupRow,
  parseChipGroupCount,
} from './chip-group-model.js';
import { getWarChipGroupHost } from './chip-group-host.js';
import {
  parseChipGroupItems,
  getChipGroupItemIndex,
  applyChipGroupRemoveAt,
  emitChipGroupEvent,
} from './chip-group-items.js';
import {
  syncChipGroupBeforeUpdate,
  syncChipGroupAfterUpdate,
} from './chip-group-chips.js';
import {
  handleChipGroupKeydown,
  handleChipGroupChange,
  handleChipGroupRemove,
  handleChipGroupPin,
  handleChipGroupClick,
  handleChipGroupFocusin,
  handleChipGroupRovingKeydown,
} from './chip-group-handlers.js';

import {
  syncChipGroupForm,
  applyChipGroupFormReset,
  applyChipGroupFormState,
  applyChipGroupPersistedClear,
  focusChipGroup,
} from './chip-group-form.js';

import { renderChipGroup } from './chip-group-render.js';
import { WarChipGroupData } from './chip-group-data.js';
import {
  syncChipGroupListeners,
  handleChipGroupSlotChange,
} from './chip-group-listeners.js';

export type {
  WarChipGroupSelectionMode,
  WarChipRecent,
  WarChipStorage,
} from './chip-group-model.js';

let groupId = 0;

/**
 * Lays out `war-chip` children and manages their selection.
 * @tag war-chip-group
 * @attr {string} label - Visible label; it names the group for assistive technology.
 * @attr {boolean} label-hidden - Hide the label visually; it still names the group.
 * @attr {WarChipGroupSelectionMode} selection-mode - `none | single | multiple`; invalid values fall back to `none`.
 * @attr {string} value - Comma separated values of the selected chips. Unknown values are ignored.
 * @attr {boolean} required - In `single` mode the selected chip cannot be deselected by the user.
 * @attr {number} max-selected - Largest number of selected chips in `multiple` mode; invalid or 0 means no limit.
 * @attr {boolean} disabled - Disable every chip of the group.
 * @attr {boolean} readonly - Keep chips focusable but block selection and removal.
 * @attr {boolean} scrollable - Single line that scrolls horizontally, with fades and arrow buttons.
 * @attr {number} max-visible - Show only the first N chips and a `+N` button that expands the rest; invalid or 0 means no limit.
 * @attr {boolean} expanded - Show every chip even when `max-visible` is set.
 * @attr {string} more-label - Accessible name prefix of the `+N` button (default `Show more`).
 * @attr {string} less-label - Text of the button that collapses the group again (default `Show less`).
 * @attr {boolean} loading - Show skeleton chips instead of the children and mark the group busy.
 * @attr {number} loading-count - Number of skeleton chips (default 3, at most 24).
 * @attr {string} loading-label - Screen-reader text while loading (default `Loading`).
 * @attr {string} scroll-start-label - Accessible name of the scroll-to-start arrow (default `Scroll back`).
 * @attr {string} scroll-end-label - Accessible name of the scroll-to-end arrow (default `Scroll forward`).
 * @attr {string} name - Form field name. The group is form-associated: it submits one entry per value (the selected chips, or every enabled chip when `selection-mode` is `none`). Form reset restores the initial items and selection.
 * @prop {unknown[]} items - Data that renders one chip per entry (a string, a number or an object). Chips are reused on update. Invalid entries (null, arrays, empty text) are dropped. Objects map `item-label` and `item-value`, and may carry `count`, `tone`, `status`, `avatar`, `appearance`, `reason`, `variant` and `disabled`; the whole entry is the chip's `data`.
 * @attr {string} item-label - Field of an item used as the label (default `label`).
 * @attr {string} item-value - Field of an item used as the string value (default `value`; an object value falls back to the label).
 * @attr {string} item-variant - Chip variant of the item chips (default `default`; use `input` to make them removable).
 * @attr {boolean} unique - `add()` rejects an item whose value is already present.
 * @attr {boolean} filters - Filter bar: shows how many filters are active and a clear-all button, and emits `war-filters-change`.
 * @attr {string} clear-label - Text of the clear-all button (default `Clear all`).
 * @attr {string} active-label - Word after the number of active filters (default `active`).
 * @attr {boolean} disable-empty - Disable chips whose `count` is 0.
 * @attr {boolean} roving - Arrow keys, Home and End move focus among the chips; the group is a single tab stop (the active chip keeps its own buttons tabbable).
 * @attr {boolean} roving-wrap - With `roving`, the arrows wrap from the last chip to the first and back.
 * @attr {string} persist-key - Remembers items, selection and recent entries under this key in storage. Restored once, when the group first renders; unreadable or foreign data is ignored.
 * @prop {WarChipStorage | null} storage - Storage used by `persist-key`; defaults to `localStorage` when it is available. `null` turns persistence off.
 * @prop {WarChipRecent[]} recent - Recent or saved entries shown after the other chips as clickable input chips with pin and remove actions. Pinned entries come first and are kept; duplicates are merged.
 * @attr {number} max-recent - Largest number of recent entries (default 5); invalid or 0 means 5.
 * @slot - `war-chip` elements, in the order they are shown.
 * @fires {CustomEvent<{value:string[],mode:string}>} war-selection-change - The selection of the group changed through user input.
 * @fires {CustomEvent<{value:string,label:string,data:unknown,index:number}>} war-add - Cancelable, before `add()` appends an item.
 * @fires {CustomEvent<{value:string,label:string,data:unknown,index:number}>} war-remove - Cancelable, before a chip is removed (remove button, Backspace, Delete or `remove()`). Chips of `items` and `recent` are removed unless it is cancelled; chips written in markup are left to the host.
 * @fires {CustomEvent<{values:string[],count:number}>} war-clear - Cancelable, before `clear()` empties the items and the selection.
 * @fires {CustomEvent<{items:unknown[],reason:string}>} war-items-change - After the items changed; `reason` is `add`, `remove`, `clear` or `reset`. Order of one change: `war-add`/`war-remove`/`war-clear` (cancelable) then the change, then `war-items-change`, then `war-filters-change`. A throwing listener never stops the change.
 * @fires {CustomEvent<{count:number,values:string[],reason:string}>} war-filters-change - With `filters`, after an item or the selection changed; `reason` is `add`, `remove`, `clear` or `select`.
 * @fires {CustomEvent<{recent:WarChipRecent[],reason:string}>} war-recent-change - After a recent entry was added, removed, pinned or unpinned (`add`, `remove`, `pin`, `unpin`).
 * @fires {CustomEvent<{value:string,label:string,data:unknown}>} war-recent-select - A recent chip was activated.
 * @fires {CustomEvent<{component:string,action:string}>} war-interaction - Plain, content-free report of a user or API action (`add`, `remove`, `clear`, `select`, `recent-add`, `recent-remove`, `recent-select`, `recent-pin`) so the host can measure itself. The library sends nothing anywhere; a disabled group reports nothing.
 * @fires {CustomEvent<{expanded:boolean}>} war-expand - The +N button expanded or collapsed the group.
 * @csspart base - Container of label and chips.
 * @csspart label - Visible label.
 * @csspart chips - Row of chips.
 * @csspart more - The `+N` / `Show less` button.
 * @csspart scroll-start - Arrow towards the start of a scrollable group.
 * @csspart scroll-end - Arrow towards the end of a scrollable group.
 * @csspart skeleton - Skeleton chip shown while loading.
 * @csspart filters - Filter bar footer with the status and the clear button.
 * @csspart filters-status - Live region with the number of active filters.
 * @csspart clear - Clear-all button.
 * @cssprop --war-chip-group-gap - Space between chips (default `--war-space-sm`).
 */
export class WarChipGroup extends WarChipGroupData {
  static development = false;

  static readonly formAssociated = true;

  static override styles: CSSResultGroup = chipGroupStyles;

  private readonly labelId = `war-chip-group-${++groupId}`;
  private resizeObserver: ResizeObserver | undefined;
  private readonly language = new LocaleController(this);
  private readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
  private formDisabled = false;
  private rows: ChipGroupRow[] = [];
  private pools = {
    items: new Map<string, WarChip>(),
    recent: new Map<string, WarChip>(),
  };
  private itemChips: WarChip[] = [];
  private recentChips: WarChip[] = [];
  private defaults: {
    items: unknown[];
    value: string[];
    recent: WarChipRecent[];
  } = { items: [], value: [], recent: [] };
  private persistReady = false;
  private activeChip: WarChip | undefined;
  private pendingFocus: number | undefined;

  /** The chips of the group, in document order. */
  get chips(): WarChip[] {
    return [...this.children].filter(
      (child): child is WarChip => child.localName === 'war-chip',
    );
  }

  /** Number of chips hidden by `max-visible` (0 when expanded or unlimited). */
  get hiddenCount(): number {
    const limit = this.limit;
    return limit > 0 && !this.expanded
      ? Math.max(0, this.chipCount - limit)
      : 0;
  }

  private get limit(): number {
    return parseChipGroupCount(this.maxVisible, 0);
  }

  connectedCallback(): void {
    super.connectedCallback();
    syncChipGroupListeners(getWarChipGroupHost(this));
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    syncChipGroupBeforeUpdate(getWarChipGroupHost(this), changed);
  }

  protected override updated(changed: PropertyValues<this>): void {
    syncChipGroupAfterUpdate(getWarChipGroupHost(this), changed);
  }

  private readonly handleSlotChange = (): void =>
    handleChipGroupSlotChange(getWarChipGroupHost(this));

  /**
   * Arrow keys move focus between chips along the reading direction of the
   * focused chip: in right-to-left text ArrowLeft goes to the next chip.
   * With `roving` set, `handleRovingKeydown` takes over instead.
   */
  private readonly handleKeydown = (event: KeyboardEvent): void =>
    handleChipGroupKeydown(getWarChipGroupHost(this), event);

  private readonly handleChipChange = (event: Event): void =>
    handleChipGroupChange(getWarChipGroupHost(this), event);

  /** Clears the selection programmatically, whatever `required` says. */
  reset(): void {
    this.value = [];
  }

  /** Reports a content-free interaction to the host. */
  private emitInteraction(action: string): void {
    if (this.disabled) return;
    emitChipGroupEvent(getWarChipGroupHost(this), 'interaction', {
      component: 'war-chip-group',
      action,
    });
  }

  /**
   * Removes the item that is the given object or has the given value (first match). Returns false when none matches or `war-remove` was cancelled.
   * Called without an argument it keeps the native meaning and removes the group from the document.
   */
  override remove(...target: [item?: unknown]): boolean {
    if (target.length === 0) {
      super.remove();
      return true;
    }
    parseChipGroupItems(getWarChipGroupHost(this));
    return applyChipGroupRemoveAt(
      getWarChipGroupHost(this),
      getChipGroupItemIndex(getWarChipGroupHost(this), target[0]),
    );
  }

  private readonly handleChipRemove = (event: Event): void =>
    handleChipGroupRemove(getWarChipGroupHost(this), event);

  private readonly handleChipPin = (event: Event): void =>
    handleChipGroupPin(getWarChipGroupHost(this), event);

  private readonly handleChipClick = (event: Event): void =>
    handleChipGroupClick(getWarChipGroupHost(this), event);

  private readonly handleFocusin = (event: Event): void =>
    handleChipGroupFocusin(getWarChipGroupHost(this), event);

  private readonly handleRovingKeydown = (event: KeyboardEvent): void =>
    handleChipGroupRovingKeydown(getWarChipGroupHost(this), event);

  /** Focuses the active chip, or the first one that can take focus. Does nothing before the chips exist. */
  override focus(options?: FocusOptions): void {
    focusChipGroup(getWarChipGroupHost(this), options);
  }

  /** The form that owns the group, if any. */
  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }

  formResetCallback(): void {
    applyChipGroupFormReset(getWarChipGroupHost(this));
  }

  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
    syncChipGroupForm(getWarChipGroupHost(this));
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    applyChipGroupFormState(getWarChipGroupHost(this), state);
  }

  /** Forgets what `persist-key` stored. */
  clearPersisted(): void {
    applyChipGroupPersistedClear(getWarChipGroupHost(this));
  }

  private get scroller(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('[part="chips"]');
  }

  override render() {
    return renderChipGroup(getWarChipGroupHost(this));
  }
}

// The group draws chips from `items`, so it registers them itself: by name,
// which a bundler keeps when it drops side-effect imports.
defineWarElement('chip', WarChip);
defineWarElement('chip-group', WarChipGroup);
