import type { MultiSelectHost } from './multi-select-host.js';
import { handleTypedKey } from './multi-select-typed-keys.js';
import { closeListOnKey, handleExtendRangeToEdgeOnKey, focusTagsOnKey, handleEscapeKey, handleJumpActiveOnKey, handleMoveActiveOnKey, handlePageActiveOnKey, setAllOnKey, setRangeOnKey, stepHistoryOnKey, toggleActiveOnKey } from './multi-select-key-actions.js';
import { setOpen } from './multi-select-open-state.js';
import { updateExtendRange } from './multi-select-selection-range.js';

/** Handles onKeydown callback for WarMultiSelect. */
export function handleKeydown(host: MultiSelectHost, event: KeyboardEvent): void {
  if (host.locked || event.isComposing || event.keyCode === 229) return;
  const input = event.target as HTMLInputElement;
  const jump = host.groupJumpKeys;
  if (jump && host.open && host.groupRows && jump.includes(event.key)) {
    event.preventDefault();
    host.jumpGroup(event.key === jump[1] ? 1 : -1);
    return;
  }
  const action = host.keyAction(event);
  if (
    action &&
    !host.emit(
      'before-key-action',
      { action, key: event.key },
      { cancelable: true },
    )
  )
    return;
  if (emitKeyAction(host, event, input, action)) return;
  handleTypedKey(host, event, input);
}

/** Runs the command bound to the key action; true when one handled the key. */
function emitKeyAction(
  host: MultiSelectHost,
  event: KeyboardEvent,
  input: HTMLInputElement,
  action: ReturnType<MultiSelectHost['keyAction']>,
): boolean {
  switch (action) {
    case 'open':
      event.preventDefault();
      setOpen(host, true);
      return true;
    case 'close':
      closeListOnKey(host, event);
      return true;
    case 'next':
    case 'prev':
      handleMoveActiveOnKey(host, event, action);
      return true;
    case 'first':
    case 'last':
      handleJumpActiveOnKey(host, event, action);
      return true;
    case 'pageUp':
    case 'pageDown': {
      handlePageActiveOnKey(host, event, action);
      return true;
    }
    case 'toggle': {
      toggleActiveOnKey(host, event);
      return true;
    }
    case 'escape': {
      handleEscapeKey(host, event);
      return true;
    }
    default:
      return emitSelectionKeyAction(host, event, input, action);
  }
}

/** Runs the selection, range, tag and help commands bound to the key action. */
function emitSelectionKeyAction(
  host: MultiSelectHost,
  event: KeyboardEvent,
  input: HTMLInputElement,
  action: ReturnType<MultiSelectHost['keyAction']>,
): boolean {
  switch (action) {
    case 'selectAll':
      setAllOnKey(host, event);
      return true;
    case 'undo':
    case 'redo':
      stepHistoryOnKey(host, event, action);
      return true;
    case 'rangeNext':
    case 'rangePrev':
      event.preventDefault();
      if (!host.open) setOpen(host, true);
      updateExtendRange(host, action === 'rangeNext' ? 1 : -1);
      return true;
    case 'rangeSelect':
      setRangeOnKey(host, event);
      return true;
    case 'rangeToFirst':
    case 'rangeToLast':
      handleExtendRangeToEdgeOnKey(host, event, action);
      return true;
    case 'tagsFocus':
      focusTagsOnKey(host, event, input);
      return true;
    case 'help':
      if (host.keyHelp && host.query === '') {
        event.preventDefault();
        host.helpOpen = !host.helpOpen;
      }
      return true;
    default:
      return false;
  }
}

export * from './multi-select-key-actions.js';
export * from './multi-select-typed-keys.js';
