import { MARKDOWN_EDITOR_PROPERTIES } from './markdown-editor-properties.js';
import { applyModeRequest } from './markdown-editor-layout.js';
import {
  renderPreviewNow,
  getRenderOptions,
} from './markdown-editor-preview.js';
import { mdRenderDoc } from './md-render.js';
import { mdToAst, mdWalk } from './md-ast.js';
import { applyCommit } from './markdown-editor-source.js';
import {
  type MdBlock,
  type MdDocument,
  type MdExtensionName,
  mdNormalizeEol,
  mdParse,
  mdPresetName,
} from './md-parse.js';
import type { MdContainerRenderer } from './md-render.js';
import type { MdFrontMatter } from './md-frontmatter.js';
import { type MdPosition, mdAstSchemaVersion } from './md-ast.js';
import type { PropertyDeclarations, PropertyValues } from 'lit';
import { WarElement } from '../../base/war-element.js';
import type {
  WarMarkdownEditorAstNode,
  WarMarkdownEditorAstRoot,
  WarMarkdownEditorAstVisitor,
  WarMarkdownEditorChangeOrigin,
  WarMarkdownEditorDialect,
  WarMarkdownEditorDialectPreset,
  WarMarkdownEditorExtensionName,
  WarMarkdownEditorExtensions,
  WarMarkdownEditorFootnote,
  WarMarkdownEditorHeadingNode,
  WarMarkdownEditorHtmlAllowlist,
  WarMarkdownEditorHtmlPolicy,
  WarMarkdownEditorKeyBindings,
  WarMarkdownEditorLayout,
  WarMarkdownEditorMode,
  WarMarkdownEditorOutlineEntry,
  WarMarkdownEditorPreviewStats,
  WarMarkdownEditorPreviewUpdate,
  WarMarkdownEditorResolvedDialect,
  WarMarkdownEditorScrollState,
  WarMarkdownEditorSelection,
  WarMarkdownEditorSourceRange,
  WarMarkdownEditorSplitOrientation,
  WarMarkdownEditorViewState,
} from './markdown-editor-types.js';
import {
  applyAdmonitionType,
  applyContainer,
  getFrontMatter,
  getHTML,
  getOutline,
} from './markdown-editor-content.js';
import {
  applyReset,
  getValidityState,
  updateForm,
} from './markdown-editor-form.js';
import {
  applyParseSchedule,
  getAllowedModes,
  getDialect,
  resolveDialectValue,
  setExtension,
} from './markdown-editor-dialect.js';
import {
  applyRedo,
  applyUndo,
  canRedo,
  canUndo,
} from './markdown-editor-history.js';
import {
  applySelection,
  applyViewState,
  focusMarkdownEditor,
  getSelection,
  getViewState,
  setSelection,
  setValue,
} from './markdown-editor-value.js';
import { applyUpdateChanges } from './markdown-editor-update.js';
import {
  applyViewRestore,
  getSourceSpans,
  handlePreviewScroll,
  handleSourceScroll,
  resolvePreviewToSource,
  resolveSourceToPreview,
} from './markdown-editor-scroll.js';
import {
  closeShortcutHelp,
  getKeyBindings,
  getShortcutLabel,
  handleKeyDown,
  handleSourceKey,
  openShortcutHelp,
} from './markdown-editor-keyboard.js';
import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import {
  focusPane,
  getPaneElement,
  getScrollState,
  handleDividerDown,
  handleDividerKey,
  handleDividerMove,
  handleDividerUp,
  handleFocusIn,
  handleFocusOut,
  setScrollState,
  updateLayout,
} from './markdown-editor-layout.js';
import { getDialectKey } from './markdown-editor-misc.js';
import {
  handleBeforeInput,
  handleCompositionEnd,
  handleCompositionStart,
  handleInput,
  syncSource,
} from './markdown-editor-source.js';
import { getEditUnit, syncSelection } from './markdown-editor-selection.js';
import { getLabelTexts } from './markdown-editor-messages.js';
import { getMarkdownEditorHost } from './markdown-editor-host.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import {
  handlePreviewClick,
  handlePreviewDblClick,
  renderPreview,
  toggleTask,
} from './markdown-editor-preview.js';
import {
  handleRichInput,
  handleRichKey,
  renderRich,
} from './markdown-editor-rich.js';
import { isMac, warMarkdownEditorModes } from './markdown-editor-constants.js';
import { mdClamp } from './md-commands.js';
import { mdStyles } from './md-styles.js';
import { render as renderTemplate } from './markdown-editor-template.js';

export type {
  WarMarkdownEditorMode,
  WarMarkdownEditorChangeOrigin,
  WarMarkdownEditorPreviewUpdate,
  WarMarkdownEditorSplitOrientation,
  WarMarkdownEditorLayout,
  WarMarkdownEditorHtmlPolicy,
  WarMarkdownEditorHtmlAllowlist,
  WarMarkdownEditorHtmlRemoval,
  WarMarkdownEditorDialectPreset,
  WarMarkdownEditorDialect,
  WarMarkdownEditorExtensionName,
  WarMarkdownEditorResolvedDialect,
  WarMarkdownEditorExtensions,
  WarMarkdownEditorContainerRenderer,
  WarMarkdownEditorHeadingNode,
  WarMarkdownEditorOutlineEntry,
  WarMarkdownEditorSourceRange,
  WarMarkdownEditorAstRoot,
  WarMarkdownEditorAstNode,
  WarMarkdownEditorAstVisitor,
  WarMarkdownEditorFrontMatter,
  WarMarkdownEditorFootnote,
  WarMarkdownEditorExtensionOptions,
  WarMarkdownEditorChangeDetail,
  WarMarkdownEditorSelection,
  WarMarkdownEditorScrollState,
  WarMarkdownEditorViewState,
  WarMarkdownEditorPreviewStats,
  WarMarkdownEditorKeyBindings,
  WarMarkdownEditorShortcutDetail,
} from './markdown-editor-types.js';
export {
  warMarkdownEditorModes,
  warMarkdownEditorDefaultBindings,
} from './markdown-editor-constants.js';

/**
 * A markdown editor with source, rich, split-preview and preview-only modes.
 * The value is always markdown; every rendered view is sanitised.
 *
 * @tag war-markdown-editor
 * @fires {CustomEvent} war-change - The markdown value changed (detail: value, previousValue, origin).
 * @fires {CustomEvent} war-input - Text was typed, including mid-composition.
 * @fires {CustomEvent} war-selectionchange - The selection changed.
 * @fires {CustomEvent} war-focus - Focus entered the editor as a whole.
 * @fires {CustomEvent} war-blur - Focus left the editor as a whole.
 * @fires {CustomEvent} war-ready - First render finished.
 * @fires {CustomEvent} war-beforemodechange - Cancelable; a mode switch is about to happen.
 * @fires {CustomEvent} war-modechange - The mode changed or a controlled mode change was requested.
 * @fires {CustomEvent} war-parse - The document was parsed after a settled change (detail: durationMs, blocks, length, dialect).
 * @fires {CustomEvent} war-dialectchange - The dialect preset or extension overrides changed (detail: preset, extensions, enabled, previous).
 * @fires {CustomEvent} war-tasktoggle - A task checkbox was toggled (detail: line, checked, text).
 * @fires {CustomEvent} war-linkcreate - A bare URL, www host or email address became a link (detail: href, text, kind).
 * @fires {CustomEvent} war-htmlsanitized - The preview removed unsafe HTML (detail: removed, each with kind, name, line and column).
 * @fires {CustomEvent} war-outlinechange - The heading outline changed after a parse (detail: outline).
 * @fires {CustomEvent} war-frontmatterchange - The front matter changed after a parse (detail: frontMatter).
 * @fires {CustomEvent} war-previewactivate - Cancelable; a preview block was double-clicked (detail: element, range).
 * @fires {CustomEvent} war-previewrender - The preview was rendered (detail: duration and block stats).
 * @fires {CustomEvent} war-linkclick - Cancelable; a link in the preview was activated.
 * @fires {CustomEvent} war-editattempt - An edit was refused because the editor is read-only.
 * @fires {CustomEvent} war-splitratiochange - The split divider was moved and released.
 * @fires {CustomEvent} war-splitratioinput - The split divider is moving.
 * @fires {CustomEvent} war-layoutchange - The split layout changed.
 * @fires {CustomEvent} war-historychange - The undo history changed.
 * @fires {CustomEvent} war-shortcut - Cancelable; a keyboard shortcut is about to run.
 * @fires {CustomEvent} war-viewstatechange - The view state changed.
 * @fires {CustomEvent} war-performancemark - A local timing mark.
 * @fires {CustomEvent} war-compositionstart - IME composition started.
 * @fires {CustomEvent} war-compositionend - IME composition ended.
 * @csspart base - The outer container.
 * @csspart modes - The mode switcher.
 * @csspart mode - One mode button.
 * @csspart source - The source textarea.
 * @csspart rich - The rich editing surface.
 * @csspart preview - The rendered preview.
 * @csspart divider - The split divider.
 */
export class WarMarkdownEditor extends WarElement {
  static formAssociated = true;
  static override styles = [WarElement.styles, ...mdStyles];
  /** Loaded when the shortcut help opens; `markdown-editor/full` loads it up front. */
  static override features = defineFeatures({
    help: {
      props: { helpOpen: false },
      load: () => import('./features/help.js'),
    },
  });
  static override properties: PropertyDeclarations = MARKDOWN_EDITOR_PROPERTIES;

  /** The markdown. When defined, the editor is controlled and the host must echo war-change back. */
  declare value: string | undefined;
  /** Initial markdown of an uncontrolled editor, applied once and on reset. */
  declare defaultValue: string;
  /** The active mode. When defined, the editor is controlled. */
  declare mode: WarMarkdownEditorMode | undefined;
  declare defaultMode: WarMarkdownEditorMode;
  declare modes: readonly WarMarkdownEditorMode[];
  declare modeLabels: Partial<Record<WarMarkdownEditorMode, string>>;
  declare showModeSwitcher: boolean;
  declare placeholder: string;
  declare placeholderInPreview: boolean;
  declare readOnly: boolean;
  declare disabled: boolean;
  declare name: string;
  declare required: boolean;
  declare label: string;
  declare lineWrapping: boolean;
  declare sourceHighlighting: boolean;
  declare tabSize: number;
  declare insertSpaces: boolean;
  declare unsupportedSyntaxStrategy: 'raw-block' | 'read-only-island';
  declare dialect: WarMarkdownEditorDialectPreset | (string & {});
  declare dialectOptions: Partial<WarMarkdownEditorDialect> | undefined;
  /** Per-extension switches and options applied on top of the preset. */
  declare extensions: WarMarkdownEditorExtensions | undefined;
  declare htmlPolicy: WarMarkdownEditorHtmlPolicy;
  /** Extra tags and attributes kept by the sanitize policy; script, style and on* attributes never survive. */
  declare htmlAllowlist: WarMarkdownEditorHtmlAllowlist | undefined;
  declare sanitize: boolean;
  declare linkBase: string;
  /** The target attribute of external links, for example _blank. */
  /** Adds data-sourcepos="line:col-line:col" to rendered blocks. */
  declare sourcePositions: boolean;
  /** A double click in the preview moves the source caret to the start of that block. */
  declare jumpToSource: boolean;
  /** Whether headings get ids. */
  declare headingIds: boolean;
  /** Prepended to every heading id. */
  declare headingIdPrefix: string;
  /** Builds a heading slug from its plain text and AST node. */
  declare slugify:
    ((text: string, node: WarMarkdownEditorHeadingNode) => string) | undefined;
  declare linkTarget: string;
  /** The rel attribute of links; defaults to noopener noreferrer when linkTarget is set. */
  declare linkRel: string | undefined;
  declare previewPosition: 'start' | 'end';
  declare splitRatio: number | undefined;
  declare defaultSplitRatio: number;
  declare minPaneSize: number;
  declare resizable: boolean;
  declare syncScroll: boolean;
  declare syncScrollDirection:
    'both' | 'source-to-preview' | 'preview-to-source';
  declare syncScrollMode: 'block' | 'proportional';
  declare splitOrientation: WarMarkdownEditorSplitOrientation;
  declare narrowFallback: 'stack' | 'tabs';
  declare narrowBreakpoint: number;
  declare previewUpdate: WarMarkdownEditorPreviewUpdate;
  declare previewDebounceMs: number;
  declare incrementalPreview: boolean;
  declare virtualization: boolean;
  declare keyBindings: WarMarkdownEditorKeyBindings;
  declare shortcutsEnabled: boolean;
  declare platform: 'auto' | 'mac' | 'other';
  declare externalUpdatePolicy: 'preserve-caret' | 'replace';
  declare historyPolicy: 'record-external' | 'skip-external';
  declare initialViewState: WarMarkdownEditorViewState | undefined;
  declare scrollAnchorStrategy: 'top-block' | 'caret';
  declare previewClassName: string;
  declare showStatus: boolean;
  declare helpOpen: boolean;
  declare private layout: WarMarkdownEditorLayout;
  declare private staleState: boolean;
  declare private activeTab: 'source' | 'preview';

  readonly internals: ElementInternals | undefined;

  constructor() {
    super();
    this.value = undefined;
    this.defaultValue = '';
    this.mode = undefined;
    this.defaultMode = 'source';
    this.modes = warMarkdownEditorModes;
    this.modeLabels = {};
    this.showModeSwitcher = true;
    this.placeholder = '';
    this.placeholderInPreview = false;
    this.readOnly = false;
    this.disabled = false;
    this.name = '';
    this.required = false;
    this.label = '';
    this.lineWrapping = true;
    this.sourceHighlighting = false;
    this.tabSize = 2;
    this.insertSpaces = true;
    this.unsupportedSyntaxStrategy = 'raw-block';
    this.dialect = 'gfm';
    this.dialectOptions = undefined;
    this.extensions = undefined;
    this.htmlPolicy = 'escape';
    this.htmlAllowlist = undefined;
    this.sanitize = true;
    this.linkBase = '';
    this.linkTarget = '';
    this.sourcePositions = false;
    this.jumpToSource = false;
    this.headingIds = true;
    this.headingIdPrefix = '';
    this.slugify = undefined;
    this.linkRel = undefined;
    this.previewPosition = 'end';
    this.splitRatio = undefined;
    this.defaultSplitRatio = 0.5;
    this.minPaneSize = 120;
    this.resizable = true;
    this.syncScroll = true;
    this.syncScrollDirection = 'both';
    this.syncScrollMode = 'block';
    this.splitOrientation = 'auto';
    this.narrowFallback = 'stack';
    this.narrowBreakpoint = 560;
    this.previewUpdate = 'immediate';
    this.previewDebounceMs = 150;
    this.incrementalPreview = true;
    this.virtualization = false;
    this.keyBindings = {};
    this.shortcutsEnabled = true;
    this.platform = 'auto';
    this.externalUpdatePolicy = 'preserve-caret';
    this.historyPolicy = 'record-external';
    this.initialViewState = undefined;
    this.scrollAnchorStrategy = 'top-block';
    this.previewClassName = '';
    this.showStatus = false;
    this.helpOpen = false;
    this.layout = 'side';
    this.staleState = false;
    this.activeTab = 'source';
    this.internals =
      typeof this.attachInternals === 'function'
        ? this.attachInternals()
        : undefined;
  }

  // ---------------------------------------------------------------- state

  /** The current markdown with line endings normalised to LF. */
  get text(): string {
    return mdNormalizeEol(
      this.value !== undefined
        ? String(this.value ?? '')
        : getMarkdownEditorInternals(this).internalText,
    );
  }

  get isControlled(): boolean {
    return this.value !== undefined;
  }

  /** The effective mode. */
  get currentMode(): WarMarkdownEditorMode {
    const wanted = this.mode ?? getMarkdownEditorInternals(this).modeInternal;
    const allowed = getAllowedModes(getMarkdownEditorHost(this));
    return allowed.includes(wanted) ? wanted : allowed[0]!;
  }

  get currentSplitRatio(): number {
    return mdClamp(
      this.splitRatio ?? getMarkdownEditorInternals(this).splitInternal,
      0.05,
      0.95,
    );
  }

  get currentLayout(): WarMarkdownEditorLayout {
    return this.layout;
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
    return internals.doc!;
  }

  /** The CommonMark spec version the core targets. */
  static readonly commonmarkVersion = '0.31.2';
  get commonmarkVersion(): string {
    return WarMarkdownEditor.commonmarkVersion;
  }

  /** The preset the dialect property resolves to; unknown names warn once and fall back to commonmark. */
  get presetName(): WarMarkdownEditorDialectPreset {
    const internals = getMarkdownEditorInternals(this);
    const name = mdPresetName(this.dialect);
    if (name) return name;
    if (internals.warnedPreset !== this.dialect) {
      internals.warnedPreset = this.dialect;
      console.warn(
        `[war-markdown-editor] Unknown dialect "${String(this.dialect)}"; falling back to "commonmark".`,
      );
    }
    return 'commonmark';
  }

  /** The named presets and the extensions each one enables. */
  static readonly dialectPresets: Readonly<
    Record<WarMarkdownEditorDialectPreset, readonly MdExtensionName[]>
  > = Object.freeze({
    commonmark: [],
    gfm: ['tables', 'taskLists', 'strikethrough', 'autolinks', 'footnotes'],
    extended: [
      'tables',
      'taskLists',
      'strikethrough',
      'autolinks',
      'footnotes',
      'definitionLists',
      'admonitions',
      'frontMatter',
      'abbreviations',
      'containers',
    ],
  });
  get dialectPresets(): typeof WarMarkdownEditor.dialectPresets {
    return WarMarkdownEditor.dialectPresets;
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
    return this.platform === 'mac'
      ? true
      : this.platform === 'other'
        ? false
        : isMac();
  }

  // ------------------------------------------------------------ lifecycle

  override connectedCallback(): void {
    const internals = getMarkdownEditorInternals(this);
    super.connectedCallback();
    if (!internals.initialised) {
      internals.internalText = mdNormalizeEol(this.defaultValue ?? '');
      internals.modeInternal = this.defaultMode ?? 'source';
      internals.splitInternal = this.defaultSplitRatio ?? 0.5;
      internals.initialised = true;
      internals.history.reset({
        text: this.text,
        start: 0,
        end: 0,
      });
      internals.lastText = this.text;
      const vs = this.initialViewState;
      if (vs) this.restoreViewState(vs);
    }
    this.addEventListener('focusin', internals.onFocusIn);
    this.addEventListener('focusout', internals.onFocusOut);
    if (typeof ResizeObserver !== 'undefined') {
      internals.observer = new ResizeObserver((entries) => {
        const w = entries[0]?.contentRect.width ?? 0;
        if (w !== internals.width) {
          internals.width = w;
          updateLayout(getMarkdownEditorHost(this));
        }
      });
      internals.observer!.observe(this);
    }
  }

  override disconnectedCallback(): void {
    const internals = getMarkdownEditorInternals(this);
    super.disconnectedCallback();
    this.removeEventListener('focusin', internals.onFocusIn);
    this.removeEventListener('focusout', internals.onFocusOut);
    internals.observer?.disconnect();
    clearTimeout(internals.previewTimer);
    clearTimeout(internals.parseTimer);
    internals.ready = false;
  }

  override willUpdate(changed: PropertyValues): void {
    return applyUpdateChanges(getMarkdownEditorHost(this), changed);
  }

  override firstUpdated(): void {
    getMarkdownEditorInternals(this).ready = true;
    updateLayout(getMarkdownEditorHost(this));
    updateForm(getMarkdownEditorHost(this));
    this.emit('ready', { mode: this.currentMode });
  }

  override updated(changed: PropertyValues): void {
    const internals = getMarkdownEditorInternals(this);
    syncSource(getMarkdownEditorHost(this));
    const mode = this.currentMode;
    renderRich(getMarkdownEditorHost(this), mode);
    renderPreview(getMarkdownEditorHost(this), changed);
    applyParseSchedule(getMarkdownEditorHost(this));
    if (internals.restore) {
      internals.restore = false;
      applyViewRestore(getMarkdownEditorHost(this));
    }
    if (
      changed.has('splitOrientation') ||
      changed.has('narrowFallback') ||
      changed.has('narrowBreakpoint') ||
      changed.has('mode')
    )
      updateLayout(getMarkdownEditorHost(this));
    updateForm(getMarkdownEditorHost(this));
    internals.replaying = false;
  }

  override render() {
    return renderTemplate(getMarkdownEditorHost(this));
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

  setMode(mode: WarMarkdownEditorMode): boolean {
    return applyModeRequest(getMarkdownEditorHost(this), mode, 'api');
  }

  getScrollState(): WarMarkdownEditorScrollState {
    return getScrollState(getMarkdownEditorHost(this));
  }

  setScrollState(state: { line: number; offset?: number }): void {
    return setScrollState(getMarkdownEditorHost(this), state);
  }

  /** Renders the preview now, whatever the update strategy. */
  refreshPreview(): WarMarkdownEditorPreviewStats | undefined {
    const host = this.previewElement;
    if (host) renderPreviewNow(getMarkdownEditorHost(this), host, 'refresh');
    return getMarkdownEditorInternals(this).stats;
  }

  /**
   * Flips the task checkbox on a 1-based source line by editing exactly one character.
   * Returns the new state, or undefined when the line holds no task item or the editor is read-only.
   */
  toggleTask(line: number): boolean | undefined {
    return toggleTask(getMarkdownEditorHost(this), line);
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

  /** The headings as a nested outline of { level, text, id, line, children }; line is 1-based. */
  getOutline(): WarMarkdownEditorOutlineEntry[] {
    return getOutline(getMarkdownEditorHost(this));
  }

  /** The abbreviations in effect: the configured globals merged with the document's own definitions. */
  getAbbreviations(): Record<string, string> {
    return Object.fromEntries(this.parsed.abbrs);
  }

  /**
   * Registers a renderer for `::: name` containers. It receives { name, args, children, node, position }
   * and returns trusted HTML, or undefined for the default markup. Returns a function that unregisters it.
   */
  registerContainer(name: string, renderer: MdContainerRenderer): () => void {
    return applyContainer(getMarkdownEditorHost(this), name, renderer);
  }

  /** Adds or replaces an admonition type: its default title label and icon key. */
  registerAdmonitionType(
    name: string,
    type: { label: string; icon?: string },
  ): void {
    return applyAdmonitionType(getMarkdownEditorHost(this), name, type);
  }

  /** The front matter at the start of the document: { format, raw, data, error }, or null. */
  getFrontMatter(): MdFrontMatter | null {
    return getFrontMatter(getMarkdownEditorHost(this));
  }

  /** The AST schema version; it changes only for breaking changes to the AST shape. */
  static readonly astSchemaVersion = mdAstSchemaVersion;
  get astSchemaVersion(): number {
    return mdAstSchemaVersion;
  }

  /** The parsed document as a plain-JSON, unist-like tree with line, column and offset positions. */
  getAst(): WarMarkdownEditorAstRoot {
    return mdToAst(this.parsed, this.text);
  }

  /** Walks an AST depth-first; the visitor may return 'skip' to skip a subtree or 'stop' to end. */
  walk(
    root: WarMarkdownEditorAstNode,
    visitor: WarMarkdownEditorAstVisitor,
  ): void {
    mdWalk(root, visitor);
  }

  /**
   * The rendered block element nearest to a source offset: the innermost block containing it,
   * or the closest block before it. Returns null when nothing is rendered.
   */
  sourceToPreview(offset: number): HTMLElement | null {
    return resolveSourceToPreview(getMarkdownEditorHost(this), offset);
  }

  /** The source range of the innermost mapped block that contains an element of the preview. */
  previewToSource(
    element: Element | null,
  ): WarMarkdownEditorSourceRange | null {
    return resolvePreviewToSource(getMarkdownEditorHost(this), element);
  }

  /** Alias of getHTML(). */
  getHtml(): string {
    return getHTML(getMarkdownEditorHost(this));
  }

  override focus(options?: FocusOptions): void {
    return focusMarkdownEditor(getMarkdownEditorHost(this), options);
  }

  override blur(): void {
    const active = (this.renderRoot as ShadowRoot)
      .activeElement as HTMLElement | null;
    active?.blur();
  }

  getValue(): string {
    return this.text;
  }

  /** Sets the markdown. A controlled editor emits war-change and waits for the host to update value. */
  setValue(value: string, origin: WarMarkdownEditorChangeOrigin = 'api'): void {
    return setValue(getMarkdownEditorHost(this), value, origin);
  }

  getSelection(): WarMarkdownEditorSelection {
    return getSelection(getMarkdownEditorHost(this));
  }

  setSelection(
    start: number,
    end: number = start,
    direction: WarMarkdownEditorSelection['direction'] = 'forward',
  ): void {
    return setSelection(getMarkdownEditorHost(this), start, end, direction);
  }

  replaceSelection(insert: string, select: 'end' | 'inserted' = 'end'): void {
    return applySelection(getMarkdownEditorHost(this), insert, select);
  }

  undo(): boolean {
    return applyUndo(getMarkdownEditorHost(this));
  }

  redo(): boolean {
    return applyRedo(getMarkdownEditorHost(this));
  }

  canUndo(): boolean {
    return canUndo(getMarkdownEditorHost(this));
  }

  canRedo(): boolean {
    return canRedo(getMarkdownEditorHost(this));
  }

  get historyDepth(): number {
    return getMarkdownEditorInternals(this).history.depth;
  }

  getViewState(): WarMarkdownEditorViewState {
    return getViewState(getMarkdownEditorHost(this));
  }

  /** Restores a saved view. Invalid input is ignored; positions are clamped to the current document. */
  restoreViewState(state: unknown): boolean {
    return applyViewState(getMarkdownEditorHost(this), state);
  }

  /** The value this control submits with its form. */
  getFormValue(): string | null {
    return this.name ? this.text : null;
  }

  get validity(): { valid: boolean; valueMissing: boolean } {
    const valueMissing = this.required && this.text.trim() === '';
    return { valid: !valueMissing, valueMissing };
  }

  get validationMessage(): string {
    return this.validity.valueMissing ? 'Please fill out this field.' : '';
  }

  checkValidity(): boolean {
    return getValidityState(getMarkdownEditorHost(this));
  }

  reportValidity(): boolean {
    const ok = getValidityState(getMarkdownEditorHost(this));
    if (!ok) this.sourceElement?.focus();
    return ok;
  }

  /** Restores the default value (uncontrolled editors only). */
  reset(): void {
    return applyReset(getMarkdownEditorHost(this));
  }

  formResetCallback(): void {
    applyReset(getMarkdownEditorHost(this));
  }

  formDisabledCallback(disabled: boolean): void {
    if (disabled) this.setAttribute('data-form-disabled', '');
    else this.removeAttribute('data-form-disabled');
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string' && !this.isControlled)
      applyCommit(getMarkdownEditorHost(this), state, 'external', '');
  }
}

defineWarElement('markdown-editor', WarMarkdownEditor);

declare global {
  interface HTMLElementTagNameMap {
    'war-markdown-editor': WarMarkdownEditor;
  }
}
