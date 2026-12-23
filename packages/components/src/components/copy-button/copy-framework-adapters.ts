import type { WarCopySize, WarCopyVariant } from './war-copy-button.js';
import type { WarTone, WarAppearance, WarShape } from '../../base/variants.js';
import { type WarCopyDataAdapter, createCopyAdapter } from './copy-framework-forms.js';

export interface ApiResponseRecord {
  data?: {
    attributes?: {
      snippet?: string | null;
      heading?: string | null;
      syntax?: string | null;
      isSensitive?: boolean;
    };
  };
}


/** Adapts JSON:API-style responses `{ data: { attributes: { snippet, heading, syntax } } }`. */
export const apiResponseCopyAdapter: WarCopyDataAdapter<ApiResponseRecord> =
  createCopyAdapter<ApiResponseRecord>({
    name: 'api-response',
    toModel(response) {
      const attrs = response?.data?.attributes;
      return {
        value: attrs?.snippet ?? '',
        label: attrs?.heading ?? undefined,
        language: attrs?.syntax ?? undefined,
        sensitive: Boolean(attrs?.isSensitive),
      };
    },
    fromModel(model) {
      return {
        data: {
          attributes: {
            snippet: model.value ?? '',
            heading: model.label ?? null,
            syntax: model.language ?? null,
            isSensitive: Boolean(model.sensitive),
          },
        },
      };
    },
  });


const htmlEscapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};


const getEscapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => htmlEscapes[char] ?? char);


export interface RenderCopyButtonOptions {
  tag?: string;
  value?: string;
  label?: string;
  content?: string;
  size?: WarCopySize;
  variant?: WarCopyVariant;
  tone?: WarTone;
  appearance?: WarAppearance;
  shape?: WarShape;
  iconOnly?: boolean;
  disabled?: boolean;
  locale?: string;
  dir?: 'ltr' | 'rtl' | 'auto';
}


const SSR_COPY_LABELS: Readonly<Record<string, string>> = {
  en: 'Copy',
  es: 'Copiar',
  fr: 'Copier',
  de: 'Kopieren',
  ar: 'نسخ',
};


const SSR_STYLES = `
:host {
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  box-sizing: border-box;
}
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--war-space-xs, 0.25rem);
  font: inherit;
  color: var(--war-copy-button-text, currentColor);
  background: var(--war-copy-button-fill, transparent);
  border: var(--war-border-width, 1px) solid var(--war-copy-button-stroke, currentColor);
  border-radius: var(--war-radius-md, 0.375rem);
  padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
  cursor: pointer;
}
.button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
`.trim();


/**
 * Deterministic Server-Side Rendering markup with Declarative Shadow DOM
 * (`<template shadowrootmode="open">`). Safe to run in Node.js, Deno, and Edge workers
 * with zero runtime DOM references.
 */
export function renderCopyButtonToString(
  options: RenderCopyButtonOptions = {},
): string {
  const safeTag =
    (options.tag ?? 'war-copy-button').replace(/[^a-z0-9-]/gi, '') ||
    'war-copy-button';
  const size = options.size ?? 'md';
  const locale = options.locale?.trim() || 'en';
  const lang = locale.split('-')[0]?.toLowerCase() ?? 'en';
  const defaultLabel = SSR_COPY_LABELS[lang] ?? 'Copy';
  const visibleContent = options.content ?? options.label ?? defaultLabel;
  const accessibleName = options.label?.trim() || visibleContent;
  const dir = options.dir ?? (lang === 'ar' || lang === 'he' ? 'rtl' : 'ltr');

  const hostAttrs = [
    options.value !== undefined ? ` value="${getEscapeHtml(options.value)}"` : '',
    ` size="${getEscapeHtml(size)}"`,
    options.variant ? ` variant="${getEscapeHtml(options.variant)}"` : '',
    options.tone ? ` tone="${getEscapeHtml(options.tone)}"` : '',
    options.appearance ? ` appearance="${getEscapeHtml(options.appearance)}"` : '',
    options.shape ? ` shape="${getEscapeHtml(options.shape)}"` : '',
    options.iconOnly ? ' icon-only' : '',
    options.disabled ? ' disabled' : '',
    options.label ? ` label="${getEscapeHtml(options.label)}"` : '',
    options.locale ? ` locale="${getEscapeHtml(locale)}"` : '',
    ` dir="${getEscapeHtml(dir)}"`,
  ].join('');

  const buttonAttrs = [
    'type="button"',
    'part="button"',
    'class="button"',
    `aria-label="${getEscapeHtml(accessibleName)}"`,
    options.disabled ? 'disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return `<${safeTag}${hostAttrs}><template shadowrootmode="open"><style>${SSR_STYLES}</style><button ${buttonAttrs}><slot>${getEscapeHtml(visibleContent)}</slot></button></template>${options.content ? getEscapeHtml(options.content) : ''}</${safeTag}>`;
}


/** Alias of `renderCopyButtonToString` matching `render*Html()` conventions. */
export const renderCopyButtonHtml = renderCopyButtonToString;
