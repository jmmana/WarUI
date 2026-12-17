import { stringListConverter } from './text-area-converters.js';
import type { WarTextAreaStrings } from './text-area-strings-type.js';
import { DEFAULT_HISTORY_LIMIT } from './text-area-editing-helpers.js';
import type { PropertyDeclarations } from 'lit';
import { TextAreaBaseEditingProperties } from './text-area-base-editing-properties.js';

/** History, mention, emoji, snippet and find properties of the text area.
 *
 * @attr {string} aria-label - Accessible name when no visible label is provided.
 * @attr {string} aria-labelledby - ID reference(s) for accessible name.
 * @attr {string} locale - BCP 47 locale tag for built-in strings.
 * @attr {number} history-limit - Maximum undo steps retained (default `100`).
 * @attr {boolean} history-controls - Renders undo and redo toolbar buttons.
 * @attr {'record' | 'preserve' | 'reset'} history-programmatic - How programmatic `setValue()` interacts with undo history.
 * @attr {string} triggers - Trigger characters or configs for mentions and tags.
 * @attr {boolean} emoji-picker - Enables the emoji/symbol picker and `:shortcode:` replacement.
 * @attr {number} emoji-skin-tone - Fitzpatrick skin tone index (`0`..`5`).
 * @attr {boolean} find-enabled - Enables the find and replace toolbar toggle and `Ctrl/Cmd+F` shortcut.
 * @attr {boolean} shortcuts - Enables quick markdown/plain-text formatting shortcuts (`Ctrl/Cmd+B`, `I`, `E`, `K`, `]`, `[`).
 * @attr {boolean} continue-lists - Continues markdown lists and blockquotes on `Enter`.
 */
export abstract class TextAreaBaseHistoryProperties extends TextAreaBaseEditingProperties {
  static override properties: PropertyDeclarations = {
    ariaLabel: { type: String, attribute: 'aria-label' },

    ariaLabelledby: { type: String, attribute: 'aria-labelledby' },

    locale: { type: String },

    i18n: { attribute: false },

    historyLimit: { type: Number, attribute: 'history-limit' },

    historyControls: {
      type: Boolean,
      attribute: 'history-controls',
      reflect: true,
    },

    historyProgrammatic: {
      type: String,
      attribute: 'history-programmatic',
      reflect: true,
    },

    triggers: {
      converter: stringListConverter,
    },

    mentions: { attribute: false },

    emojiPicker: { type: Boolean, attribute: 'emoji-picker', reflect: true },

    emojiSkinTone: { type: Number, attribute: 'emoji-skin-tone' },

    snippets: { attribute: false },

    findEnabled: { type: Boolean, attribute: 'find-enabled', reflect: true },

    shortcuts: { type: Boolean, reflect: true },

    continueLists: {
      type: Boolean,
      attribute: 'continue-lists',
      reflect: true,
    },
  };

  declare ariaLabel: string | null;

  declare ariaLabelledby: string | null;

  declare locale: string;

  declare i18n: WarTextAreaStrings | undefined;

  declare historyLimit: number;

  declare historyControls: boolean;

  declare historyProgrammatic: 'record' | 'preserve' | 'reset';

  declare triggers:
    | readonly (
        | string
        | {
            trigger: string;
            items?: readonly {
              id: string;
              label: string;
              value?: string;
              description?: string;
              trigger?: string;
              data?: Record<string, unknown>;
            }[];
            allowSpaces?: boolean;
            minQueryLength?: number;
          }
      )[]
    | string;

  declare mentions: readonly {
    id: string;
    label: string;
    value?: string;
    description?: string;
    trigger?: string;
    data?: Record<string, unknown>;
  }[];

  declare emojiPicker: boolean;

  declare emojiSkinTone: number;

  declare snippets: readonly {
    id: string;
    label: string;
    body: string;
    shortcut?: string;
    description?: string;
  }[];

  declare findEnabled: boolean;

  declare shortcuts: boolean;

  declare continueLists: boolean;

  constructor() {
    super();
    this.ariaLabel = null;
    this.ariaLabelledby = null;
    this.locale = '';
    this.i18n = undefined;
    this.historyLimit = DEFAULT_HISTORY_LIMIT;
    this.historyControls = false;
    this.historyProgrammatic = 'record';
    this.triggers = [];
    this.mentions = [];
    this.emojiPicker = false;
    this.emojiSkinTone = 0;
    this.snippets = [];
    this.findEnabled = false;
    this.shortcuts = false;
    this.continueLists = false;
  }

}
