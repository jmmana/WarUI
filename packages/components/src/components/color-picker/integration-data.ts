import { renderToStaticPreview } from './static-preview.js';

/* ---- declarative shadow DOM and entry points (F20 / F21) ---- */
export function renderDeclarativeShadowDom(value: string): string {
  const preview = renderToStaticPreview({ value });
  return `<war-color-picker data-value="${value.replace(/"/g, '&quot;')}"><template shadowrootmode="open">${preview}<slot></slot></template></war-color-picker>`;
}

export interface EntryPoint {
  name: string;
  imports: string;
  budgetGzip: number;
  includesUi: boolean;
}

export const ENTRY_POINTS: readonly EntryPoint[] = [
  {
    name: 'color utilities',
    imports: 'color-utils',
    budgetGzip: 6500,
    includesUi: false,
  },
  {
    name: 'static renderer',
    imports: 'static-preview',
    budgetGzip: 2500,
    includesUi: false,
  },
  {
    name: 'full picker',
    imports: 'war-color-picker',
    budgetGzip: 15815,
    includesUi: true,
  },
];

/** Dynamic import with retry; resolves the loaded module or rejects after the attempts. */
export async function loadColorPicker<T>(
  importer: () => Promise<T>,
  options: { retries?: number; delayMs?: number } = {},
): Promise<T> {
  const retries = options.retries ?? 2;
  let last: unknown;
  for (let i = 0; i <= retries; i++) {
    try {
      return await importer();
    } catch (error) {
      last = error;
      if (i < retries)
        await new Promise((r) => setTimeout(r, options.delayMs ?? 50));
    }
  }
  throw last instanceof Error
    ? last
    : new Error('Failed to load the color picker');
}
export type { ValidationResult, Validator } from './integration-validators.js';
export { validationMessages, validators, composeValidators } from './integration-validators.js';
export type { RendererParams, EditorParams, EditorContract } from './integration-grid-bridges.js';
export { createCellRendererBridge, warColorCellRenderer, createCellEditorBridge, warColorCellEditor } from './integration-grid-bridges.js';
export type { TokenSwatch, TokenLoad, TokenExportFormat } from './integration-tokens.js';
export { loadTokens, sanitizeIdentifier, exportTokens, toCssVariables } from './integration-tokens.js';
