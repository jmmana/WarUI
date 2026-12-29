import { featureModule } from '../../base/features.js';
import type * as ViewsFeature from './features/views.js';
import type { PropertyDeclarations } from 'lit';
import {
  getOutline,
  applyContainer,
  applyAdmonitionType,
  getFrontMatter,
  getHTML,
} from './markdown-editor-content.js';
import { getMarkdownEditorHost } from './markdown-editor-host.js';
import type {
  WarMarkdownEditorHeadingNode,
  WarMarkdownEditorSplitOrientation,
  WarMarkdownEditorPreviewUpdate,
  WarMarkdownEditorKeyBindings,
  WarMarkdownEditorViewState,
  WarMarkdownEditorLayout,
  WarMarkdownEditorOutlineEntry,
  WarMarkdownEditorAstRoot,
  WarMarkdownEditorAstNode,
  WarMarkdownEditorAstVisitor,
  WarMarkdownEditorSourceRange,
} from './markdown-editor-types.js';
import { focusMarkdownEditor } from './markdown-editor-value.js';
import { mdToAst, mdWalk } from './md-ast.js';
import type { MdFrontMatter } from './md-frontmatter.js';
import type { MdContainerRenderer } from './md-render.js';
import { MarkdownEditorStateBase } from './markdown-editor-base-state.js';

/** Declares the preview, split, scroll, keyboard and internal state properties of the markdown editor. */
export class MarkdownEditorLayoutPropertiesBase extends MarkdownEditorStateBase {
  static override properties: PropertyDeclarations = {
    sourcePositions: { type: Boolean, attribute: 'source-positions' },
    jumpToSource: { type: Boolean, attribute: 'jump-to-source' },
    jumpTrigger: { attribute: 'jump-trigger' },
    headingIds: { type: Boolean, attribute: 'heading-ids' },
    headingIdPrefix: { attribute: 'heading-id-prefix' },
    slugify: { attribute: false },
    linkTarget: { attribute: 'link-target' },
    linkRel: { attribute: 'link-rel' },
    previewPosition: { attribute: 'preview-position' },
    splitRatio: { type: Number, attribute: 'split-ratio' },
    defaultSplitRatio: { type: Number, attribute: 'default-split-ratio' },
    minPaneSize: { type: Number, attribute: 'min-pane-size' },
    resizable: { type: Boolean },
    stickyTableFirstColumn: {
      type: Boolean,
      attribute: 'sticky-table-first-column',
      reflect: true,
    },
    syncScroll: { type: Boolean, attribute: 'sync-scroll' },
    syncScrollDirection: { attribute: 'sync-scroll-direction' },
    syncScrollMode: { attribute: 'sync-scroll-mode' },
    syncScrollLocked: { type: Boolean, attribute: 'sync-scroll-locked' },
    splitOrientation: { attribute: 'split-orientation' },
    narrowFallback: { attribute: 'narrow-fallback' },
    narrowBreakpoint: { type: Number, attribute: 'narrow-breakpoint' },
    previewUpdate: { attribute: 'preview-update' },
    previewDebounceMs: { type: Number, attribute: 'preview-debounce-ms' },
    previewMaxWaitMs: { type: Number, attribute: 'preview-max-wait-ms' },
    incrementalPreview: { type: Boolean, attribute: 'incremental-preview' },
    virtualization: { type: Boolean },
    keyBindings: { attribute: false },
    shortcutsEnabled: { type: Boolean, attribute: 'shortcuts-enabled' },
    platform: {},
    externalUpdatePolicy: { attribute: 'external-update-policy' },
    historyPolicy: { attribute: 'history-policy' },
    initialViewState: { attribute: false },
    scrollAnchorStrategy: { attribute: 'scroll-anchor-strategy' },
    previewClassName: { attribute: 'preview-class-name' },
    showStatus: { type: Boolean, attribute: 'show-status' },
    helpOpen: { type: Boolean, attribute: 'help-open', reflect: true },
    layout: { state: true },
    isStale: { state: true },
    activeTab: { state: true },
  };

  /** The target attribute of external links, for example _blank. */
  /** Adds data-sourcepos="line:col-line:col" to rendered blocks. */
  declare sourcePositions: boolean;

  /** A double click in the preview moves the source caret to the start of that block. */
  declare jumpToSource: boolean;
  /** Which click on the preview moves the caret; modifier means Ctrl or Command. */
  declare jumpTrigger: 'click' | 'dblclick' | 'modifier-click';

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

  /** Keeps the first column of a wide table in view while it scrolls sideways. */
  declare stickyTableFirstColumn: boolean;
  declare syncScroll: boolean;

  declare syncScrollDirection:
    'both' | 'source-to-preview' | 'preview-to-source' | 'none';

  declare syncScrollMode: 'block' | 'proportional';
  /** While true the panes scroll on their own. */
  declare syncScrollLocked: boolean;

  declare splitOrientation: WarMarkdownEditorSplitOrientation;

  declare narrowFallback: 'stack' | 'tabs';

  declare narrowBreakpoint: number;

  declare previewUpdate: WarMarkdownEditorPreviewUpdate;

  declare previewDebounceMs: number;
  /** With a debounced preview, the longest an edit waits to be shown; 0 means no limit. */
  declare previewMaxWaitMs: number;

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

  declare private isStale: boolean;

  declare private activeTab: 'source' | 'preview';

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
    const views = featureModule<typeof ViewsFeature>(this, 'views');
    return (
      views?.resolveSourceToPreview(getMarkdownEditorHost(this), offset) ?? null
    );
  }

  /** Moves the caret to the source of an element of the preview; false when it has none or a listener cancels. */
  locateElement(element: Element): boolean {
    const host = getMarkdownEditorHost(this);
    const views = featureModule<typeof ViewsFeature>(this, 'views');
    return !!views?.applyLocate(host, element);
  }

  /** The source range of the innermost mapped block that contains an element of the preview. */
  previewToSource(
    element: Element | null,
  ): WarMarkdownEditorSourceRange | null {
    const views = featureModule<typeof ViewsFeature>(this, 'views');
    return (
      views?.resolvePreviewToSource(getMarkdownEditorHost(this), element) ??
      null
    );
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

  constructor() {
    super();
    this.sourcePositions = false;
    this.jumpToSource = false;
    this.jumpTrigger = 'dblclick';
    this.headingIds = true;
    this.headingIdPrefix = '';
    this.slugify = undefined;
    this.linkTarget = '';
    this.linkRel = undefined;
    this.previewPosition = 'end';
    this.splitRatio = undefined;
    this.defaultSplitRatio = 0.5;
    this.minPaneSize = 120;
    this.resizable = true;
    this.stickyTableFirstColumn = false;
    this.syncScroll = true;
    this.syncScrollDirection = 'both';
    this.syncScrollMode = 'block';
    this.syncScrollLocked = false;
    this.splitOrientation = 'auto';
    this.narrowFallback = 'stack';
    this.narrowBreakpoint = 560;
    this.previewUpdate = 'immediate';
    this.previewDebounceMs = 150;
    this.previewMaxWaitMs = 0;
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
    this.isStale = false;
    this.activeTab = 'source';
  }
}
