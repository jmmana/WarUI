import type { WarTextAreaPromptItem, WarTextAreaLanguageItem } from './text-area-patterns-helpers.js';
import { stringListConverter } from './text-area-converters.js';
import type { PropertyDeclarations } from 'lit';
import { TextAreaBaseAccessibilityProperties } from './text-area-base-accessibility-properties.js';

/** Prompt, SMS, email, review and language pattern properties of the text area.
 *
 * @attr {string} prompts - JSON array of prompt/checklist items for ticket/review patterns.
 * @attr {string} signature - Optional email signature inserted in email pattern mode.
 * @attr {string} quoted-text - Optional quoted thread text preserved in email pattern mode.
 * @attr {boolean} send-guard - Guards against sending empty messages in email pattern mode.
 * @attr {number} rating - Active star rating in review pattern mode.
 * @attr {number} max-rating - Maximum rating stars in review pattern mode.
 * @attr {string} review-tags - Comma-separated or JSON array of selectable review tags.
 * @attr {string} selected-tags - Comma-separated or JSON array of selected review tags.
 * @attr {boolean} derive-title - Enables deriving title and summary from note text.
 * @attr {string} languages - Comma-separated or JSON array of languages for multi-language editing.
 * @attr {string} active-language - Currently active language code in multi-language editing.
 * @attr {string} translations - JSON object mapping language codes to translated text.
 * @attr {string} code-language - Language label badge displayed in code pattern mode.
 * @attr {boolean} editing - Active edit state when using `pattern="inline"`.
 * @attr {string} empty-text - Placeholder text shown in inline display mode when empty.
 * @attr {boolean} testing - Enables optional live debug state panel for testing and diagnostics.
 */
export abstract class TextAreaBasePatternProperties extends TextAreaBaseAccessibilityProperties {
  static override properties: PropertyDeclarations = {
    prompts: {
      converter: {
        fromAttribute(value: string | null): readonly WarTextAreaPromptItem[] {
          if (!value) return [];
          try {
            const parsed: unknown = JSON.parse(value);
            return Array.isArray(parsed)
              ? (parsed as WarTextAreaPromptItem[])
              : [];
          } catch {
            return [];
          }
        },
      },
    },

    smsRules: { attribute: false },

    signature: { type: String },

    quotedText: { type: String, attribute: 'quoted-text' },

    sendGuard: { type: Boolean, attribute: 'send-guard' },

    rating: { type: Number },

    maxRating: { type: Number, attribute: 'max-rating' },

    reviewTags: {
      attribute: 'review-tags',
      converter: stringListConverter,
    },

    selectedTags: {
      attribute: 'selected-tags',
      converter: stringListConverter,
    },

    deriveTitle: {
      attribute: 'derive-title',
      converter: {
        fromAttribute(value: string | null) {
          if (value === null) return undefined;
          const trimmed = value.trim().toLowerCase();
          if (trimmed === 'false' || trimmed === 'off') return false;
          return true;
        },
      },
    },

    languages: {
      converter: {
        fromAttribute(
          value: string | null,
        ): readonly (string | WarTextAreaLanguageItem)[] {
          if (!value) return [];
          const trimmed = value.trim();
          if (trimmed.startsWith('[')) {
            try {
              const parsed: unknown = JSON.parse(trimmed);
              if (Array.isArray(parsed)) {
                return parsed as (string | WarTextAreaLanguageItem)[];
              }
            } catch {
              // Fall back to comma-separated.
            }
          }
          return trimmed
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
        },
      },
    },

    activeLanguage: { type: String, attribute: 'active-language', reflect: true },

    translations: {
      converter: {
        fromAttribute(value: string | null): Record<string, string> {
          if (!value) return {};
          try {
            const parsed: unknown = JSON.parse(value);
            if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
              const out: Record<string, string> = {};
              for (const [k, v] of Object.entries(parsed)) {
                out[k] = String(v ?? '');
              }
              return out;
            }
          } catch {
            // Ignore invalid JSON.
          }
          return {};
        },
      },
    },

    codeLanguage: { type: String, attribute: 'code-language' },

    editing: { type: Boolean, reflect: true },

    emptyText: { type: String, attribute: 'empty-text' },

    testing: { type: Boolean, reflect: true },
  };

  declare prompts: readonly {
    id: string;
    label: string;
    hint?: string;
    snippet?: string;
    keywords?: readonly string[];
    match?: string | RegExp;
    completed?: boolean;
  }[];

  declare smsRules:
    | {
        gsm7Single?: number;
        gsm7Concat?: number;
        ucs2Single?: number;
        ucs2Concat?: number;
        gsm7Charset?: string;
        gsm7ExtendedCharset?: string;
      }
    | undefined;

  declare signature: string;

  declare quotedText: string;

  declare sendGuard: boolean;

  declare rating: number;

  declare maxRating: number;

  declare reviewTags: readonly string[];

  declare selectedTags: readonly string[];

  declare deriveTitle:
    | boolean
    | {
        maxTitleLength?: number;
        maxSummaryLength?: number;
        stripMarkdown?: boolean;
        fallbackTitle?: string;
      }
    | ((text: string) => { title: string; summary: string })
    | undefined;

  declare languages: readonly (
    | string
    | {
        code: string;
        label: string;
        dir?: 'ltr' | 'rtl' | 'auto';
        required?: boolean;
      }
  )[];

  declare activeLanguage: string;

  declare translations: Record<string, string>;

  declare codeLanguage: string;

  declare editing: boolean;

  declare emptyText: string;

  declare testing: boolean;

  constructor() {
    super();
    this.prompts = [];
    this.smsRules = undefined;
    this.signature = '';
    this.quotedText = '';
    this.sendGuard = true;
    this.rating = 0;
    this.maxRating = 5;
    this.reviewTags = [];
    this.selectedTags = [];
    this.deriveTitle = undefined;
    this.languages = [];
    this.activeLanguage = '';
    this.translations = {};
    this.codeLanguage = '';
    this.editing = false;
    this.emptyText = '';
    this.testing = false;
  }

}
