import { html, type PropertyValues } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { RichTextCore } from './rte-core.js';
import { fromHTML, fromJSON, fromMarkdown, toEnvelope, toHTML, toMarkdown } from './rte-serialize.js';
import { type RichTextSchema } from './rte-schema.js';
import type { WarRichTextEditorEnvelope, WarRichTextEditorNormalizationReport, WarRichTextEditorState, WarRichTextEditorTemplateResult } from './rte-public.js';
import { getRichTextEditorHost } from './rte-editor-host.js';
import { getCore, getIsComposing, getLoadError, getState } from './rte-editor-events.js';
import { formDisabledCallback, formResetCallback, getHash, getIsEmpty, getText, handleEditorFromHTML, handleEditorFromJSON, handleEditorFromMarkdown, handleEditorToEnvelope, handleEditorToHTML, handleEditorToJSON, handleEditorToMarkdown, renderEditor } from './rte-editor-io.js';
import { handleEditorConnectedCallback, handleEditorDisconnectedCallback, handleEditorFirstUpdated, handleEditorUpdated, handleEditorWillUpdate } from './rte-editor-lifecycle.js';
import { getResolvedSchema } from './rte-editor-mount.js';
import { getEffectiveKeymap } from './rte-editor-toolbar.js';

/** Ciclo de vida de Lit, renderizado, esquema, formularios y serialización de `WarRichTextEditor`. */
export class RichTextEditorBaseLifecycle extends WarElement {
  readonly internals: ElementInternals | undefined;

  constructor() {
    super();
    this.internals =
      typeof this.attachInternals === 'function'
        ? this.attachInternals()
        : undefined;
  }

  get effectiveKeymap(): Record<string, string> { return getEffectiveKeymap(getRichTextEditorHost(this)); }

  get resolvedSchema(): RichTextSchema { return getResolvedSchema(getRichTextEditorHost(this)); }

  get core(): RichTextCore { return getCore(getRichTextEditorHost(this)); }

  get state(): WarRichTextEditorState { return getState(getRichTextEditorHost(this)); }

  get isComposing(): boolean { return getIsComposing(getRichTextEditorHost(this)); }

  get loadError(): unknown { return getLoadError(getRichTextEditorHost(this)); }

  override connectedCallback(): void { super.connectedCallback(); handleEditorConnectedCallback(getRichTextEditorHost(this)); }

  override disconnectedCallback(): void { super.disconnectedCallback(); handleEditorDisconnectedCallback(getRichTextEditorHost(this)); }

  override willUpdate(changed: PropertyValues): void { return handleEditorWillUpdate(getRichTextEditorHost(this), changed); }

  override firstUpdated(): void { return handleEditorFirstUpdated(getRichTextEditorHost(this)); }

  override updated(): void { return handleEditorUpdated(getRichTextEditorHost(this)); }

  toJSON(options: { stableKeyOrder?: boolean; pretty?: boolean } = {}): string { return handleEditorToJSON(getRichTextEditorHost(this), options); }

  toEnvelope(): WarRichTextEditorEnvelope { return handleEditorToEnvelope(getRichTextEditorHost(this)); }

  fromJSON(json: string | object): { ok: boolean; report: WarRichTextEditorNormalizationReport; error?: string; } { return handleEditorFromJSON(getRichTextEditorHost(this), json); }

  toHTML(options: { dataAttributes?: boolean } = {}): string { return handleEditorToHTML(getRichTextEditorHost(this), options); }

  fromHTML(html: string): boolean { return handleEditorFromHTML(getRichTextEditorHost(this), html); }

  toMarkdown(options: { flavor?: 'commonmark' | 'gfm' } = {}): string { return handleEditorToMarkdown(getRichTextEditorHost(this), options); }

  fromMarkdown(markdown: string): boolean { return handleEditorFromMarkdown(getRichTextEditorHost(this), markdown); }

  get hash(): string { return getHash(getRichTextEditorHost(this)); }

  get text(): string { return getText(getRichTextEditorHost(this)); }

  get isEmpty(): boolean { return getIsEmpty(getRichTextEditorHost(this)); }

  formResetCallback(): void { return formResetCallback(getRichTextEditorHost(this)); }

  formDisabledCallback(disabled: boolean): void { return formDisabledCallback(getRichTextEditorHost(this), disabled); }

  protected override render(): WarRichTextEditorTemplateResult { return renderEditor(getRichTextEditorHost(this)); }
}
