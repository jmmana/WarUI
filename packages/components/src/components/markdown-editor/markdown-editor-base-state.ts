import type * as ExportFeature from './features/export.js';
import { getCoreMode } from './markdown-editor-view-mode.js';
import type { WarMarkdownEditorViewMode } from './markdown-editor-types.js';
import type { WarMarkdownEditorExportOptions } from './markdown-editor-types.js';
import { loadFeature } from '../../base/features.js';
import { isMac } from './markdown-editor-constants.js';
import { getHTML } from './markdown-editor-content.js';
import {
  getAllowedModes,
  resolveDialectValue,
  setExtension,
  getDialect,
} from './markdown-editor-dialect.js';
import { getMarkdownEditorHost } from './markdown-editor-host.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import {
  getShortcutLabel,
  openShortcutHelp,
  closeShortcutHelp,
} from './markdown-editor-keyboard.js';
import {
  focusPane,
  applyModeRequest,
  getScrollState,
  setScrollState,
} from './markdown-editor-layout.js';
import { getDialectKey } from './markdown-editor-misc.js';
import { toggleTask } from './markdown-editor-task-toggle.js';
import { getRenderOptions } from './markdown-editor-render-options.js';
import type {
  WarMarkdownEditorMode,
  WarMarkdownEditorLayout,
  WarMarkdownEditorPreviewStats,
  WarMarkdownEditorDialectPreset,
  WarMarkdownEditorExtensionName,
  WarMarkdownEditorResolvedDialect,
  WarMarkdownEditorScrollState,
  WarMarkdownEditorFootnote,
} from './markdown-editor-types.js';
import { mdClamp } from './md-commands.js';
import { mdNormalizeEol, mdParse, mdPresetName } from './md-parse.js';
import type { MdDocument } from './md-parse.js';
import { mdRenderDoc } from './md-render.js';
import type * as ViewsFeature from './features/views.js';
import { WarElement } from '../../base/war-element.js';

/** Exposes the text, mode, layout, parse, dialect and pane element getters of the markdown editor. */
export class MarkdownEditorStateBase extends WarElement {
  // ---------------------------------------------------------------- state

  /** The current markdown with line endings normalised to LF. */
  get text(): string {
    const host = getMarkdownEditorHost(this);
    return mdNormalizeEol(
      host.value !== undefined
        ? String(getMarkdownEditorInternals(this).pending ?? host.value ?? '')
        : getMarkdownEditorInternals(this).internalText,
    );
  }

  get isControlled(): boolean {
    const host = getMarkdownEditorHost(this);
    return host.value !== undefined;
  }

  /** The mode or view layout as it was asked for. */
  get viewModeInternal(): WarMarkdownEditorViewMode {
    return getMarkdownEditorInternals(this).modeInternal;
  }

  /** The effective mode. */
  get currentMode(): WarMarkdownEditorMode {
    const host = getMarkdownEditorHost(this);
    const wanted = getCoreMode(
      host.mode ?? getMarkdownEditorInternals(this).modeInternal,
    );
    const allowed = getAllowedModes(getMarkdownEditorHost(this));
    return allowed.includes(wanted) ? wanted : allowed[0]!;
  }

  get currentSplitRatio(): number {
    const host = getMarkdownEditorHost(this);
    const internals = getMarkdownEditorInternals(this);
    // A server render has no connection, so nothing has read the default yet.
    const own = internals.initialised
      ? internals.splitInternal
      : (host.defaultSplitRatio ?? internals.splitInternal);
    return mdClamp(
      host.splitRatio ?? own,
      0.1,
      0.9,
    );
  }

  get currentLayout(): WarMarkdownEditorLayout {
    const host = getMarkdownEditorHost(this);
    return host.layout;
  }

  get composing(): boolean {
    return getMarkdownEditorInternals(this).composing;
  }

  get previewStats(): WarMarkdownEditorPreviewStats | undefined {
    return getMarkdownEditorInternals(this).stats;
  }

  get parsed(): MdDocument {
    const internals = getMarkdownEditorInternals(this);
    if (
      !internals.doc ||
      internals.docText !== this.text ||
      internals.docDialectKey !== getDialectKey(getMarkdownEditorHost(this))
    ) {
      const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
      internals.doc = mdParse(
        this.text,
        resolveDialectValue(getMarkdownEditorHost(this)),
      );
      internals.parseCount++;
      internals.parseMs =
        typeof performance !== 'undefined' ? performance.now() - t0 : 0;
      internals.docText = this.text;
      internals.docDialectKey = getDialectKey(getMarkdownEditorHost(this));
    }
    return internals.doc;
  }

  /** The preset the dialect property resolves to; unknown names warn once and fall back to commonmark. */
  get presetName(): WarMarkdownEditorDialectPreset {
    const host = getMarkdownEditorHost(this);
    const internals = getMarkdownEditorInternals(this);
    const name = mdPresetName(host.dialect);
    if (name) return name;
    if (internals.warnedPreset !== host.dialect) {
      internals.warnedPreset = host.dialect;
      console.warn(
        `[war-markdown-editor] Unknown dialect "${String(host.dialect)}"; using "commonmark".`,
      );
    }
    return 'commonmark';
  }

  /**
   * Turns one extension on or off, or sets its options (which enables it unless enabled is false).
   * Returns false and warns for an unknown extension name.
   */
  setExtension(
    name: WarMarkdownEditorExtensionName,
    value: boolean | Record<string, unknown>,
  ): boolean {
    return setExtension(getMarkdownEditorHost(this), name, value);
  }

  /** How many times the document was parsed. */
  get parseCount(): number {
    return getMarkdownEditorInternals(this).parseCount;
  }

  /** The active preset and the resolved extension map. */
  getDialect(): WarMarkdownEditorResolvedDialect {
    return getDialect(getMarkdownEditorHost(this));
  }

  private get isMac(): boolean {
    const host = getMarkdownEditorHost(this);
    return host.platform === 'mac'
      ? true
      : host.platform === 'other'
        ? false
        : isMac();
  }

  // ------------------------------------------------------------- source

  get sourceElement(): HTMLTextAreaElement | null {
    return (
      this.renderRoot?.querySelector<HTMLTextAreaElement>('textarea.source') ??
      null
    );
  }

  get previewElement(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('.preview') ?? null;
  }

  get richElement(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('.rich') ?? null;
  }

  /** Human readable label of a binding for the current platform. */
  shortcutLabel(binding: string): string {
    return getShortcutLabel(getMarkdownEditorHost(this), binding);
  }

  openShortcutHelp(): void {
    return openShortcutHelp(getMarkdownEditorHost(this));
  }

  closeShortcutHelp(): void {
    return closeShortcutHelp(getMarkdownEditorHost(this));
  }

  /** Moves focus to one pane. */
  focusPane(pane: 'source' | 'preview' | 'rich'): void {
    return focusPane(getMarkdownEditorHost(this), pane);
  }

  getMode(): WarMarkdownEditorMode {
    return this.currentMode;
  }

  setMode(mode: WarMarkdownEditorViewMode): boolean {
    return applyModeRequest(getMarkdownEditorHost(this), mode, 'api');
  }

  getScrollState(): WarMarkdownEditorScrollState {
    return getScrollState(getMarkdownEditorHost(this));
  }

  setScrollState(state: { line: number; offset?: number }): void {
    return setScrollState(getMarkdownEditorHost(this), state);
  }

  /** True while the preview is being rendered. */
  isRendering(): boolean {
    const views = this.feature<typeof ViewsFeature>('views');
    return !!views?.isRendering(getMarkdownEditorHost(this));
  }

  /** Renders the preview now, whatever the update strategy. */
  refreshPreview(): WarMarkdownEditorPreviewStats | undefined {
    const host = this.previewElement;
    // A preview element only exists once the views have loaded.
    if (host)
      this.feature<typeof ViewsFeature>('views')?.renderPreviewNow(
        getMarkdownEditorHost(this),
        host,
        'refresh',
      );
    return getMarkdownEditorInternals(this).stats;
  }

  /**
   * Flips the task checkbox on a 1-based source line by editing exactly one character.
   * Returns the new state, or undefined when the line holds no task item or the editor is read-only.
   */
  toggleTask(line: number): boolean | undefined {
    return toggleTask(getMarkdownEditorHost(this), line);
  }

  /** The preview as HTML to take elsewhere: a fragment, or a whole page with `standalone`. */
  async getPreviewHtml(
    options?: WarMarkdownEditorExportOptions,
  ): Promise<string> {
    const module = await loadFeature<typeof ExportFeature>(this, 'export');
    if (!module) throw new Error('The export did not load. Try again.');
    return module.getPreviewHtml(getMarkdownEditorHost(this), options);
  }

  /** The sanitised HTML the preview shows for the current value. */
  getHTML(): string {
    return getHTML(getMarkdownEditorHost(this));
  }

  /** The referenced footnotes in numbering order: label, number, reference count and AST node. */
  getFootnotes(): WarMarkdownEditorFootnote[] {
    return mdRenderDoc(
      this.parsed,
      getRenderOptions(getMarkdownEditorHost(this), false),
    ).footnotes.map((f) => ({ ...f }));
  }
}
