import { html } from 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import './rte-commands.js';
import './rte-core.js';
import { docHash, textContent } from './rte-doc.js';
import { fromHTML, fromJSON, fromMarkdown, migrateDocument, toEnvelope, toHTML, toJSONString, toMarkdown } from './rte-serialize.js';
import './rte-schema.js';
import './rte-state.js';
import { resolveTags } from './rte-marks.js';
import './rte-styles.js';
import './rte-view.js';
import type { WarRichTextEditorEnvelope, WarRichTextEditorNormalizationReport, WarRichTextEditorTemplateResult } from './rte-public.js';
import '../../base/features.js';

import { type RichTextEditorHost } from './rte-editor-host.js';
import { getRichTextEditorInternals } from './rte-editor-internals.js';
import './rte-editor-document.js';
import { isEditorEmpty } from './rte-editor-dom-sync.js';
import { fireEditorEvent } from './rte-editor-events.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';
import { handleBeforeInput, handleCompositionEnd, handleCompositionStart, handleEditorKeyDown, handleEditorPaste, handleSurfaceFocus } from './rte-editor-input.js';
import { createToolbarContext } from './rte-editor-toolbar.js';
import { getFontPolicy } from './rte-editor-values.js';

/** The document as a versioned JSON string. */
export function handleEditorToJSON(host: RichTextEditorHost, options: { stableKeyOrder?: boolean; pretty?: boolean } = {}): string {
  return toJSONString(host.core.schema, host.core.getValue(), {
    ...options,
    ...(host.schemaVersion !== undefined
      ? { schemaVersion: host.schemaVersion }
      : {}),
  });

}

/** Executes handleEditorToEnvelope for WarRichTextEditor. */
export function handleEditorToEnvelope(host: RichTextEditorHost): WarRichTextEditorEnvelope {
  return toEnvelope(
    host.core.schema,
    host.core.getValue(),
    host.schemaVersion !== undefined
      ? { schemaVersion: host.schemaVersion }
      : {},
  );

}

/** Executes handleEditorFromJSON for WarRichTextEditor. */
export function handleEditorFromJSON(host: RichTextEditorHost, json: string | object): { ok: boolean; report: WarRichTextEditorNormalizationReport; error?: string; } {
  try {
    const parsed = fromJSON(host.core.schema, json);
    let doc = parsed.doc;
    if (host.schemaVersion !== undefined) {
      const m = migrateDocument(
        host.core.schema,
        parsed,
        host.migrations ?? {},
        host.schemaVersion,
        { failOnMissing: host.failOnMissingMigration },
      );
      doc = m.doc;
      fireEditorEvent(host, 'migrate', m.report, 'onMigrate');
    }
    return host.loadValue(doc);
  } catch (e) {
    const message = (e as Error).message;
    fireEditorEvent(host, 'error', { code: 'json', message }, 'onEditorError');
    return {
      ok: false,
      report: { changed: false, entries: [] },
      error: message,
    };
  }

}

/** Executes handleEditorToHTML for WarRichTextEditor. */
export function handleEditorToHTML(host: RichTextEditorHost, options: { dataAttributes?: boolean } = {}): string {
  return toHTML(host.core.getValue(), {
    ...options,
    tags: resolveTags(host.markOptions),
    multicolor: host.markOptions?.['highlight']?.multicolor !== false,
  });

}

/** Executes handleEditorFromHTML for WarRichTextEditor. */
export function handleEditorFromHTML(host: RichTextEditorHost, html: string): boolean {
  return host.core.setValue(
    fromHTML(html, host.core.schema, getFontPolicy(host)),
    { origin: 'api', keepHistory: true },
  );

}

/** Executes handleEditorToMarkdown for WarRichTextEditor. */
export function handleEditorToMarkdown(host: RichTextEditorHost, options: { flavor?: 'commonmark' | 'gfm' } = {}): string {
  return toMarkdown(host.core.schema, host.core.getValue(), {
    ...options,
    onLossyConversion: (r) => host.onLossyConversion?.(r),
  });

}

/** Executes handleEditorFromMarkdown for WarRichTextEditor. */
export function handleEditorFromMarkdown(host: RichTextEditorHost, markdown: string): boolean {
  return host.core.setValue(fromMarkdown(markdown, host.core.schema), {
    origin: 'api',
    keepHistory: true,
  });

}

/** A hash of the document, equal for equal documents. */
export function getHash(host: RichTextEditorHost): string {
  return docHash(host.core.getValue());

}

/** Executes getText for WarRichTextEditor. */
export function getText(host: RichTextEditorHost): string {
  return textContent(host.core.getValue());

}

/** Executes getIsEmpty for WarRichTextEditor. */
export function getIsEmpty(host: RichTextEditorHost): boolean {
  const internals = getRichTextEditorInternals(host);
  return internals.core ? isEditorEmpty(host) : true;

}

/** Executes formResetCallback for WarRichTextEditor. */
export function formResetCallback(host: RichTextEditorHost): void {
  host.reset();

}

/** Executes formDisabledCallback for WarRichTextEditor. */
export function formDisabledCallback(host: RichTextEditorHost, disabled: boolean): void {
  host.disabled = disabled;

}

/** Executes syncEditorFormValue for WarRichTextEditor. */
export function syncEditorFormValue(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  const i = host.internals;
  if (!i?.setFormValue || !internals.core) return;
  if (host.name) setInternalsFormValue(i, host.toJSON());
  if (i.setValidity) {
    if (host.required && !host.text.trim())
      setInternalsValidity(i, { valueMissing: true }, 'Content is required');
    else setInternalsValidity(i, {});
  }

}

/** Executes renderEditor for WarRichTextEditor. */
export function renderEditor(host: RichTextEditorHost): WarRichTextEditorTemplateResult {
  const internals = getRichTextEditorInternals(host);
  const editable = host.core.editable;
  const labelled = host.labelledBy;
  return html`<div class="frame" part="frame">
    ${host.renderFeature('toolbar', createToolbarContext(host))}
    <div
      class="surface"
      part="surface"
      role="textbox"
      aria-multiline="true"
      aria-label=${host.label || (labelled ? '' : 'Rich text editor')}
      aria-labelledby=${labelled || ''}
      aria-placeholder=${host.placeholder}
      aria-readonly=${host.readOnly ? 'true' : 'false'}
      aria-disabled=${host.disabled ? 'true' : 'false'}
      data-placeholder=${host.placeholder}
      contenteditable=${editable ? 'true' : 'false'}
      tabindex=${host.disabled ? -1 : 0}
      spellcheck="true"
      @beforeinput=${(e: InputEvent) => handleBeforeInput(host, e)}
      @keydown=${(e: KeyboardEvent) => handleEditorKeyDown(host, e)}
      @compositionstart=${() => handleCompositionStart(host)}
      @compositionend=${(e: CompositionEvent) => handleCompositionEnd(host, e)}
      @paste=${(e: ClipboardEvent) => handleEditorPaste(host, e)}
      @focus=${() => handleSurfaceFocus(host)}
    ></div>
    <span class="sr-only" aria-live="polite">${internals.announce}</span>
  </div>`;

}
