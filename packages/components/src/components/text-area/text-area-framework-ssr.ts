import type {
  WarTextAreaLabelPlacement,
  WarTextAreaResize,
  WarTextAreaWrap,
} from './text-area-helpers.js';
import type {
  WarTextAreaVariant,
  WarTextAreaSize,
} from './text-area-presentation-helpers.js';

// ---------------------------------------------------------------------------
// F07 — Deterministic SSR Markup & Hydration
// ---------------------------------------------------------------------------

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function formatHtmlAttr(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

export interface WarTextAreaSsrOptions {
  tag?: string;
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  label?: string;
  labelPlacement?: WarTextAreaLabelPlacement;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  showCount?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  variant?: WarTextAreaVariant;
  size?: WarTextAreaSize;
  resize?: WarTextAreaResize;
  wrap?: WarTextAreaWrap;
  error?: string;
  hint?: string;
  lang?: string;
  dir?: 'ltr' | 'rtl' | 'auto';
  prefix?: string;
  suffix?: string;
  empty?: string;
  /** Emits an accessible light-DOM fallback slot for pre-script / static environments. */
  staticFallback?: boolean;
}

/** Lists the host attributes the server HTML sets from the options. */
function collectSsrAttributes(options: WarTextAreaSsrOptions): string[] {
  const attrs: string[] = [];
  if (options.id !== undefined) attrs.push(`id="${formatHtmlAttr(options.id)}"`);
  if (options.name !== undefined) attrs.push(`name="${formatHtmlAttr(options.name)}"`);
  if (options.value !== undefined) attrs.push(`value="${formatHtmlAttr(options.value)}"`);
  if (options.defaultValue !== undefined) {
    attrs.push(`default-value="${formatHtmlAttr(options.defaultValue)}"`);
  }
  if (options.label !== undefined) attrs.push(`label="${formatHtmlAttr(options.label)}"`);
  if (options.labelPlacement !== undefined) {
    attrs.push(`label-placement="${formatHtmlAttr(options.labelPlacement)}"`);
  }
  if (options.placeholder !== undefined) {
    attrs.push(`placeholder="${formatHtmlAttr(options.placeholder)}"`);
  }
  if (options.rows !== undefined) attrs.push(`rows="${String(options.rows)}"`);
  if (options.maxLength !== undefined) {
    attrs.push(`max-length="${String(options.maxLength)}"`);
  }
  if (options.showCount) attrs.push('show-count');
  if (options.disabled) attrs.push('disabled');
  if (options.readOnly) attrs.push('readonly');
  if (options.required) attrs.push('required');
  if (options.variant !== undefined) {
    attrs.push(`variant="${formatHtmlAttr(options.variant)}"`);
  }
  if (options.size !== undefined) attrs.push(`size="${formatHtmlAttr(options.size)}"`);
  if (options.resize !== undefined) {
    attrs.push(`resize="${formatHtmlAttr(options.resize)}"`);
  }
  if (options.wrap !== undefined) attrs.push(`wrap="${formatHtmlAttr(options.wrap)}"`);
  if (options.error !== undefined) attrs.push(`error="${formatHtmlAttr(options.error)}"`);
  if (options.hint !== undefined) attrs.push(`hint="${formatHtmlAttr(options.hint)}"`);
  if (options.lang !== undefined) attrs.push(`lang="${formatHtmlAttr(options.lang)}"`);
  if (options.dir !== undefined) attrs.push(`dir="${formatHtmlAttr(options.dir)}"`);
  return attrs;
}

/** Lists the slotted children and the static textarea fallback of the server HTML. */
function collectSsrChildren(options: WarTextAreaSsrOptions): string[] {
  const children: string[] = [];
  if (options.label !== undefined) {
    children.push(`<span slot="label">${formatHtmlAttr(options.label)}</span>`);
  }
  if (options.prefix !== undefined) {
    children.push(`<span slot="prefix">${formatHtmlAttr(options.prefix)}</span>`, );
  }
  if (options.suffix !== undefined) {
    children.push(`<span slot="suffix">${formatHtmlAttr(options.suffix)}</span>`, );
  }
  if (options.empty !== undefined) {
    children.push(`<span slot="empty">${formatHtmlAttr(options.empty)}</span>`);
  }
  if (options.staticFallback) {
    const fallbackValue = formatHtmlAttr(options.value ?? options.defaultValue ?? '', );
    const fallbackLabel = options.label ? ` aria-label="${formatHtmlAttr(options.label)}"` : '';
    const fallbackName = options.name ? ` name="${formatHtmlAttr(options.name)}"` : '';
    const fallbackDisabled = options.disabled ? ' disabled' : '';
    const fallbackReadOnly = options.readOnly ? ' readonly' : '';
    children.push(
      `<textarea data-war-ssr-fallback${fallbackName}${fallbackLabel}${fallbackDisabled}${fallbackReadOnly}>${fallbackValue}</textarea>`,
    );
  }
  return children;
}

/**
 * Generates deterministic, locale-independent server HTML for `<war-text-area>`
 * that renders readable light DOM and hydrates without mismatch or flicker.
 */
export function renderTextAreaHtml(options: WarTextAreaSsrOptions): string {
  const safeTag =
    (options.tag ?? 'war-text-area').replace(/[^a-z0-9-]/gi, '') || 'war-text-area';
  const attrs = collectSsrAttributes(options);
  const children = collectSsrChildren(options);

  const attrPart = attrs.length > 0 ? ` ${attrs.join(' ')}` : '';
  return `<${safeTag}${attrPart}>${children.join('')}</${safeTag}>`;
}

// ---------------------------------------------------------------------------
// F10 — Portal Container Resolution
// ---------------------------------------------------------------------------

/** Resolves a `HTMLElement` or CSS selector container safely for popup portals. */
export function resolvePortalContainer(
  container: HTMLElement | string | null | undefined,
  doc: Document,
): HTMLElement | null {
  if (!container) return null;
  if (typeof container === 'string') {
    return doc.querySelector<HTMLElement>(container);
  }
  return container.isConnected ? container : container;
}

// ---------------------------------------------------------------------------
// F11 — Lazy Loading, Tree-Shaking & CDN Metadata
// ---------------------------------------------------------------------------

export interface WarTextAreaBundleModuleInfo {
  readonly id: string;
  readonly entry: string;
  readonly summary: string;
  readonly estimatedKb: number;
}

export const WAR_TEXT_AREA_BUNDLE_MODULES: readonly WarTextAreaBundleModuleInfo[] =
  /* @__PURE__ */ Object.freeze([
    {
      id: 'core',
      entry: '@warlockcode/warui/components/text-area/war-text-area.js',
      summary: 'Core <war-text-area> element, validation, sizing, and forms',
      estimatedKb: 18,
    },
    {
      id: 'editing',
      entry:
        '@warlockcode/warui/components/text-area/text-area-editing-helpers.js',
      summary: 'Undo/redo history, mentions, emoji, snippets, find/replace',
      estimatedKb: 6,
    },
    {
      id: 'collaboration',
      entry:
        '@warlockcode/warui/components/text-area/text-area-collaboration-helpers.js',
      summary:
        'Drafts, annotations, versions, diffing, remote cursors, transforms',
      estimatedKb: 5,
    },
    {
      id: 'theming',
      entry:
        '@warlockcode/warui/components/text-area/text-area-theming-helpers.js',
      summary: 'Dynamic palettes, token exports, contrast checks, font scales',
      estimatedKb: 4,
    },
    {
      id: 'i18n',
      entry:
        '@warlockcode/warui/components/text-area/text-area-i18n-helpers.js',
      summary: 'Locale formatting, plural rules, bidi, vertical scripts',
      estimatedKb: 3,
    },
    {
      id: 'framework',
      entry:
        '@warlockcode/warui/components/text-area/text-area-framework-helpers.js',
      summary: 'Adapters, SSR markup, typed event map, lazy loader',
      estimatedKb: 3,
    },
    {
      id: 'testing',
      entry:
        '@warlockcode/warui/components/text-area/text-area-testing-helpers.js',
      summary: 'Framework-agnostic and per-framework testing utilities',
      estimatedKb: 2,
    },
  ]);

/** Builds a CDN ES module URL for no-build script/importmap usage. */
export function getTextAreaCdnUrl(options?: {
  version?: string;
  cdn?: 'esm.sh' | 'unpkg' | 'jsdelivr';
  entry?: string;
}): string {
  const version = options?.version ?? 'latest';
  const entry = options?.entry ?? 'dist/components/text-area/war-text-area.js';
  const cdn = options?.cdn ?? 'esm.sh';
  if (cdn === 'unpkg') {
    return `https://unpkg.com/@warlockcode/warui@${version}/${entry}`;
  }
  if (cdn === 'jsdelivr') {
    return `https://cdn.jsdelivr.net/npm/@warlockcode/warui@${version}/${entry}`;
  }
  return `https://esm.sh/@warlockcode/warui@${version}/${entry}`;
}
