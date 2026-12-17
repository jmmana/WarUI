import type { WarTextAreaEventSource } from './text-area-helpers.js';
import { applySmartTypography } from './text-area-editing-helpers.js';
import * as Emoji from './features/emoji.js';
import type {
  WarTextAreaEmojiSelectDetail,
  WarTextAreaChangeDetail,
} from './text-area-event-types.js';
import { getLocale } from './text-area-i18n-messages.js';
import { emitWarChange } from './text-area-validation-events.js';
import {
  syncBackdropScroll,
  syncScrollCues,
} from './text-area-layout-observation.js';
import { applyEditedValue } from './text-area-value-commit.js';
import { updateMentionState } from './text-area-mentions.js';
import { updateRecentEmoji } from './text-area-emoji-snippets.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Handle composition start for the text area. */
export function handleCompositionStart(host: WarTextAreaHost): void {
  host.isComposing = true;
}

/** Handle composition end for the text area. */
export function handleCompositionEnd(
  host: WarTextAreaHost,
  event: CompositionEvent,
): void {
  host.isComposing = false;
  const textarea = event.target as HTMLTextAreaElement;
  handleProcessUserInput(host, textarea);
}

/** Handle input for the text area. */
export function handleInput(host: WarTextAreaHost, event: Event): void {
  const textarea = event.target as HTMLTextAreaElement;
  if (host.isComposing) return;
  handleProcessUserInput(host, textarea);
}

/** Handle textarea scroll for the text area. */
export function handleTextareaScroll(host: WarTextAreaHost): void {
  syncBackdropScroll(host);
  syncScrollCues(host);
}

/** Process user input for the text area. */
export function handleProcessUserInput(
  host: WarTextAreaHost,
  textarea: HTMLTextAreaElement,
): void {
  const locale = getLocale(host);
  let proposed = textarea.value;
  const previous = host.value;
  let caretStart = textarea.selectionStart;
  let caretEnd = textarea.selectionEnd;
  let source: WarTextAreaEventSource = 'user';
  let groupKind: 'insert' | 'delete' | 'discrete' =
    proposed.length < previous.length ? 'delete' : 'insert';

  host.pendingTypographyRevert = undefined;

  // Smart quotes and typographic replacements
  if (host.typography && caretStart === caretEnd) {
    const typoLocale = host.typographyLocale || locale;
    const typo = applySmartTypography(
      previous,
      proposed,
      caretStart,
      typoLocale,
    );
    if (typo) {
      proposed = typo.text;
      caretStart = typo.caret;
      caretEnd = typo.caret;
      host.pendingTypographyRevert = typo;
      source = 'typography';
      groupKind = 'discrete';
    }
  }

  // Emoji shortcode replacement (:name:)
  if (host.emojiPicker && caretStart === caretEnd) {
    const replaced = host
      .feature<typeof Emoji>('emoji')
      ?.replaceShortcodeAtCaret(proposed, caretStart, host.emojiSkinTone);
    if (replaced) {
      proposed = replaced.text;
      caretStart = replaced.caret;
      caretEnd = replaced.caret;
      updateRecentEmoji(host, replaced.inserted);
      source = 'emoji';
      groupKind = 'discrete';
      host.emit<WarTextAreaEmojiSelectDetail>('text-area-emoji-select', {
        emoji: replaced.inserted,
        name: replaced.entry.name,
        shortcode: replaced.entry.shortcodes[0] ?? '',
      });
    }
  }

  // Adjust active snippet placeholders if user edits inside current placeholder
  if (host.activePlaceholders.length > 0 && host.activePlaceholderIndex >= 0) {
    const delta = proposed.length - previous.length;
    const currentPh = host.activePlaceholders[host.activePlaceholderIndex];
    if (
      currentPh &&
      caretStart >= currentPh.start &&
      caretStart <= currentPh.end + Math.max(0, delta)
    ) {
      host.activePlaceholders = host.activePlaceholders.map((ph, idx) => {
        if (idx === host.activePlaceholderIndex) {
          return { ...ph, end: Math.max(ph.start, ph.end + delta) };
        }
        if (idx > host.activePlaceholderIndex) {
          return { ...ph, start: ph.start + delta, end: ph.end + delta };
        }
        return ph;
      });
    } else {
      host.activePlaceholders = [];
      host.activePlaceholderIndex = -1;
    }
  }

  const result = applyEditedValue(
    host,
    proposed,
    caretStart,
    caretEnd,
    source,
    {
      groupKind,
    },
  );
  updateMentionState(host, result.caretEnd);
}

/** Handle change for the text area. */
export function handleChange(host: WarTextAreaHost): void {
  const previous = host.committedValue;
  if (host.value === previous) return;
  host.committedValue = host.value;
  const detail: WarTextAreaChangeDetail = {
    value: host.value,
    previousValue: previous,
    programmatic: false,
    source: 'user',
  };
  host.emit<WarTextAreaChangeDetail>('text-area-change', detail);
  if (host.lastWarChangeValue !== host.value) {
    emitWarChange(host, detail);
  }
}
