import {
  type WarTextAreaResolvedMention,
  resolveMentionsFromText,
} from './text-area-collaboration-helpers.js';
import {
  getNormalizedMentionTriggers,
  detectMentionTrigger,
  filterMentionItems,
  type WarTextAreaMentionItem,
  type WarTextAreaMentionToken,
} from './text-area-editing-helpers.js';
import type {
  WarTextAreaMentionQueryDetail,
  WarTextAreaMentionSelectDetail,
} from './text-area-event-types.js';
import type { WarTextAreaMentionsChangeDetail } from './text-area-feature-event-types.js';
import { nothing, html, type TemplateResult } from 'lit';
import { getMessage } from './text-area-i18n-messages.js';
import { focusTextarea } from './text-area-selection.js';
import { applyEditedValue } from './text-area-value-commit.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Resolves all mentions present in the text into stable IDs and display metadata. */
export function resolveMentions(
  host: WarTextAreaHost,
): readonly WarTextAreaResolvedMention[] {
  const activeTriggers = getNormalizedMentionTriggers(
    host.triggers,
    host.mentions.length > 0,
  );
  return resolveMentionsFromText(
    host.value,
    host.mentionTokens,
    host.mentions,
    activeTriggers,
  );
}

/** Update mention state for the text area. */
export function updateMentionState(host: WarTextAreaHost, caret: number): void {
  const activeTriggers = getNormalizedMentionTriggers(
    host.triggers,
    host.mentions.length > 0,
  );
  if (activeTriggers.length === 0) {
    host.activeMention = undefined;
    host.mentionResults = [];
    host.isMentionOpen = false;
    return;
  }

  const match = detectMentionTrigger(host.value, caret, activeTriggers);
  if (!match) {
    host.activeMention = undefined;
    host.mentionResults = [];
    host.isMentionOpen = false;
    host.lastMentionQueryKey = '';
    return;
  }

  host.activeMention = match;
  const queryKey = `${match.triggerConfig.trigger}:${match.query}`;
  if (queryKey !== host.lastMentionQueryKey) {
    host.lastMentionQueryKey = queryKey;
    host.emit<WarTextAreaMentionQueryDetail>('text-area-mention-query', {
      trigger: match.triggerConfig.trigger,
      query: match.query,
    });
  }
  handleRefreshActiveMentionItems(host);
}

/** Refresh active mention items for the text area. */
export function handleRefreshActiveMentionItems(host: WarTextAreaHost): void {
  const match = host.activeMention;
  if (!match) {
    host.mentionResults = [];
    host.isMentionOpen = false;
    return;
  }
  const pool = match.triggerConfig.items ?? host.mentions;
  const filtered = filterMentionItems(
    pool,
    match.query,
    match.triggerConfig.trigger,
  );
  const wasOpen = host.isMentionOpen;
  const prevCount = host.mentionResults.length;
  host.mentionResults = filtered;
  host.isMentionOpen = filtered.length > 0;
  host.mentionActiveIndex =
    filtered.length > 0
      ? Math.max(0, Math.min(host.mentionActiveIndex, filtered.length - 1))
      : 0;
  if (filtered.length > 0 && (!wasOpen || prevCount !== filtered.length)) {
    host.announce(
      getMessage(host, 'textAreaSuggestionsAvailable', {
        count: filtered.length,
      }),
    );
  }
}

/** Select mention item for the text area. */
export function handleSelectMentionItem(
  host: WarTextAreaHost,
  item: WarTextAreaMentionItem,
): void {
  const match = host.activeMention;
  if (!match || host.disabled || host.readOnly) return;
  const trigger = match.triggerConfig.trigger;
  const rawToken = item.value ?? item.label;
  const tokenCore = rawToken.startsWith(trigger)
    ? rawToken
    : `${trigger}${rawToken}`;
  const insertedText = `${tokenCore} `;
  const nextValue =
    host.value.slice(0, match.startIndex) +
    insertedText +
    host.value.slice(match.endIndex);
  const caret = match.startIndex + insertedText.length;

  const token: WarTextAreaMentionToken = {
    id: item.id,
    label: item.label,
    trigger,
    text: tokenCore,
    start: match.startIndex,
    end: match.startIndex + tokenCore.length,
    data: item.data,
  };

  applyMentionToken(host, token);

  applyEditedValue(host, nextValue, caret, caret, 'mention', {
    groupKind: 'discrete',
  });

  host.emit<WarTextAreaMentionSelectDetail>('text-area-mention-select', {
    trigger,
    item,
    insertedText: tokenCore,
    start: token.start,
    end: token.end,
    data: item.data ?? { id: item.id, label: item.label },
  });
  host.announce(
    getMessage(host, 'textAreaMentionInserted', { label: item.label }),
  );
  focusTextarea(host, undefined, false);
}

/** Closes the mention menu and records the inserted mention token. */
function applyMentionToken(host: WarTextAreaHost, token: WarTextAreaMentionToken) {
  host.activeMention = undefined;
  host.mentionResults = [];
  host.isMentionOpen = false;
  host.lastMentionQueryKey = '';
  host.mentionTokens = [...host.mentionTokens, token];
}

/** Emit mentions if changed for the text area. */
export function emitMentionsIfChanged(host: WarTextAreaHost): void {
  const resolved = host.resolveMentions();
  const key = JSON.stringify(
    resolved.map((m) => [
      m.id,
      m.label,
      m.occurrences.length,
      m.renamed ?? false,
      m.deleted ?? false,
    ]),
  );
  if (key === host.lastResolvedMentionsKey) return;
  host.lastResolvedMentionsKey = key;
  host.emit<WarTextAreaMentionsChangeDetail>('text-area-mentions-change', {
    mentions: resolved,
    ids: resolved.map((m) => m.id),
  });
}

/** Render mention list for the text area. @exception default-path */
export function renderMentionList(
  host: WarTextAreaHost,
): typeof nothing | TemplateResult<1> {
  if (!host.isMentionOpen || host.mentionResults.length === 0) return nothing;
  return html`<div class="popover-panel">
    <ul
      part="mention-list"
      id=${host.mentionListId}
      class="mention-list"
      role="listbox"
      aria-label=${getMessage(host, 'textAreaSuggestionsLabel')}
    >
      ${host.mentionResults.map((item, idx) => {
        const active = idx === host.mentionActiveIndex;
        return html`<li
          part="mention-option"
          id=${`${host.mentionListId}-opt-${idx}`}
          class="mention-option"
          role="option"
          aria-selected=${active ? 'true' : 'false'}
          @mousedown=${(e: MouseEvent) => e.preventDefault()}
          @click=${() => handleSelectMentionItem(host, item)}
        >
          <span>${item.label}</span>
          ${
            item.description
              ? html`<span class="option-meta">${item.description}</span>`
              : nothing
          }
        </li>`;
      })}
    </ul>
  </div>`;
}
