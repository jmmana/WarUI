import {
  type WarTextAreaSnippet,
  MAX_EMOJI_RECENTS,
  EMOJI_SKIN_TONES,
  expandSnippetBody,
} from './text-area-editing-helpers.js';
import type { WarTextAreaSnippetInsertDetail } from './text-area-event-types.js';
import { getClampedSelectionIndex } from './text-area-helpers.js';
import { nothing, html, type TemplateResult } from 'lit';
import { getMessage } from './text-area-i18n-messages.js';
import {
  focusTextarea,
  getActiveSelectionRange,
} from './text-area-selection.js';
import { applyEditedValue } from './text-area-value-commit.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Inserts a snippet by ID or object at the current selection and activates placeholders. */
export function handleInsertSnippet(
  host: WarTextAreaHost,
  snippetOrId: string | WarTextAreaSnippet,
): boolean {
  if (host.disabled || host.readOnly) return false;
  const snippet =
    typeof snippetOrId === 'string'
      ? host.snippets.find((item) => item.id === snippetOrId)
      : snippetOrId;
  if (!snippet) return false;

  const range = getActiveSelectionRange(host);
  handleInsertExpandedSnippet(host, snippet, range.start, range.end);
  return true;
}

/** Load emoji preferences for the text area. @exception default-path */
export function loadEmojiPreferences(host: WarTextAreaHost): void {
  try {
    const storage = host.ownerDocument.defaultView?.localStorage;
    if (!storage) return;
    const savedRecents = storage.getItem('war-ta-emoji-recents');
    if (savedRecents) {
      const parsed: unknown = JSON.parse(savedRecents);
      if (Array.isArray(parsed)) {
        host.recentEmojis = parsed
          .filter((item): item is string => typeof item === 'string')
          .slice(0, MAX_EMOJI_RECENTS);
      }
    }
    const savedTone = storage.getItem('war-ta-emoji-skin-tone');
    if (savedTone !== null && !host.hasAttribute('emoji-skin-tone')) {
      const num = Number.parseInt(savedTone, 10);
      if (Number.isFinite(num) && num >= 0 && num < EMOJI_SKIN_TONES.length) {
        host.emojiSkinTone = num;
      }
    }
  } catch {
    // Ignore storage access failures in private browsing or restricted contexts.
  }
}

/** Save emoji preferences for the text area. */
export function updateEmojiPreferences(host: WarTextAreaHost): void {
  try {
    const storage = host.ownerDocument.defaultView?.localStorage;
    if (!storage) return;
    storage.setItem(
      'war-ta-emoji-recents',
      JSON.stringify(host.recentEmojis.slice(0, MAX_EMOJI_RECENTS)),
    );
    storage.setItem('war-ta-emoji-skin-tone', String(host.emojiSkinTone));
  } catch {
    // Ignore storage errors safely.
  }
}

/** Record recent emoji for the text area. */
export function updateRecentEmoji(host: WarTextAreaHost, char: string): void {
  host.recentEmojis = [
    char,
    ...host.recentEmojis.filter((item) => item !== char),
  ].slice(0, MAX_EMOJI_RECENTS);
  updateEmojiPreferences(host);
}

/** Insert expanded snippet for the text area. */
export function handleInsertExpandedSnippet(
  host: WarTextAreaHost,
  snippet: WarTextAreaSnippet,
  replaceStart: number,
  replaceEnd: number,
): void {
  const expanded = expandSnippetBody(snippet.body, replaceStart);
  const nextValue =
    host.value.slice(0, replaceStart) +
    expanded.text +
    host.value.slice(replaceEnd);

  host.isSnippetsMenuOpen = false;
  host.activePlaceholders = expanded.placeholders;
  host.activePlaceholderIndex = expanded.placeholders.length > 0 ? 0 : -1;

  const firstPh = expanded.placeholders[0];
  const selStart = firstPh
    ? firstPh.start
    : replaceStart + expanded.text.length;
  const selEnd = firstPh ? firstPh.end : selStart;

  applyEditedValue(host, nextValue, selStart, selEnd, 'snippet', {
    groupKind: 'discrete',
  });
  host.emit<WarTextAreaSnippetInsertDetail>('text-area-snippet-insert', {
    snippet,
    placeholderCount: expanded.placeholders.length,
  });
  host.announce(
    getMessage(host, 'textAreaSnippetInserted', { label: snippet.label }),
  );
  focusTextarea(host, undefined, false);
}

/** Navigate placeholder for the text area. */
export function handleNavigatePlaceholder(
  host: WarTextAreaHost,
  direction: 1 | -1,
): boolean {
  if (host.activePlaceholders.length === 0) return false;
  const nextIdx = host.activePlaceholderIndex + direction;
  if (nextIdx >= host.activePlaceholders.length) {
    const last = host.activePlaceholders.at(-1);
    const endPos = getClampedSelectionIndex(
      last ? last.end : host.value.length,
      host.value.length,
    );
    host.activePlaceholders = [];
    host.activePlaceholderIndex = -1;
    host.setSelectionRange(endPos, endPos);
    return true;
  }
  if (nextIdx < 0) {
    host.activePlaceholderIndex = 0;
  } else {
    host.activePlaceholderIndex = nextIdx;
  }
  const ph = host.activePlaceholders[host.activePlaceholderIndex];
  if (!ph) return false;
  host.setSelectionRange(ph.start, ph.end);
  return true;
}

/** Render emoji picker for the text area. @exception default-path */
export function renderEmojiPicker(host: WarTextAreaHost): unknown {
  if (!host.emojiPicker || !host.emojiPickerOpen) return nothing;
  return host.renderFeature('emoji');
}

/** Render snippets menu for the text area. @exception default-path */
export function renderSnippetsMenu(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  if (!host.isSnippetsMenuOpen || host.snippets.length === 0) return nothing;
  return html`<div
    part="snippets-menu"
    class="popover-panel"
    role="menu"
    aria-label=${getMessage(host, 'textAreaSnippetsMenuLabel')}
    @keydown=${(e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        host.isSnippetsMenuOpen = false;
        focusTextarea(host, undefined, false);
      }
    }}
  >
    <div class="snippets-menu">
      ${host.snippets.map(
        (snippet) =>
          html`<button
            type="button"
            part="snippet-option"
            class="snippet-option"
            role="menuitem"
            @click=${() => host.insertSnippet(snippet)}
          >
            <span>${snippet.label}</span>
            ${
              snippet.shortcut
                ? html`<span class="option-meta">${snippet.shortcut}</span>`
                : nothing
            }
          </button>`,
      )}
    </div>
  </div>`;
}
