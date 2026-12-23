import { indentSelectedLines, applyWrapShortcut, continueListOnEnter } from './text-area-editing-helpers.js';

import { applyEditedValue } from './text-area-value-commit.js';

import type { WarTextAreaHost } from './text-area-host.js';

/** Handle formatting shortcut keys for handleTextareaKeyDown. */
export function handleFormattingShortcutKeys(host: WarTextAreaHost, event: KeyboardEvent, mod: boolean, textarea: HTMLTextAreaElement): boolean {

// 7. Quick formatting shortcuts (optional)
if (host.shortcuts && mod && !event.altKey) {
const lower = event.key.toLowerCase();
const wrapped = resolveShortcutWrap(host, event, textarea, lower);
      if (wrapped) {
        event.preventDefault(); applyEditedValue( host, wrapped.text,
          wrapped.selectionStart,
          wrapped.selectionEnd,
          'shortcut',
          { groupKind: 'discrete' },
        );
        return true;
      }
    }
return false;
}

/** Handle list and tab keys for handleTextareaKeyDown. */
export function handleListAndTabKeys(host: WarTextAreaHost, event: KeyboardEvent, textarea: HTMLTextAreaElement, mod: boolean, emitKey: (action: string | null, prevented: boolean) => void): void {

    // 8. List continuation on Enter
    if (
      (host.continueLists || host.shortcuts) &&
      event.key === 'Enter' &&
      !mod &&
      !event.altKey &&
      !event.shiftKey
    ) {
      const continued = continueListOnEnter( host.value,
        textarea.selectionStart,
        textarea.selectionEnd,
      );
      if (continued) {
        event.preventDefault(); applyEditedValue( host, continued.text,
          continued.caret,
          continued.caret,
          'shortcut',
          { groupKind: 'discrete' },
        );
        emitKey('list-continue', true);
        return;
      }
    }

    if (event.key === 'Tab') {
      emitKey('focus-next', false);
    } else if (mod && event.key.toLowerCase() === 'a') {
      emitKey('select', false);
    } else if (event.shiftKey && event.key.startsWith('Arrow')) {
      emitKey('select', false);
    } else if (event.key.length === 1 || event.key === 'Enter' || event.key === 'Backspace' || event.key === 'Delete') {
      emitKey('type', false);
    } else {
      emitKey(null, false);
    }
}

/** Resolve the wrapped text for a formatting shortcut key. */
export function resolveShortcutWrap(host: WarTextAreaHost, event: KeyboardEvent, textarea: HTMLTextAreaElement, lower: string): { text: string; selectionStart: number; selectionEnd: number } | undefined {
  const { selectionStart, selectionEnd } = textarea;
  const wrap = (open: string, close: string) => applyWrapShortcut(host.value, selectionStart, selectionEnd, open, close);
  if (lower === 'b' && !event.shiftKey) return wrap('**', '**');
  if (lower === 'i' && !event.shiftKey) return wrap('*', '*');
  if ((lower === 'e' || event.key === '`') && !event.shiftKey) return wrap('`', '`');
  if (lower === 's' && event.shiftKey) return wrap('~~', '~~');
  if (lower === 'k' && !event.shiftKey) return resolveLinkWrap(host, textarea);
  if (event.key === ']' || event.key === '[') {
    return indentSelectedLines(host.value, selectionStart, selectionEnd, '  ', event.key === '[');
  }
  return undefined;
}

/** Resolve the markdown link text wrapped around the selection. */
export function resolveLinkWrap(host: WarTextAreaHost, textarea: HTMLTextAreaElement): { text: string; selectionStart: number; selectionEnd: number } {
  const s = textarea.selectionStart;
  const e = textarea.selectionEnd;
  const selected = host.value.slice(s, e) || 'link';
  const nextText = `${host.value.slice(0, s)}[${selected}](url)${host.value.slice(e)}`;
  const urlStart = s + selected.length + 3;
  return { text: nextText, selectionStart: urlStart, selectionEnd: urlStart + 3 };
}
