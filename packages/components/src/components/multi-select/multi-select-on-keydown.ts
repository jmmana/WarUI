import type { MultiSelectHost } from './multi-select-host.js';
import { handleTypedKey } from './multi-select-typed-keys.js';
import { closeListOnKey, extendRangeToEdgeOnKey, focusTagsOnKey, handleEscapeKey, jumpActiveOnKey, moveActiveOnKey, pageActiveOnKey, selectAllOnKey, selectRangeOnKey, stepHistoryOnKey, toggleActiveOnKey } from './multi-select-key-actions.js';

/** Handles onKeydown callback for WarMultiSelect. */
export function onKeydown(host: MultiSelectHost, event: KeyboardEvent): void {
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
  if (dispatchKeyAction(host, event, input, action)) return;
  handleTypedKey(host, event, input);
}

/** Runs the command bound to the key action; true when one handled the key. */
function dispatchKeyAction(
  host: MultiSelectHost,
  event: KeyboardEvent,
  input: HTMLInputElement,
  action: ReturnType<MultiSelectHost['keyAction']>,
): boolean {
  switch (action) {
    case 'open':
      event.preventDefault();
      host.setOpen(true);
      return true;
    case 'close':
      closeListOnKey(host, event);
      return true;
    case 'next':
    case 'prev':
      moveActiveOnKey(host, event, action);
      return true;
    case 'first':
    case 'last':
      jumpActiveOnKey(host, event, action);
      return true;
    case 'pageUp':
    case 'pageDown': {
      pageActiveOnKey(host, event, action);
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
      return dispatchSelectionKeyAction(host, event, input, action);
  }
}

/** Runs the selection, range, tag and help commands bound to the key action. */
function dispatchSelectionKeyAction(
  host: MultiSelectHost,
  event: KeyboardEvent,
  input: HTMLInputElement,
  action: ReturnType<MultiSelectHost['keyAction']>,
): boolean {
  switch (action) {
    case 'selectAll':
      selectAllOnKey(host, event);
      return true;
    case 'undo':
    case 'redo':
      stepHistoryOnKey(host, event, action);
      return true;
    case 'rangeNext':
    case 'rangePrev':
      event.preventDefault();
      if (!host.open) host.setOpen(true);
      host.extendRange(action === 'rangeNext' ? 1 : -1);
      return true;
    case 'rangeSelect':
      selectRangeOnKey(host, event);
      return true;
    case 'rangeToFirst':
    case 'rangeToLast':
      extendRangeToEdgeOnKey(host, event, action);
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
