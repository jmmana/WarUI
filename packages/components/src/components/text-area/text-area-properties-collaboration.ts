import type {
  WarTextAreaPromptItem,
  WarTextAreaLanguageItem,
} from './text-area-patterns-helpers.js';
import { stringListConverter } from './text-area-converters.js';

/** Reactive properties of the text area: annotations, versions, import, previews and translations. */
export const textAreaCollaborationProperties = {
  annotations: { attribute: false },
  annotatable: { type: Boolean, reflect: true },
  versions: { attribute: false },
  versionHistory: {
    type: Boolean,
    attribute: 'version-history',
    reflect: true,
  },
  maxVersions: { type: Number, attribute: 'max-versions' },
  cursors: { attribute: false },
  remoteChange: { attribute: false },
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
