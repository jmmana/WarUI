import { DEFAULT_DROP_MAX_BYTES } from './text-area-editing-helpers.js';
import type { PropertyDeclarations } from 'lit';
import { TextAreaBaseSizeProperties } from './text-area-base-size-properties.js';

/** Keyboard, paste, drop, typography and speech properties of the text area.
 *
 * @attr {'focus' | 'indent'} tab-behavior - Whether `Tab` moves focus (`focus`, default) or inserts a tab (`indent`).
 * @attr {boolean} spellcheck - Browser spellcheck toggle (`true` or `false`).
 * @attr {boolean} autocorrect - Browser autocorrect setting (`on`/`true` or `off`/`false`).
 * @attr {'off' | 'none' | 'sentences' | 'words' | 'characters'} autocapitalize - Browser autocapitalize setting.
 * @attr {string} autocomplete - Browser autocomplete hint.
 * @attr {boolean} code-mode - Applies code-friendly defaults (`spellcheck=false`, `autocorrect="off"`, `autocapitalize="off"`, `autocomplete="off"`).
 * @attr {boolean} drop-text - Accepts dragged plain text dropped into the field.
 * @attr {string} accept-files - Comma-separated extensions or MIME types accepted on drop or file pick.
 * @attr {number} max-drop-file-size - Maximum dropped file size in bytes (default `1048576`).
 * @attr {boolean} typography - Converts straight quotes, `--`, and `...` into typographic characters.
 * @attr {string} typography-locale - Optional locale override for smart quote characters.
 * @attr {boolean} dictation - Enables voice dictation control when supported by the browser.
 * @attr {boolean} read-aloud - Enables read-aloud control when supported by the browser.
 */
export abstract class TextAreaBaseEditingProperties extends TextAreaBaseSizeProperties {
  static override properties: PropertyDeclarations = {
    tabBehavior: { type: String, attribute: 'tab-behavior', reflect: true },

    spellcheck: {
      converter: {
        fromAttribute(value: string | null): boolean {
          if (value === null) return true;
          return value.toLowerCase() !== 'false';
        },
        toAttribute(value: boolean): string {
          return value ? 'true' : 'false';
        },
      },
    },

    autocorrect: {
      converter: {
        fromAttribute(value: string | null): boolean {
          if (value === null) return true;
          const norm = value.trim().toLowerCase();
          return norm !== 'off' && norm !== 'false';
        },
        toAttribute(value: boolean): string {
          return value ? 'on' : 'off';
        },
      },
    },

    autocapitalize: { type: String, reflect: true },

    autocomplete: { type: String },

    codeMode: { type: Boolean, attribute: 'code-mode', reflect: true },

    pasteRules: { attribute: false },

    dropText: { type: Boolean, attribute: 'drop-text', reflect: true },

    acceptFiles: { type: String, attribute: 'accept-files' },

    maxDropFileSize: { type: Number, attribute: 'max-drop-file-size' },

    typography: { type: Boolean, reflect: true },

    typographyLocale: { type: String, attribute: 'typography-locale' },

    dictation: { type: Boolean, reflect: true },

    readAloud: { type: Boolean, attribute: 'read-aloud', reflect: true },
  };

  declare tabBehavior: 'focus' | 'indent';

  declare spellcheck: boolean;

  declare autocorrect: boolean;

  declare autocapitalize:
    | 'off'
    | 'none'
    | 'sentences'
    | 'words'
    | 'characters';

  declare autocomplete: string;

  declare codeMode: boolean;

  declare pasteRules:
    | {
        trim?: boolean;
        normalizeLineEndings?: 'lf' | 'crlf' | boolean;
        stripControlChars?: boolean;
        collapseWhitespace?: boolean;
        stripHtml?: boolean;
        smartQuotesToPlain?: boolean;
        maxLength?: number;
        notice?: string;
      }
    | undefined;

  declare dropText: boolean;

  declare acceptFiles: string;

  declare maxDropFileSize: number;

  declare typography: boolean;

  declare typographyLocale: string;

  declare dictation: boolean;

  declare readAloud: boolean;

  constructor() {
    super();
    this.tabBehavior = 'focus';
    this.spellcheck = true;
    this.autocorrect = true;
    this.autocapitalize = 'sentences';
    this.autocomplete = '';
    this.codeMode = false;
    this.pasteRules = undefined;
    this.dropText = false;
    this.acceptFiles = '';
    this.maxDropFileSize = DEFAULT_DROP_MAX_BYTES;
    this.typography = false;
    this.typographyLocale = '';
    this.dictation = false;
    this.readAloud = false;
  }

}
