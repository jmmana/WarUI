import type { PropertyDeclarations } from 'lit';
import { TextAreaBaseDraftProperties } from './text-area-base-draft-properties.js';

/** Toolbar position, fullscreen, line number, highlight and send properties of the text area.
 *
 * @attr {'header' | 'footer' | 'both'} toolbar-position - Toolbar placement above, below, or on both edges.
 * @attr {boolean} clearable - Shows a clear button when text is non-empty and editable.
 * @attr {boolean} copy-button - Shows a copy button with clipboard feedback when text is non-empty.
 * @attr {'auto' | 'styled' | 'native' | 'hidden'} scrollbar - Scrollbar styling and overflow cue behavior.
 * @attr {boolean} fullscreen - Enables the expand-to-fullscreen editor button.
 * @attr {boolean} fullscreen-open - Opens or closes the fullscreen modal editor.
 * @attr {boolean} line-numbers - Shows synchronized decorative line numbers in a gutter.
 * @attr {string} highlight - Syntax highlighting preset (`query`, `mentions`, `markdown`) or JSON rules.
 */
export abstract class TextAreaBaseToolbarProperties extends TextAreaBaseDraftProperties {
  static override properties: PropertyDeclarations = {
    toolbarPosition: {
      type: String,
      attribute: 'toolbar-position',
      reflect: true,
    },

    clearable: { type: Boolean, reflect: true },

    copyButton: { type: Boolean, attribute: 'copy-button', reflect: true },

    scrollbar: { type: String, reflect: true },

    fullscreen: { type: Boolean, reflect: true },

    fullscreenOpen: {
      type: Boolean,
      attribute: 'fullscreen-open',
      reflect: true,
    },

    lineNumbers: { type: Boolean, attribute: 'line-numbers', reflect: true },

    gutterMarkers: { attribute: false },

    highlight: {
      converter: {
        fromAttribute(value: string | null) {
          if (value === null) return undefined;
          const trimmed = value.trim();
          if (trimmed === '' || trimmed === 'true') return true;
          if (trimmed === 'false') return false;
          if (trimmed.startsWith('[')) {
            try {
              return JSON.parse(trimmed) as unknown;
            } catch {
              return trimmed;
            }
          }
          return trimmed;
        },
      },
    },
  };

  declare toolbarPosition: 'header' | 'footer' | 'both';

  declare clearable: boolean;

  declare copyButton: boolean;

  declare scrollbar: 'auto' | 'styled' | 'native' | 'hidden';

  declare fullscreen: boolean;

  declare fullscreenOpen: boolean;

  declare lineNumbers: boolean;

  declare gutterMarkers:
    | Readonly<
        Record<
          number,
          {
            label?: string;
            tone?: 'info' | 'warning' | 'error' | 'success';
            symbol?: string;
          }
        >
      >
    | undefined;

  declare highlight:
    | readonly {
        id?: string;
        pattern: string | RegExp;
        token?:
          | 'keyword'
          | 'mention'
          | 'hashtag'
          | 'string'
          | 'number'
          | 'operator'
          | 'comment'
          | 'url'
          | 'accent';
        label?: string;
        decoration?: 'underline' | 'dashed' | 'pill' | 'none';
      }[]
    | ((text: string) => readonly {
        start: number;
        end: number;
        token?:
          | 'keyword'
          | 'mention'
          | 'hashtag'
          | 'string'
          | 'number'
          | 'operator'
          | 'comment'
          | 'url'
          | 'accent';
        label?: string;
        decoration?: 'underline' | 'dashed' | 'pill' | 'none';
      }[])
    | boolean
    | string
    | undefined;

  constructor() {
    super();
    this.toolbarPosition = 'header';
    this.clearable = false;
    this.copyButton = false;
    this.scrollbar = 'auto';
    this.fullscreen = false;
    this.fullscreenOpen = false;
    this.lineNumbers = false;
    this.gutterMarkers = undefined;
    this.highlight = undefined;
  }

}
