import { DEFAULT_LARGE_IMPORT_WARN_BYTES, DEFAULT_MAX_RECENT_VALUES } from './text-area-collaboration-helpers.js';
import type { PropertyDeclarations } from 'lit';
import { TextAreaBasePatternProperties } from './text-area-base-pattern-properties.js';

/** Transform, import, export and preview properties of the text area.
 *
 * @attr {boolean} import-export - Shows local file import and export controls with encoding options.
 * @attr {'utf-8' | 'utf-16le' | 'iso-8859-1'} default-encoding - Default character encoding for import/export.
 * @attr {'lf' | 'crlf'} default-line-ending - Default line ending mode for import/export.
 * @attr {number} import-large-file-warn-bytes - File size threshold in bytes for displaying a large-file warning on import.
 * @attr {boolean} recent-values - Opt-in per-field history of recent values stored locally.
 * @attr {number} max-recent-values - Maximum number of recent field values retained.
 * @attr {boolean} sensitive - Disables local persistence for drafts and recent values.
 * @attr {'text' | 'trimmed' | 'json' | 'lines' | 'file'} submit-as - Form submission payload format.
 * @attr {boolean} preview - Enables Write/Preview tabs for markdown comments.
 */
export abstract class TextAreaBaseTransformProperties extends TextAreaBasePatternProperties {
  static override properties: PropertyDeclarations = {
    transform: { attribute: false },

    transformActions: { attribute: false },

    importExport: { type: Boolean, attribute: 'import-export', reflect: true },

    defaultEncoding: { type: String, attribute: 'default-encoding' },

    defaultLineEnding: { type: String, attribute: 'default-line-ending' },

    importLargeFileWarnBytes: {
      type: Number,
      attribute: 'import-large-file-warn-bytes',
    },

    recentValues: {
      attribute: 'recent-values',
      converter: {
        fromAttribute(value: string | null): boolean | readonly string[] {
          if (value === null) return false;
          const trimmed = value.trim();
          if (trimmed === '' || trimmed.toLowerCase() === 'true') return true;
          if (trimmed.toLowerCase() === 'false') return false;
          if (trimmed.startsWith('[')) {
            try {
              const parsed: unknown = JSON.parse(trimmed);
              if (Array.isArray(parsed)) return parsed.map(String);
            } catch {
              // Ignore malformed JSON.
            }
          }
          return true;
        },
      },
    },

    maxRecentValues: { type: Number, attribute: 'max-recent-values' },

    sensitive: { type: Boolean, reflect: true },

    submitAs: { type: String, attribute: 'submit-as', reflect: true },

    preview: {
      converter: {
        fromAttribute(value: string | null): boolean | undefined {
          if (value === null) return undefined;
          const trimmed = value.trim().toLowerCase();
          if (trimmed === 'false' || trimmed === 'off') return false;
          return true;
        },
      },
    },
  };

  declare transform:
    | ((request: {
        text: string;
        selectionStart: number;
        selectionEnd: number;
        selectedText: string;
        action?: string;
        targetLanguage?: string;
      }) =>
        | Promise<string | { text: string; summary?: string; language?: string }>
        | string
        | { text: string; summary?: string; language?: string })
    | undefined;

  declare transformActions: readonly {
    id: string;
    label: string;
    targetLanguage?: string;
  }[];

  declare importExport: boolean;

  declare defaultEncoding: 'utf-8' | 'utf-16le' | 'iso-8859-1';

  declare defaultLineEnding: 'lf' | 'crlf';

  declare importLargeFileWarnBytes: number;

  declare recentValues: boolean | readonly string[];

  declare maxRecentValues: number;

  declare sensitive: boolean;

  declare submitAs: 'text' | 'trimmed' | 'json' | 'lines' | 'file';

  declare preview: boolean | ((text: string) => string | Node) | undefined;

  constructor() {
    super();
    this.transform = undefined;
    this.transformActions = [];
    this.importExport = false;
    this.defaultEncoding = 'utf-8';
    this.defaultLineEnding = 'lf';
    this.importLargeFileWarnBytes = DEFAULT_LARGE_IMPORT_WARN_BYTES;
    this.recentValues = false;
    this.maxRecentValues = DEFAULT_MAX_RECENT_VALUES;
    this.sensitive = false;
    this.submitAs = 'text';
    this.preview = undefined;
  }

}
