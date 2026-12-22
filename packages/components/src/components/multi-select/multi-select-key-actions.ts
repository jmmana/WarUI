import { create } from './multi-select-creation.js';
import { bulk } from './multi-select-selection.js';
import { type MultiSelectKeyAction } from './ms-keys-chords.js';
import { multiSelectEdge, multiSelectEscapeStage, multiSelectPageStep, multiSelectPageTarget, multiSelectTagMove } from './ms-keys.js';
import type { MultiSelectHost } from './multi-select-host.js';
import { isRtl } from './multi-select-accessibility.js';
import { focusTag } from './multi-select-focus.js';
import { handleActivate, keySay } from './multi-select-keyboard.js';
import { setOpen } from './multi-select-open-state.js';
import { applyRange } from './multi-select-selection-range.js';
import { updateMove as runMove } from './multi-select-selection.js';

/** Closes the open list on the close key. */
export function closeListOnKey(host: MultiSelectHost, event: KeyboardEvent) {
  if (host.open) {
    event.preventDefault();
    setOpen(host, false);
  }
}

/** Moves the active option with the next or previous key. */
export function handleMoveActiveOnKey(host: MultiSelectHost, event: KeyboardEvent, action: MultiSelectKeyAction | undefined) {
  event.preventDefault();
  if (!host.open) setOpen(host, true);
  host.rangeAnchor = -1;
  runMove(host, action === 'next' ? 1 : -1);
}

/** Moves the active option to the first or last result. */
export function handleJumpActiveOnKey(host: MultiSelectHost, event: KeyboardEvent, action: 'first' | 'last') {
  if (host.open && (host.tracker.index >= 0 || host.query === '')) {
    event.preventDefault();
    const to = multiSelectEdge(
      host.results.length,
      action,
      host.disabledAt,
    );
    if (to >= 0) handleActivate(host, to);
  }
}

/** Moves the active option one page up or down. */
export function handlePageActiveOnKey(host: MultiSelectHost, event: KeyboardEvent, action: MultiSelectKeyAction | undefined) {
  if (!host.open) return;
  event.preventDefault();
  const step = multiSelectPageStep(
    host.pageSize,
    Math.floor(host.listHeight / Math.max(1, host.itemHeight)),
  );
  const to = multiSelectPageTarget(
    host.tracker.index,
    host.results.length,
    step,
    action === 'pageDown' ? 1 : -1,
    host.disabledAt,
  );
  if (to >= 0) handleActivate(host, to);
}

/** Toggles the active option or opens the list. */
export function toggleActiveOnKey(host: MultiSelectHost, event: KeyboardEvent) {
  if (
    event.key === 'Enter' &&
    host.allowCreate &&
    host.query.trim() !== '' &&
    !host.tracker.active
  ) {
    event.preventDefault();
    create(host, host.query);
    return;
  }
  if (
    host.open &&
    host.activeGroup !== undefined &&
    (event.key !== ' ' || host.query === '')
  ) {
    event.preventDefault();
    if (host.toggleGroupSelection(host.activeGroup))
      keySay(host, 'range', { n: host.model.size });
    return;
  }
  const active = host.tracker.active;
  if (host.open && active && (event.key !== ' ' || host.query === '')) {
    event.preventDefault();
    const had = host.model.has(host.optionModel.committedOf(active));
    host.toggle(active);
    const has = host.model.has(host.optionModel.committedOf(active));
    if (had === has && !had && host.maxSelected !== undefined)
      keySay(host, 'limit', { n: host.maxSelected });
    else
      keySay(host, has ? 'selected' : 'deselected', {
        label: active.label,
      });
  }
}

/** Walks the escape key stages: clear, close, release. */
export function handleEscapeKey(host: MultiSelectHost, event: KeyboardEvent) {
  const stage = multiSelectEscapeStage({
    open: host.open,
    query: host.query,
    selected: host.model.size,
    clearsSelection: host.escapeClearsSelection,
  });
  if (host.helpOpen) {
    event.preventDefault();
    host.helpOpen = false;
    return;
  }
  if (stage === 'none') return;
  event.preventDefault();
  if (stage === 'close') setOpen(host, false);
  else if (stage === 'clear-filter') host.setFilter('');
  else {
    host.clear();
    keySay(host, 'allCleared');
  }
}

/** Selects or clears every visible option from the keyboard. */
export function setAllOnKey(host: MultiSelectHost, event: KeyboardEvent) {
  if (host.query === '' && (host.open || host.selectAll)) {
    event.preventDefault();
    const everyOn = host.results
      .filter((o) => !o.disabled)
      .every((o) => host.model.has(host.optionModel.committedOf(o)));
    if (everyOn && host.results.length > 0) {
      bulk(host).clearAll('visible');
      keySay(host, 'allCleared');
    } else {
      bulk(host).selectAll('visible');
      keySay(host, 'allSelected', { n: host.model.size });
    }
    host.requestUpdate();
  }
}

/** Undoes or redoes the last selection change. */
export function stepHistoryOnKey(host: MultiSelectHost, event: KeyboardEvent, action: MultiSelectKeyAction | undefined) {
  if (host.query === '') {
    event.preventDefault();
    if (action === 'redo') host.redo();
    else host.undo();
  }
}

/** Selects the range between the anchor and the active option. */
export function setRangeOnKey(host: MultiSelectHost, event: KeyboardEvent) {
  if (host.open && host.query === '' && host.tracker.index >= 0) {
    event.preventDefault();
    if (host.rangeAnchor < 0) host.rangeAnchor = host.tracker.index;
    applyRange(host, host.rangeAnchor, host.tracker.index, true);
    keySay(host, 'range', { n: host.model.size });
  }
}

/** Extends the range to the first or last option. */
export function handleExtendRangeToEdgeOnKey(host: MultiSelectHost, event: KeyboardEvent, action: MultiSelectKeyAction | undefined) {
  if (host.open && host.query === '') {
    event.preventDefault();
    if (host.rangeAnchor < 0)
      host.rangeAnchor = Math.max(0, host.tracker.index);
    const to = multiSelectEdge(
      host.results.length,
      action === 'rangeToFirst' ? 'first' : 'last',
      host.disabledAt,
    );
    if (to < 0) return;
    applyRange(host, host.rangeAnchor, to, true);
    handleActivate(host, to);
    keySay(host, 'range', { n: host.model.size });
  }
}

/** Moves focus into the chips. */
export function focusTagsOnKey(host: MultiSelectHost, event: KeyboardEvent, input: HTMLInputElement) {
  if (
    (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
    input.selectionStart === 0 &&
    input.selectionEnd === 0 &&
    host.model.size > 0
  ) {
    const move = multiSelectTagMove(
      event.key,
      -1,
      host.model.size,
      isRtl(host),
    );
    if (move.to !== 'stay') {
      event.preventDefault();
      focusTag(host, move);
    }
  }
}
