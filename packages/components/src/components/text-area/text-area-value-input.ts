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

/** The text, caret and metadata of a user edit while the input steps rewrite it. */
type UserInputEdit = {
  proposed: string;
  caretStart: number;
  caretEnd: number;
  source: WarTextAreaEventSource;
  groupKind: 'insert' | 'delete' | 'discrete';
};

/** Applies smart quotes and typographic replacements to a user edit. */
function applyTypographyStep(
  host: WarTextAreaHost,
  previous: string,
  edit: UserInputEdit,
  locale: string,
): void {
  if (!host.typography || edit.caretStart !== edit.caretEnd) return;
  const typoLocale = host.typographyLocale || locale;
  const typo = applySmartTypography(
    previous,
    edit.proposed,
    edit.caretStart,
    typoLocale,
  );
  if (!typo) return;
  edit.proposed = typo.text;
  edit.caretStart = typo.caret;
  edit.caretEnd = typo.caret;
  host.pendingTypographyRevert = typo;
  edit.source = 'typography';
  edit.groupKind = 'discrete';
}

/** Replaces an :emoji: shortcode at the caret and reports the selection. */
function applyEmojiStep(host: WarTextAreaHost, edit: UserInputEdit): void {
  if (!host.emojiPicker || edit.caretStart !== edit.caretEnd) return;
  const replaced = host
    .feature<typeof Emoji>('emoji')
    ?.applyShortcodeAtCaret(edit.proposed, edit.caretStart, host.emojiSkinTone);
  if (!replaced) return;
  edit.proposed = replaced.text;
  edit.caretStart = replaced.caret;
  edit.caretEnd = replaced.caret;
  updateRecentEmoji(host, replaced.inserted);
  edit.source = 'emoji';
  edit.groupKind = 'discrete';
  host.emit<WarTextAreaEmojiSelectDetail>('text-area-emoji-select', {
    emoji: replaced.inserted,
    name: replaced.entry.name,
    shortcode: replaced.entry.shortcodes[0] ?? '',
  });
}

/** Adjusts the active snippet placeholders when the user edits inside the current one. */
function applyPlaceholderStep(
  host: WarTextAreaHost,
  previous: string,
  edit: UserInputEdit,
): void {
  if (host.activePlaceholders.length === 0 || host.activePlaceholderIndex < 0) {
    return;
  }
  const delta = edit.proposed.length - previous.length;
  const currentPh = host.activePlaceholders[host.activePlaceholderIndex];
  if (
    currentPh &&
    edit.caretStart >= currentPh.start &&
    edit.caretStart <= currentPh.end + Math.max(0, delta)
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

/** Process user input for the text area. */
export function handleProcessUserInput(
  host: WarTextAreaHost,
  textarea: HTMLTextAreaElement,
): void {
  const locale = getLocale(host);
  const previous = host.value;
  const edit: UserInputEdit = {
    proposed: textarea.value,
    caretStart: textarea.selectionStart,
    caretEnd: textarea.selectionEnd,
    source: 'user',
    groupKind: textarea.value.length < previous.length ? 'delete' : 'insert',
  };

  host.pendingTypographyRevert = undefined;
  applyTypographyStep(host, previous, edit, locale);
  applyEmojiStep(host, edit);
  applyPlaceholderStep(host, previous, edit);

  const result = applyEditedValue(
    host,
    edit.proposed,
    edit.caretStart,
    edit.caretEnd,
    edit.source,
    { groupKind: edit.groupKind },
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
