import type { MultiSelectTagAction } from './ms-pointer.js';
import type { MultiSelectHost } from './multi-select-host.js';
import { MsI18n } from './ms-i18n.js';
import { multiSelectHelpRows } from './ms-keys.js';
import { multiSelectTagActions } from './ms-pointer.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { handleChipDragEnd, handleChipDragLeave, handleChipDragOver, handleChipDragStart, handleChipDrop, handleChipPointerDown } from './multi-select-chip-gestures.js';
import { labelOf } from './multi-select-accessibility.js';
import { touchMove, touchEnd } from './multi-select-pointer.js';
import { unresolvedMark } from './multi-select-render-options.js';

/** Executes chipText for WarMultiSelect. */
export function getChipText(host: MultiSelectHost, value: unknown) {
  const label = labelOf(host, value);
  return host.tagTemplate ? host.tagTemplate(value, label) : label;
}

/** Executes removeChip for WarMultiSelect. */
export function removeChip(host: MultiSelectHost, value: unknown, index: number): void {
  if (!host.emit('tag-remove', { value, index }, { cancelable: true }))
    return;
  host.model.deselect(value);
}

/** Executes editCreated for WarMultiSelect. */
export function handleEditCreated(host: MultiSelectHost, value: unknown): boolean {
  if (!host.createdValues.has(value) || host.model.isLocked(value))
    return false;
  if (!host.model.deselect(value, 'api')) return false;
  host.createdValues = new Set(
    [...host.createdValues].filter((v) => v !== value),
  );
  host.setFilter(labelOf(host, value));
  host.input?.focus();
  return true;
}

/** Executes renderKeyHelp for WarMultiSelect. */
export function renderKeyHelp(host: MultiSelectHost) {
  return html`<div
    part="key-help"
    role="dialog"
    aria-label="Keyboard shortcuts"
  >
    <dl>
      ${multiSelectHelpRows(host.keyBindings, host.apple).map(
        (row) =>
          html`<dt>${row.label}</dt>
            <dd>${row.keys.join(' / ')}</dd>`,
      )}
    </dl>
  </div>`;
}

/** Executes renderChips for WarMultiSelect. */
export function renderChips(host: MultiSelectHost, values: readonly unknown[]) {
  if (host.displayMode === 'text')
    return values.length === 0
      ? nothing
      : html`<span part="summary"
          >${values.map((v) => labelOf(host, v)).join(', ')}</span
        >`;
  if (host.displayMode === 'count')
    return values.length === 0
      ? nothing
      : html`<span part="summary"
          >${host.countText.replace('{n}', String(values.length))}</span
        >`;
  const limit =
    host.tagOverflow === 'collapse' && !host.focused && !host.expanded
      ? (host.maxTagCount ?? 1)
      : host.expanded
        ? undefined
        : host.maxTagCount;
  const shown =
    limit !== undefined && values.length > limit
      ? values.slice(0, limit)
      : values;
  const hidden = values.length - shown.length;
  const locked = host.locked;
  return html`${shown.map((value, index) => renderChip(host, value, index, locked))}
  ${renderOverflowButton(host, hidden, values.length)}
  ${renderClearButton(host, values, locked)}`;
}

/** Renders one removable chip with its drag, touch and keyboard handlers. */
function renderChip(host: MultiSelectHost, value: unknown, index: number, locked: boolean) {
    const fixed = locked || host.model.isLocked(value);
    const color = host.tagColorOf?.(value);
    const pinned = host.pinnedValues.includes(value);
    const drag = host.reorderable && !locked && !pinned;
  return html`<span
    part=${fixed && !locked ? 'chip chip-locked' : 'chip'}
    data-unresolved=${ifDefined(unresolvedMark(host, value))}
    data-pinned=${ifDefined(pinned ? '' : undefined)}
    @contextmenu=${(e: Event) => onTagContextMenu(host, e, index)}
    data-lifted=${ifDefined(host.touchLift === index ? '' : undefined)}
    @pointermove=${(e: PointerEvent) => touchMove(host, e)}
    @pointerup=${() => touchEnd(host, true)}
    @pointercancel=${() => touchEnd(host, false)}
    @touchmove=${(e: TouchEvent) => {
      if (host.touchLift >= 0 && e.cancelable) e.preventDefault();
    }}
    @pointerdown=${(e: PointerEvent) => handleChipPointerDown(host, e, index, drag)}
    data-color=${ifDefined(color)}
    draggable=${ifDefined(drag ? 'true' : undefined)}
    @click=${() => host.emit('tag-click', { value, index })}
    @dblclick=${() => host.editCreated(value)}
    tabindex="-1"
    @keydown=${(e: KeyboardEvent) => host.handleChipKeydownEvent(e, value, index)}
    @dragstart=${(e: DragEvent) => handleChipDragStart(host, e, index)}
    @dragover=${(e: DragEvent) => handleChipDragOver(host, e, index)}
    @dragleave=${(e: DragEvent) => handleChipDragLeave(e)}
    @drop=${(e: DragEvent) => handleChipDrop(host, e, index)}
    @dragend=${(e: DragEvent) => handleChipDragEnd(host, e)}
  >
  ${renderChipContent(host, value, index, fixed)}
  </span>`;
}

/** Renders the spinner, label, created badge and remove button inside a chip. */
function renderChipContent(host: MultiSelectHost, value: unknown, index: number, fixed: boolean) {
  return html`
    ${
      host.pendingValues.has(value)
        ? html`<span
            part="chip-spinner"
            role="progressbar"
            aria-label="Saving"
          ></span>`
        : nothing
    }
    <span
      part="chip-label"
      title=${labelOf(host, value)}
      data-truncate=${ifDefined(host.tagMaxWidth > 0 && host.truncate !== 'none' ? host.truncate : undefined)}
      >${
        host.bidiIsolation
          ? html`<bdi>${getChipText(host, value)}</bdi>`
          : getChipText(host, value)
      }</span
    >
    ${
      host.createdBadge && host.createdValues.has(value)
        ? html`<span part="chip-badge">${host.createdBadgeText}</span>`
        : nothing
    }
    ${
      fixed
        ? nothing
        : html`<button
            part="chip-remove"
            type="button"
            tabindex="-1"
            aria-label="Remove ${labelOf(host, value)}"
            @click=${(e: Event) => {
              e.stopPropagation();
              removeChip(host, value, index);
            }}
          >
            ×
          </button>`
    }`;
}

/** Renders the "+n more" or "Show less" button of the collapsed chip list. */
function renderOverflowButton(host: MultiSelectHost, hidden: number, total: number) {
  return hidden > 0
      ? html`<button
          part="overflow"
          type="button"
          aria-expanded="false"
          aria-label=${new MsI18n(host.locale || 'en').t('overflow', { n: hidden })}
          @click=${() => (host.expanded = true)}
        >
          ${host.overflowText.replace('{n}', String(hidden))}
        </button>`
      : host.expanded &&
          host.maxTagCount !== undefined &&
          total > host.maxTagCount
        ? html`<button
            part="overflow"
            type="button"
            aria-expanded="true"
            @click=${() => (host.expanded = false)}
          >
            Show less
          </button>`
        : nothing;
}

/** Renders the button that clears every removable chip. */
function renderClearButton(host: MultiSelectHost, values: readonly unknown[], locked: boolean) {
  return host.clearable && !locked && values.some((v) => !host.model.isLocked(v))
      ? html`<button
          part="clear"
          type="button"
          aria-label="Clear all selections"
          @click=${host.onClear}
        >
          ×
        </button>`
      : nothing;
}

/** Handles onClear callback for WarMultiSelect. */
export function onClear(host: MultiSelectHost): void {
  if (host.model.clear())
    host.emit('clear', { value: [...host.model.values] });
  host.input?.focus();
}

/** Executes tagAction for WarMultiSelect. */
export function handleTagAction(host: MultiSelectHost, action: MultiSelectTagAction, index: number): boolean {
  const values = host.model.values;
  const value = values[index];
  host.menuIndex = -1;
  if (index < 0 || index >= values.length) return false;
  if (action === 'remove') {
    removeChip(host, value, index);
    return true;
  }
  if (action === 'pin') {
    host.pinnedValues = host.pinnedValues.includes(value)
      ? host.pinnedValues.filter((v) => v !== value)
      : [...host.pinnedValues, value];
    host.emit('pin-change', { pinned: host.pinnedValues });
    return true;
  }
  return host.moveValue(index, action === 'start' ? 0 : values.length - 1);
}

/** Executes onTagContextMenu for WarMultiSelect. */
export function onTagContextMenu(host: MultiSelectHost, event: Event, index: number): void {
  if (!host.tagMenu || host.locked) return;
  event.preventDefault();
  host.menuIndex = index;
}

/** Executes renderTagMenu for WarMultiSelect. */
export function renderTagMenu(host: MultiSelectHost) {
  if (host.menuIndex < 0) return nothing;
  const index = host.menuIndex;
  const value = host.model.values[index];
  const labels: Record<MultiSelectTagAction, string> = {
    remove: 'Remove',
    start: 'Move to start',
    end: 'Move to end',
    pin: host.pinnedValues.includes(value) ? 'Unpin' : 'Pin',
  };
  return html`<div part="tag-menu" role="menu">
    ${multiSelectTagActions(
      index,
      host.model.size,
      host.pinnedValues.includes(value),
    ).map(
      (a) =>
        html`<button
          part="tag-menu-item"
          role="menuitem"
          type="button"
          @mousedown=${(e: Event) => e.preventDefault()}
          @click=${() => host.tagAction(a, index)}
        >
          ${labels[a]}
        </button>`,
    )}
  </div>`;
}

export * from './multi-select-chip-gestures.js';
