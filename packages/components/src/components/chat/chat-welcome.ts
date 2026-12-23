import { dayKey } from './chat-core.js';
import { nothing, html } from 'lit';
import type { WarChatHost } from './war-chat-internals.js';
import { getChatStrings } from './chat-strings.js';
import { handleSuggestionPick } from './chat-suggestions.js';

/** Formats the label of a day divider. */
export function formatDayLabel(element: WarChatHost, time: number): string {
  const t = getChatStrings(element);
  const now = Date.now();
  if (dayKey(time) === dayKey(now)) return t.today;
  return new Intl.DateTimeFormat(element.locale || undefined, {
    dateStyle: 'medium',
  }).format(time);
}

/** Renders the welcome screen. */
export function renderWelcome(element: WarChatHost) {
  if (element.loading) return nothing;
  const t = getChatStrings(element);
  return html`<slot name="empty"
    ><div part="welcome" data-layout=${element.emptyLayout}>
      <h2 part="welcome-title">${element.welcomeTitle || t.welcomeTitle}</h2>
      <p part="welcome-description">
        ${element.welcomeDescription || t.welcomeDescription}
      </p>
      ${
        element.starters.length
          ? html`<div part="starters">
              ${element.starters.map(
                (s) =>
                  html`<button
                    type="button"
                    part="starter"
                    @click=${() => handleSuggestionPick(element, s)}
                  >
                    <strong>${s.label}</strong>
                    ${s.description ? html`<span>${s.description}</span>` : nothing}
                  </button>`,
              )}
            </div>`
          : nothing
      }
    </div></slot
  >`;
}
