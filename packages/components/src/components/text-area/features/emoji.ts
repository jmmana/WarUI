/**
 * Emoji and symbol picker: the popover panel, its styles and the insertion of
 * a chosen emoji. `emoji-picker` on the host loads it; the `:shortcode:`
 * replacement is also here.
 */
import { css, html, nothing } from 'lit';
import {
  applySkinTone,
  EMOJI_SKIN_TONES,
  filterEmojis,
  replaceShortcodeAtCaret,
  type WarTextAreaEmojiEntry,
} from '../text-area-editing-helpers.js';
import type { WarTextAreaEmojiSelectDetail } from '../war-text-area.js';

export { replaceShortcodeAtCaret };

/** The host members this feature reads; private on the class, hence the cast. */
export interface EmojiHost {
  value: string;
  disabled: boolean;
  readOnly: boolean;
  emojiPicker: boolean;
  emojiSkinTone: number;
  emojiPickerOpen: boolean;
  emojiSearchQuery: string;
  recentEmojis: readonly string[];
  getMessage(key: string, params?: Record<string, unknown>): string;
  focusTextarea(start?: number, select?: boolean): void;
  updateEmojiPreferences(): void;
  updateRecentEmoji(char: string): void;
  getActiveSelectionRange(): { start: number; end: number };
  applyEditedValue(
    value: string,
    start: number,
    end: number,
    source: string,
    options: { groupKind: string },
  ): void;
  emit<T>(name: string, detail: T): void;
  announce(message: string): void;
}

export const styles = css`
  .emoji-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs, 0.25rem);
    margin-block-end: var(--war-space-xs, 0.25rem);
  }

  .emoji-tones {
    display: inline-flex;
    gap: var(--war-space-2xs, 0.125rem);
  }

  .emoji-section-label {
    margin: var(--war-space-2xs, 0.125rem) 0;
    font-size: var(--war-font-size-xs, 0.75rem);
    color: var(--war-color-on-surface-muted, GrayText);
  }

  .emoji-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(2rem, 1fr));
    gap: var(--war-space-2xs, 0.125rem);
    max-block-size: 10rem;
    overflow-y: auto;
  }

  .emoji-option {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-block-size: 2rem;
    padding: 0;
    border: var(--war-border-width, 1px) solid transparent;
    border-radius: var(--war-radius-sm, 0.25rem);
    background: transparent;
    font-size: 1.125rem;
    cursor: pointer;
  }

  .emoji-option:hover {
    background: var(--war-color-primary-container);
    border-color: var(--war-color-primary);
  }

  .emoji-option:focus-visible {
    background: var(--war-color-primary-container);
    border-color: var(--war-color-primary);
    outline: 2px solid var(--war-color-primary, Highlight);
    outline-offset: 1px;
  }
`;

function insert(
  h: EmojiHost,
  char: string,
  name: string,
  shortcode: string,
): void {
    if (h.disabled || h.readOnly) return;
    const range = h.getActiveSelectionRange();
    const nextValue =
      h.value.slice(0, range.start) + char + h.value.slice(range.end);
    const caret = range.start + char.length;
    h.updateRecentEmoji(char);
    h.emojiPickerOpen = false;
    h.applyEditedValue(nextValue, caret, caret, 'emoji', {
      groupKind: 'discrete',
    });
    h.emit<WarTextAreaEmojiSelectDetail>('text-area-emoji-select', {
      emoji: char,
      name,
      shortcode,
    });
    h.announce(h.getMessage('textAreaEmojiInserted', { name }));
    h.focusTextarea(undefined, false);
  }

export function render(h: EmojiHost) {
    if (!h.emojiPicker || !h.emojiPickerOpen) return nothing;
    const filtered = filterEmojis(h.emojiSearchQuery);
    const toneLabels = [
      h.getMessage('textAreaEmojiSkinToneDefault'),
      h.getMessage('textAreaEmojiSkinTone', { tone: 1 }),
      h.getMessage('textAreaEmojiSkinTone', { tone: 2 }),
      h.getMessage('textAreaEmojiSkinTone', { tone: 3 }),
      h.getMessage('textAreaEmojiSkinTone', { tone: 4 }),
      h.getMessage('textAreaEmojiSkinTone', { tone: 5 }),
    ];

    return html`<div
      part="emoji-picker"
      class="popover-panel"
      role="dialog"
      aria-label=${h.getMessage('textAreaEmojiPickerLabel')}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          h.emojiPickerOpen = false;
          h.focusTextarea(undefined, false);
        }
      }}
    >
      <div class="emoji-header">
        <input
          type="search"
          part="emoji-search"
          class="find-input"
          .value=${h.emojiSearchQuery}
          placeholder=${h.getMessage('textAreaEmojiSearchPlaceholder')}
          aria-label=${h.getMessage('textAreaEmojiSearchPlaceholder')}
          @input=${(e: Event) => {
            h.emojiSearchQuery = (e.target as HTMLInputElement).value;
          }}
        />
        <div class="emoji-tones" role="group">
          ${EMOJI_SKIN_TONES.map(
            (mod, idx) => html`<button
              type="button"
              class="tool-btn"
              aria-label=${toneLabels[idx]!}
              aria-pressed=${h.emojiSkinTone === idx ? 'true' : 'false'}
              @click=${() => {
                h.emojiSkinTone = idx;
                h.updateEmojiPreferences();
              }}
            >
              ${`👋${mod}`}
            </button>`,
          )}
        </div>
      </div>
      ${h.recentEmojis.length > 0 && !h.emojiSearchQuery.trim()
        ? html`<div part="emoji-recents">
            <p class="emoji-section-label">${h.getMessage('textAreaEmojiRecents')}</p>
            <div class="emoji-grid">
              ${h.recentEmojis.map(
                (char) => html`<button
                  type="button"
                  part="emoji-option"
                  class="emoji-option"
                  aria-label=${char}
                  @click=${() =>
                    insert(h, char, char, 'recent')}
                >
                  ${char}
                </button>`,
              )}
            </div>
          </div>`
        : nothing}
      ${filtered.length > 0
        ? html`<div class="emoji-grid">
            ${filtered.map((entry: WarTextAreaEmojiEntry) => {
              const glyph = applySkinTone(entry, h.emojiSkinTone);
              return html`<button
                type="button"
                part="emoji-option"
                class="emoji-option"
                aria-label=${`${entry.name} (${entry.shortcodes[0] ?? ''})`}
                title=${`:${entry.shortcodes[0] ?? ''}:`}
                @click=${() =>
                  insert(h, 
                    glyph,
                    entry.name,
                    entry.shortcodes[0] ?? '',
                  )}
              >
                ${glyph}
              </button>`;
            })}
          </div>`
        : html`<p class="emoji-section-label">
            ${h.getMessage('textAreaEmojiEmpty')}
          </p>`}
    </div>`;
  }
