import { nothing, html } from 'lit';
import type { WarChatStarter } from './war-chat.js';
import type { WarChatHost } from './war-chat-internals.js';
import { getComposer } from './chat-composer-access.js';
import { getChatStrings } from './chat-strings.js';

/** Handles a pick of a suggestion chip. */
export function handleSuggestionPick(
  element: WarChatHost,
  starter: WarChatStarter,
) {
  if (
    !element.emit(
      'chat-suggestion-select',
      { text: starter.prompt, source: 'starter' },
      { cancelable: true },
    )
  )
    return;
  if (element.starterBehavior === 'fill') {
    const composer = getComposer(element);
    if (composer) {
      composer.value = starter.prompt;
      composer.focus();
    }
    return;
  }
  element.emit(
    'chat-send',
    { text: starter.prompt, attachments: [] },
    { cancelable: true },
  );
}

/** Applies a suggestion to the composer. */
export function applySuggestion(element: WarChatHost, s: WarChatStarter) {
  if (element.disabled || element.readonly) return;
  if (
    !element.emit(
      'chat-suggestion-select',
      { text: s.prompt, source: 'chip' },
      { cancelable: true },
    )
  )
    return;
  if (element.suggestionBehavior === 'send')
    element.emit(
      'chat-send',
      { text: s.prompt, attachments: [] },
      { cancelable: true },
    );
  else {
    const composer = getComposer(element);
    if (composer) {
      composer.value = s.prompt;
      composer.focus();
    }
  }
}

/** Renders the suggestion chips. */
export function renderChips(element: WarChatHost) {
  if (!element.suggestions.length || element.readonly || element.generating)
    return nothing;
  return html`<div
    part="suggestions"
    role="group"
    aria-label=${getChatStrings(element).suggestions}
  >
    ${element.suggestions.map(
      (s) =>
        html`<button
          type="button"
          part="suggestion"
          ?disabled=${element.disabled}
          @click=${() => applySuggestion(element, s)}
        >
          ${s.label}
        </button>`,
    )}
  </div>`;
}
