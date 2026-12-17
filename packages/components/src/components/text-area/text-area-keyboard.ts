import type { WarTextAreaKeydownDetail } from './text-area-feature-event-types.js';
import {
  matchSnippetShortcut,
  normalizeTabBehavior,
  indentSelectedLines,
  applyWrapShortcut,
  continueListOnEnter,
} from './text-area-editing-helpers.js';
import { matchesSendKey } from './text-area-presentation-helpers.js';
import { hasTooltipContent } from './text-area-accessibility.js';
import { resolveEffectiveBoxConfig } from './text-area-layout-sizing.js';
import { getMessage } from './text-area-i18n-messages.js';
import { applyEditedValue } from './text-area-value-commit.js';
import { handleSelectMentionItem } from './text-area-mentions.js';
import {
  handleInsertExpandedSnippet,
  handleNavigatePlaceholder,
} from './text-area-emoji-snippets.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Handle textarea key down for the text area. */
export function handleTextareaKeyDown(
  host: WarTextAreaHost,
  event: KeyboardEvent,
): void {
  if (host.isComposing || event.isComposing || event.keyCode === 229) {
    host.emit<WarTextAreaKeydownDetail>('text-area-keydown', {
      key: event.key,
      code: event.code,
      action: null,
      ctrlKey: event.ctrlKey,
      altKey: event.altKey,
      shiftKey: event.shiftKey,
      metaKey: event.metaKey,
      repeat: event.repeat,
      isComposing: true,
      prevented: false,
    });
    return;
  }
  const textarea = event.target as HTMLTextAreaElement;
  const mod = event.ctrlKey || event.metaKey;
  const emitKey = (action: string | null, prevented: boolean): void => {
    host.emit<WarTextAreaKeydownDetail>('text-area-keydown', {
      key: event.key,
      code: event.code,
      action,
      ctrlKey: event.ctrlKey,
      altKey: event.altKey,
      shiftKey: event.shiftKey,
      metaKey: event.metaKey,
      repeat: event.repeat,
      isComposing: false,
      prevented,
    });
  };

  // 0. Tooltip keyboard toggle & dismiss (F1 / Alt+H / Escape)
  if (
    hasTooltipContent(host) &&
    !event.repeat &&
    (event.key === 'F1' || (event.altKey && event.key.toLowerCase() === 'h'))
  ) {
    event.preventDefault();
    if (host.isTooltipOpen) host.hideTooltip(true);
    else host.showTooltip();
    emitKey('tooltip', true);
    return;
  }
  if (event.key === 'Escape' && host.isTooltipOpen) {
    event.preventDefault();
    host.hideTooltip(true);
    emitKey('dismiss', true);
    return;
  }

  // 1. Undo / Redo keyboard shortcuts
  if (mod && !event.altKey && event.key.toLowerCase() === 'z') {
    event.preventDefault();
    if (event.shiftKey) host.redo();
    else host.undo();
    emitKey(event.shiftKey ? 'redo' : 'undo', true);
    return;
  }
  if (
    event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    event.key.toLowerCase() === 'y'
  ) {
    event.preventDefault();
    host.redo();
    emitKey('redo', true);
    return;
  }

  // 2. Find shortcut when findEnabled
  if (
    host.findEnabled &&
    mod &&
    !event.altKey &&
    event.key.toLowerCase() === 'f'
  ) {
    event.preventDefault();
    if (!event.repeat) host.openFind(true);
    emitKey('find', true);
    return;
  }
  if (
    host.findEnabled &&
    mod &&
    !event.altKey &&
    event.key.toLowerCase() === 'h'
  ) {
    event.preventDefault();
    if (!event.repeat) host.openFind(true);
    emitKey('find', true);
    return;
  }

  // 3. Mentions listbox keyboard navigation
  if (host.isMentionOpen && host.mentionResults.length > 0) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      host.mentionActiveIndex =
        (host.mentionActiveIndex + 1) % host.mentionResults.length;
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      host.mentionActiveIndex =
        (host.mentionActiveIndex - 1 + host.mentionResults.length) %
        host.mentionResults.length;
      return;
    }
    if (event.key === 'Enter' || event.key === 'Tab') {
      event.preventDefault();
      const selected = host.mentionResults[host.mentionActiveIndex];
      if (selected) handleSelectMentionItem(host, selected);
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      host.isMentionOpen = false;
      host.mentionResults = [];
      host.activeMention = undefined;
      return;
    }
  }

  if (host.disabled || host.readOnly) return;

  // 4. First-keypress Backspace revert for smart typography
  if (
    event.key === 'Backspace' &&
    !mod &&
    !event.altKey &&
    host.pendingTypographyRevert
  ) {
    const rev = host.pendingTypographyRevert;
    const expectedEnd = rev.start + rev.replaced.length;
    if (
      textarea.selectionStart === expectedEnd &&
      textarea.selectionEnd === expectedEnd &&
      host.value.slice(rev.start, expectedEnd) === rev.replaced
    ) {
      event.preventDefault();
      host.pendingTypographyRevert = undefined;
      const nextText =
        host.value.slice(0, rev.start) +
        rev.original +
        host.value.slice(expectedEnd);
      const caret = rev.start + rev.original.length;
      applyEditedValue(host, nextText, caret, caret, 'typography', {
        groupKind: 'discrete',
      });
      return;
    }
    host.pendingTypographyRevert = undefined;
  }

  // 5. Snippet placeholder navigation and inline shortcut expansion
  if (host.activePlaceholders.length > 0) {
    if (event.key === 'Tab') {
      event.preventDefault();
      handleNavigatePlaceholder(host, event.shiftKey ? -1 : 1);
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      host.activePlaceholders = [];
      host.activePlaceholderIndex = -1;
      return;
    }
  }

  if (host.snippets.length > 0) {
    // Key-combo shortcut on snippet (e.g. Alt+1, Ctrl+Shift+1)
    const comboMatch = host.snippets.find((sn) => {
      const sc = sn.shortcut?.trim();
      if (!sc || !/^(?:ctrl|alt|meta|shift)\+/i.test(sc)) return false;
      const parts = sc.toLowerCase().split('+');
      const keyPart = parts.at(-1);
      if (!keyPart || event.key.toLowerCase() !== keyPart) return false;
      return (
        parts.includes('ctrl') === event.ctrlKey &&
        parts.includes('alt') === event.altKey &&
        parts.includes('meta') === event.metaKey &&
        parts.includes('shift') === event.shiftKey
      );
    });
    if (comboMatch) {
      event.preventDefault();
      handleInsertExpandedSnippet(
        host,
        comboMatch,
        textarea.selectionStart,
        textarea.selectionEnd,
      );
      return;
    }

    // Inline shortcut expansion (e.g. /reply + Tab or Space)
    if (
      !mod &&
      !event.altKey &&
      (event.key === 'Tab' || event.key === ' ') &&
      textarea.selectionStart === textarea.selectionEnd
    ) {
      const inlineMatch = matchSnippetShortcut(
        host.value,
        textarea.selectionStart,
        host.snippets,
      );
      if (inlineMatch) {
        event.preventDefault();
        handleInsertExpandedSnippet(
          host,
          inlineMatch.snippet,
          inlineMatch.start,
          inlineMatch.end,
        );
        return;
      }
    }
  }

  // 5a. Inline edit Escape / Mod+Enter
  if (host.pattern === 'inline' && host.editing) {
    if (event.key === 'Escape') {
      event.preventDefault();
      host.cancelInlineEdit();
      return;
    }
    if (mod && event.key === 'Enter') {
      event.preventDefault();
      host.saveInlineEdit();
      return;
    }
  }

  // 5b. Chat / sendOnEnter submission
  const box = resolveEffectiveBoxConfig(host);
  if (matchesSendKey(event, box.sendMode)) {
    event.preventDefault();
    host.send(box.sendMode === 'enter' ? 'enter' : 'shortcut');
    return;
  }

  // 6. Tab behavior (`focus` vs `indent`) with Escape to leave
  if (normalizeTabBehavior(box.tabBehavior) === 'indent') {
    if (event.key === 'Escape' && !host.isTabEscaped) {
      event.preventDefault();
      host.isTabEscaped = true;
      host.announce(getMessage(host, 'textAreaTabEscapedHint'));
      return;
    }
    if (event.key === 'Tab' && !host.isTabEscaped) {
      event.preventDefault();
      const indented = indentSelectedLines(
        host.value,
        textarea.selectionStart,
        textarea.selectionEnd,
        '\t',
        event.shiftKey,
      );
      applyEditedValue(
        host,
        indented.text,
        indented.selectionStart,
        indented.selectionEnd,
        'shortcut',
        { groupKind: 'discrete' },
      );
      return;
    }
  }

  // 7. Quick formatting shortcuts (optional)
  if (host.shortcuts && mod && !event.altKey) {
    const lower = event.key.toLowerCase();
    let wrapped:
      | { text: string; selectionStart: number; selectionEnd: number }
      | undefined;
    if (lower === 'b' && !event.shiftKey) {
      wrapped = applyWrapShortcut(
        host.value,
        textarea.selectionStart,
        textarea.selectionEnd,
        '**',
        '**',
      );
    } else if (lower === 'i' && !event.shiftKey) {
      wrapped = applyWrapShortcut(
        host.value,
        textarea.selectionStart,
        textarea.selectionEnd,
        '*',
        '*',
      );
    } else if ((lower === 'e' || event.key === '`') && !event.shiftKey) {
      wrapped = applyWrapShortcut(
        host.value,
        textarea.selectionStart,
        textarea.selectionEnd,
        '`',
        '`',
      );
    } else if (lower === 's' && event.shiftKey) {
      wrapped = applyWrapShortcut(
        host.value,
        textarea.selectionStart,
        textarea.selectionEnd,
        '~~',
        '~~',
      );
    } else if (lower === 'k' && !event.shiftKey) {
      const s = textarea.selectionStart;
      const e = textarea.selectionEnd;
      const selected = host.value.slice(s, e) || 'link';
      const nextText = `${host.value.slice(0, s)}[${selected}](url)${host.value.slice(e)}`;
      const urlStart = s + selected.length + 3;
      wrapped = {
        text: nextText,
        selectionStart: urlStart,
        selectionEnd: urlStart + 3,
      };
    } else if (event.key === ']' || event.key === '[') {
      wrapped = indentSelectedLines(
        host.value,
        textarea.selectionStart,
        textarea.selectionEnd,
        '  ',
        event.key === '[',
      );
    }
    if (wrapped) {
      event.preventDefault();
      applyEditedValue(
        host,
        wrapped.text,
        wrapped.selectionStart,
        wrapped.selectionEnd,
        'shortcut',
        { groupKind: 'discrete' },
      );
      return;
    }
  }

  // 8. List continuation on Enter
  if (
    (host.continueLists || host.shortcuts) &&
    event.key === 'Enter' &&
    !mod &&
    !event.altKey &&
    !event.shiftKey
  ) {
    const continued = continueListOnEnter(
      host.value,
      textarea.selectionStart,
      textarea.selectionEnd,
    );
    if (continued) {
      event.preventDefault();
      applyEditedValue(
        host,
        continued.text,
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
  } else if (
    event.key.length === 1 ||
    event.key === 'Enter' ||
    event.key === 'Backspace' ||
    event.key === 'Delete'
  ) {
    emitKey('type', false);
  } else {
    emitKey(null, false);
  }
}
