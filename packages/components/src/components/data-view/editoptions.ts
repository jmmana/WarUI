/** The popup and panel editor options the issue names, on top of `dialog` and `panel`. */
import { html, nothing, type TemplateResult } from 'lit';
import type { WarDataViewEditing } from './edit.js';

type Item = Record<string, unknown>;

declare module './edit.js' {
  interface WarDataViewEditing {
    /** Title of the popup; `{name}` takes that field of the item. */
    popupTitle?: string | ((item: Item) => string);
    popupEditorOptions?: { width?: 'sm' | 'md' | 'lg' | (string & {}); closeOnBackdrop?: boolean };
    /** Where the form panel docks; `replace` takes the place of the view. */
    formEditorPosition?: 'right' | 'bottom' | 'replace';
    formLayout?: 'single-column' | 'two-column';
  }
}

const WIDTHS: Readonly<Record<string, string>> = { sm: '20rem', md: '32rem', lg: '48rem' };

const SURFACE = 'background:var(--war-color-surface,Canvas);padding:1rem;overflow:auto;z-index:1000';

/** `popup` is the dialog; `form` and a panel position are the panel. */
export function getEditorMode(options: WarDataViewEditing | undefined): string {
  const mode = options?.editMode;
  if (mode === 'popup') return 'dialog';
  if (mode === 'form') return 'panel';
  if ((!mode || mode === 'inline') && options?.formEditorPosition) return 'panel';
  return mode ?? 'inline';
}

/** True when the editor takes the place of the view. */
export const isReplaceEditor = (options: WarDataViewEditing): boolean =>
  options.editMode === 'replace' || options.formEditorPosition === 'replace';

/** The popup's title when one is set. */
export function getPopupTitle(options: WarDataViewEditing, item: Item): string | undefined {
  const title = options.popupTitle ?? options.editorTitle;
  return typeof title === 'string'
    ? title.replace(/\{(\w+)\}/g, (_, field: string) => String((item[field] as string | number | undefined) ?? ''))
    : title?.(item);
}

/** Placement for the options that ask for it; `dialog` and `panel` keep their look. */
export function getEditorStyle(options: WarDataViewEditing): string {
  const styles: string[] = [];
  if (options.editMode === 'popup') {
    const width = options.popupEditorOptions?.width ?? 'md';
    styles.push(`position:fixed;top:50%;left:50%;translate:-50% -50%;max-height:90vh;inline-size:min(92vw,${WIDTHS[width] ?? width});${SURFACE}`);
  } else if (options.formEditorPosition === 'right') {
    styles.push(`position:absolute;inset-block:0;inset-inline-end:0;inline-size:min(100%,24rem);${SURFACE}`);
  } else if (options.formEditorPosition === 'bottom') {
    styles.push(`position:sticky;bottom:0;max-height:50%;${SURFACE}`);
  }
  if (options.formLayout === 'two-column')
    styles.push('display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem;align-content:start');
  return styles.join(';');
}

/** The shade behind a popup; a click on it cancels only when asked to. */
export function renderBackdrop(options: WarDataViewEditing, cancel: () => void): TemplateResult | typeof nothing {
  if (options.editMode !== 'popup') return nothing;
  return html`<div
    part="editor-backdrop"
    style="position:fixed;inset:0;background:color-mix(in srgb,var(--war-color-scrim,oklch(0 0 0)) 40%,transparent);z-index:999"
    @mousedown=${(event: Event) => event.preventDefault()}
    @click=${() => options.popupEditorOptions?.closeOnBackdrop && cancel()}
  ></div>`;
}
