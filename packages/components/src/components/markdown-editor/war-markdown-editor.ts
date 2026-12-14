import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
} from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  mdAstSchemaVersion,
  mdToAst,
  mdWalk,
  type MdAstNode,
  type MdAstRoot,
  type MdPoint,
  type MdPosition,
} from './md-ast.js';
import { type MdFrontMatter } from './md-frontmatter.js';
import { htmlToMarkdown } from './md-html.js';
import { mdHighlight } from './md-highlight.js';
import { MdHistory, type MdSnapshot } from './md-history.js';
import { mdClamp, mdIndent, mdReplace, type MdState } from './md-commands.js';
import {
  mdNormalizeEol,
  mdParse,
  mdResolveDialect,
  type MdBlock,
  type MdDialect,
  type MdDocument,
  type MdExtensionConfig,
  type MdExtensionName,
  type MdExtOptionMap,
  type MdPreset,
  mdExtensionNames,
  mdExtensionRequires,
  mdPresetName,
} from './md-parse.js';
import {
  mdDefaultProtocols,
  mdEscape,
  type MdRemoval,
  type MdSanitizeReport,
} from './md-sanitize.js';
import {
  mdOutline,
  mdRenderDoc,
  type MdContainerRenderer,
  type MdHeading,
  type MdOutlineEntry,
  type MdRendered,
  type MdHtmlPolicy,
  type MdRenderOptions,
} from './md-render.js';
import { mdStyles } from './md-styles.js';

export type WarMarkdownEditorMode = 'source' | 'wysiwyg' | 'split' | 'preview';
export type WarMarkdownEditorChangeOrigin =
  | 'user'
  | 'api'
  | 'paste'
  | 'drop'
  | 'undo'
  | 'redo'
  | 'external'
  | 'rich'
  | 'reset';
export type WarMarkdownEditorPreviewUpdate =
  'immediate' | 'debounce' | 'idle' | 'manual';
export type WarMarkdownEditorSplitOrientation =
  'horizontal' | 'vertical' | 'auto';
export type WarMarkdownEditorLayout = 'side' | 'stacked' | 'tabs';
export type WarMarkdownEditorHtmlPolicy = MdHtmlPolicy;
export type WarMarkdownEditorHtmlAllowlist = NonNullable<
  MdRenderOptions['allowlist']
>;
export type WarMarkdownEditorHtmlRemoval = MdRemoval;
export type WarMarkdownEditorDialectPreset = MdPreset;
export type WarMarkdownEditorDialect = MdDialect;
export type WarMarkdownEditorExtensionName = MdExtensionName;
export interface WarMarkdownEditorResolvedDialect {
  preset: WarMarkdownEditorDialectPreset;
  extensions: Record<WarMarkdownEditorExtensionName, boolean>;
  enabled: WarMarkdownEditorExtensionName[];
  /** Extensions that are off but needed by an enabled one. */
  implied: WarMarkdownEditorExtensionName[];
  options: MdExtOptionMap;
}
export type WarMarkdownEditorExtensions = MdExtensionConfig;
export type WarMarkdownEditorContainerRenderer = MdContainerRenderer;
export type WarMarkdownEditorHeadingNode = MdHeading;
export type WarMarkdownEditorOutlineEntry = MdOutlineEntry;
export interface WarMarkdownEditorSourceRange {
  start: MdPoint;
  end: MdPoint;
}
export type WarMarkdownEditorAstRoot = MdAstRoot;
export type WarMarkdownEditorAstNode = MdAstNode;
export type WarMarkdownEditorAstVisitor = (
  node: MdAstNode,
  parent: MdAstNode | null,
  index: number,
) => void | 'skip' | 'stop';
export type WarMarkdownEditorFrontMatter = MdFrontMatter;
export type WarMarkdownEditorFootnote = MdRendered['footnotes'][number];
export type WarMarkdownEditorExtensionOptions = MdExtOptionMap;

export interface WarMarkdownEditorChangeDetail {
  value: string;
  previousValue: string;
  origin: WarMarkdownEditorChangeOrigin;
}

export interface WarMarkdownEditorSelection {
  start: number;
  end: number;
  direction: 'forward' | 'backward' | 'none';
}

export interface WarMarkdownEditorScrollState {
  mode: WarMarkdownEditorMode;
  /** Source line of the block at the top of the viewport. */
  line: number;
  /** Fraction (0 to 1) of that block already scrolled past. */
  offset: number;
  top: number;
}

export interface WarMarkdownEditorViewState {
  version: 1;
  mode: WarMarkdownEditorMode;
  selection: WarMarkdownEditorSelection;
  scroll: { line: number; offset: number };
  splitRatio: number;
  length: number;
}

export interface WarMarkdownEditorPreviewStats {
  durationMs: number;
  blocks: number;
  reused: number;
  rendered: number;
  length: number;
}

export type WarMarkdownEditorKeyBindings = Record<string, string>;

export interface WarMarkdownEditorShortcutDetail {
  action: string;
  binding: string;
  event: KeyboardEvent;
}

export const warMarkdownEditorModes: readonly WarMarkdownEditorMode[] = [
  'source',
  'wysiwyg',
  'split',
  'preview',
];

export const warMarkdownEditorDefaultBindings: WarMarkdownEditorKeyBindings = {
  modeSource: 'Mod+Alt+1',
  modeWysiwyg: 'Mod+Alt+2',
  modeSplit: 'Mod+Alt+3',
  modePreview: 'Mod+Alt+4',
  focusSource: 'Mod+Alt+S',
  focusPreview: 'Mod+Alt+P',
  undo: 'Mod+Z',
  redo: 'Mod+Shift+Z',
  help: 'Mod+Alt+H',
};

const ACTION_MODE: Record<string, WarMarkdownEditorMode> = {
  modeSource: 'source',
  modeWysiwyg: 'wysiwyg',
  modeSplit: 'split',
  modePreview: 'preview',
};

const DEFAULT_LABELS: Record<WarMarkdownEditorMode, string> = {
  source: 'Source',
  wysiwyg: 'Rich',
  split: 'Split',
  preview: 'Preview',
};

const isMac = (): boolean =>
  typeof navigator !== 'undefined' &&
  /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent || '');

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
  static override properties: PropertyDeclarations = {
    value: { attribute: false },
    defaultValue: { attribute: 'default-value' },
    mode: { attribute: 'mode', reflect: true },
    defaultMode: { attribute: 'default-mode' },
    modes: { attribute: false },
    modeLabels: { attribute: false },
    showModeSwitcher: { type: Boolean, attribute: 'show-mode-switcher' },
    placeholder: {},
    placeholderInPreview: {
      type: Boolean,
      attribute: 'placeholder-in-preview',
    },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    disabled: { type: Boolean, reflect: true },
    name: { reflect: true },
    required: { type: Boolean, reflect: true },
    label: {},
    lineWrapping: { type: Boolean, attribute: 'line-wrapping' },
    sourceHighlighting: { type: Boolean, attribute: 'source-highlighting' },
    tabSize: { type: Number, attribute: 'tab-size' },
    insertSpaces: { type: Boolean, attribute: 'insert-spaces' },
    unsupportedSyntaxStrategy: { attribute: 'unsupported-syntax-strategy' },
    dialect: { attribute: 'dialect' },
    dialectOptions: { attribute: false },
    extensions: { attribute: false },
    htmlPolicy: { attribute: 'html-policy' },
    htmlAllowlist: { attribute: false },
    sanitize: { type: Boolean },
    linkBase: { attribute: 'link-base' },
    sourcePositions: { type: Boolean, attribute: 'source-positions' },
    jumpToSource: { type: Boolean, attribute: 'jump-to-source' },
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
    syncScroll: { type: Boolean, attribute: 'sync-scroll' },
    syncScrollDirection: { attribute: 'sync-scroll-direction' },
    syncScrollMode: { attribute: 'sync-scroll-mode' },
    splitOrientation: { attribute: 'split-orientation' },
    narrowFallback: { attribute: 'narrow-fallback' },
    narrowBreakpoint: { type: Number, attribute: 'narrow-breakpoint' },
    previewUpdate: { attribute: 'preview-update' },
    previewDebounceMs: { type: Number, attribute: 'preview-debounce-ms' },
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
    staleState: { state: true },
    activeTab: { state: true },
  };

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

  #internalText = '';
  #modeInternal: WarMarkdownEditorMode = 'source';
  #splitInternal = 0.5;
  #sel: WarMarkdownEditorSelection = { start: 0, end: 0, direction: 'none' };
  #scroll: { line: number; offset: number } | undefined;
  #restore = false;
  #history = new MdHistory();
  #lastText = '';
  #replaying = false;
  #meta: { origin: WarMarkdownEditorChangeOrigin; group: string } | undefined;
  #composing = false;
  #compositionValue: string | undefined;
  #escapeArmed = false;
  #doc: MdDocument | undefined;
  #docText = '';
  #previewTimer: ReturnType<typeof setTimeout> | undefined;
  #previewTextRendered: string | undefined;
  #previewKey = '';
  #richText: string | undefined;
  #richSnapshots = new WeakMap<Element, string>();
  #syncing = false;
  #observer: ResizeObserver | undefined;
  #width = 0;
  #focused = false;
  #ready = false;
  #initialised = false;
  #lastSelectionKey = '';
  #dragging = false;
  #stats: WarMarkdownEditorPreviewStats | undefined;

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
      this.value !== undefined ? String(this.value ?? '') : this.#internalText,
    );
  }

  get isControlled(): boolean {
    return this.value !== undefined;
  }

  /** The effective mode. */
  get currentMode(): WarMarkdownEditorMode {
    const wanted = this.mode ?? this.#modeInternal;
    return this.#allowed().includes(wanted) ? wanted : this.#allowed()[0]!;
  }

  get currentSplitRatio(): number {
    return mdClamp(this.splitRatio ?? this.#splitInternal, 0.05, 0.95);
  }

  get currentLayout(): WarMarkdownEditorLayout {
    return this.layout;
  }

  get composing(): boolean {
    return this.#composing;
  }

  get previewStats(): WarMarkdownEditorPreviewStats | undefined {
    return this.#stats;
  }

  get parsed(): MdDocument {
    if (
      !this.#doc ||
      this.#docText !== this.text ||
      this.#docDialectKey !== this.#dialectKey()
    ) {
      const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
      this.#doc = mdParse(this.text, this.#dialect());
      this.#parseCount++;
      this.#parseMs =
        typeof performance !== 'undefined' ? performance.now() - t0 : 0;
      this.#docText = this.text;
      this.#docDialectKey = this.#dialectKey();
    }
    return this.#doc;
  }
  #docDialectKey = '';
  #parseMs = 0;

  /** The CommonMark spec version the core targets. */
  static readonly commonmarkVersion = '0.31.2';
  get commonmarkVersion(): string {
    return WarMarkdownEditor.commonmarkVersion;
  }

  #parseKey: string | undefined;
  #parseTimer: ReturnType<typeof setTimeout> | undefined;

  /** Fires war-parse once per settled content or dialect change, debounced like the preview. */
  #scheduleParse(): void {
    const key = `${this.#dialectKey()}\u0000${this.text}`;
    if (key === this.#parseKey) return;
    this.#parseKey = key;
    clearTimeout(this.#parseTimer);
    const run = (): void => {
      const doc = this.parsed;
      this.emit('parse', {
        durationMs: this.#parseMs,
        blocks: doc.blocks.length,
        length: this.text.length,
        dialect: this.dialect,
        astSchemaVersion: mdAstSchemaVersion,
      });
      for (const link of doc.autolinks) this.emit('linkcreate', { ...link });
      const front = this.getFrontMatter();
      const frontKey = JSON.stringify(front);
      if (this.#frontKey !== undefined && frontKey !== this.#frontKey)
        this.emit('frontmatterchange', { frontMatter: front });
      this.#frontKey = frontKey;
      const outline = this.getOutline();
      const outlineKey = JSON.stringify(outline);
      if (this.#outlineKey !== undefined && outlineKey !== this.#outlineKey)
        this.emit('outlinechange', { outline });
      this.#outlineKey = outlineKey;
    };
    const wait =
      this.previewUpdate === 'debounce' || this.previewUpdate === 'idle'
        ? Math.max(0, this.previewDebounceMs)
        : 0;
    if (wait === 0 && !this.#ready) {
      this.#outlineKey = JSON.stringify(this.getOutline());
      this.#frontKey = JSON.stringify(this.getFrontMatter());
      return;
    }
    if (wait === 0) run();
    else this.#parseTimer = setTimeout(run, wait);
  }

  #dialect(): MdDialect {
    const d = mdResolveDialect(
      this.presetName,
      this.dialectOptions,
      this.extensions,
    );
    if (Object.keys(this.#adTypes).length)
      d.options = {
        ...d.options,
        admonitions: {
          ...d.options.admonitions,
          types: { ...d.options.admonitions.types, ...this.#adTypes },
        },
      };
    return d;
  }

  #warnedPreset: unknown;
  /** The preset the dialect property resolves to; unknown names warn once and fall back to commonmark. */
  get presetName(): WarMarkdownEditorDialectPreset {
    const name = mdPresetName(this.dialect);
    if (name) return name;
    if (this.#warnedPreset !== this.dialect) {
      this.#warnedPreset = this.dialect;
      console.warn(
        `[war-markdown-editor] Unknown dialect "${String(this.dialect)}"; falling back to "commonmark".`,
      );
    }
    return 'commonmark';
  }

  #dialectKey(): string {
    return `${this.presetName}|${JSON.stringify(this.dialectOptions ?? {})}|${JSON.stringify(this.extensions ?? {})}|${this.#adVersion}`;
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
    if (!(mdExtensionNames as readonly string[]).includes(name)) {
      console.warn(
        `[war-markdown-editor] Unknown extension "${String(name)}"; ignoring setExtension().`,
      );
      return false;
    }
    this.extensions = { ...this.extensions, [name]: value };
    return true;
  }

  /** How many times the document was parsed. */
  get parseCount(): number {
    return this.#parseCount;
  }
  #parseCount = 0;

  /** The active preset and the resolved extension map. */
  getDialect(): WarMarkdownEditorResolvedDialect {
    const resolved = this.#dialect();
    const extensions = Object.fromEntries(
      mdExtensionNames.map((n) => [n, resolved[n]]),
    ) as Record<MdExtensionName, boolean>;
    return {
      preset: this.presetName,
      extensions,
      enabled: mdExtensionNames.filter((n) => extensions[n]),
      implied: mdExtensionNames.filter(
        (n) =>
          !extensions[n] &&
          mdExtensionNames.some(
            (m) => extensions[m] && mdExtensionRequires[m]?.includes(n),
          ),
      ),
      options: resolved.options,
    };
  }

  #announcedDialect: string | undefined;
  #dialectAnnouncement = '';

  #syncDialect(): void {
    const key = this.#dialectKey();
    if (this.#announcedDialect === undefined) {
      this.#announcedDialect = key;
      return;
    }
    if (key === this.#announcedDialect) return;
    const previous = this.#announcedDialect.split('|')[0]!;
    this.#announcedDialect = key;
    const detail = this.getDialect();
    this.#dialectAnnouncement = `Dialect changed to ${detail.preset === 'gfm' ? 'GFM' : detail.preset}`;
    this.emit('dialectchange', { ...detail, previous });
  }

  #allowed(): readonly WarMarkdownEditorMode[] {
    const list = (this.modes ?? []).filter((m) =>
      warMarkdownEditorModes.includes(m),
    );
    if (!list.length) {
      if (this.modes && !this.#warnedModes) {
        this.#warnedModes = true;
        console.error(
          '[war-markdown-editor] modes is empty; falling back to source.',
        );
      }
      return ['source'];
    }
    return list;
  }
  #warnedModes = false;

  get #isMac(): boolean {
    return this.platform === 'mac'
      ? true
      : this.platform === 'other'
        ? false
        : isMac();
  }

  // ------------------------------------------------------------ lifecycle

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.#initialised) {
      this.#internalText = mdNormalizeEol(this.defaultValue ?? '');
      this.#modeInternal = this.defaultMode ?? 'source';
      this.#splitInternal = this.defaultSplitRatio ?? 0.5;
      this.#initialised = true;
      this.#history.reset({ text: this.text, start: 0, end: 0 });
      this.#lastText = this.text;
      const vs = this.initialViewState;
      if (vs) this.restoreViewState(vs);
    }
    this.addEventListener('focusin', this.#onFocusIn);
    this.addEventListener('focusout', this.#onFocusOut);
    if (typeof ResizeObserver !== 'undefined') {
      this.#observer = new ResizeObserver((entries) => {
        const w = entries[0]?.contentRect.width ?? 0;
        if (w !== this.#width) {
          this.#width = w;
          this.#updateLayout();
        }
      });
      this.#observer.observe(this);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('focusin', this.#onFocusIn);
    this.removeEventListener('focusout', this.#onFocusOut);
    this.#observer?.disconnect();
    clearTimeout(this.#previewTimer);
    clearTimeout(this.#parseTimer);
    this.#ready = false;
  }

  override willUpdate(changed: PropertyValues): void {
    this.#syncDialect();
    if (
      changed.has('defaultValue') &&
      !this.#ready &&
      this.value === undefined
    ) {
      this.#internalText = mdNormalizeEol(this.defaultValue ?? '');
      this.#lastText = this.text;
      this.#history.reset({ text: this.text, start: 0, end: 0 });
    }
    if (
      changed.has('value') &&
      changed.get('value') === undefined &&
      this.value !== undefined &&
      this.#ready
    ) {
      devWarn(
        'war-markdown-editor',
        'value switched from uncontrolled to controlled.',
      );
    }
    if (
      changed.has('value') &&
      this.value === undefined &&
      changed.get('value') !== undefined &&
      this.#ready
    ) {
      devWarn(
        'war-markdown-editor',
        'value switched from controlled to uncontrolled.',
      );
      this.#internalText = mdNormalizeEol(String(changed.get('value') ?? ''));
    }
    const now = this.text;
    if (now !== this.#lastText) {
      const before = this.#lastText;
      this.#lastText = now;
      if (!this.#replaying) {
        const meta = this.#meta;
        this.#meta = undefined;
        if (meta) {
          this.#history.record(
            { text: now, ...this.#selectionAfter(now) },
            meta.group,
          );
          this.#emitHistory();
        } else if (this.historyPolicy === 'record-external') {
          this.#history.record({
            text: now,
            start: mdClamp(this.#sel.start, 0, now.length),
            end: mdClamp(this.#sel.end, 0, now.length),
          });
          this.#emitHistory();
        } else this.#history.reset({ text: now, start: 0, end: 0 });
      }
      void before;
    }
    if (changed.has('mode') && this.mode !== undefined && this.#ready) {
      const previous =
        (changed.get('mode') as WarMarkdownEditorMode | undefined) ??
        this.#modeInternal;
      if (previous !== this.mode) {
        this.#commitComposition();
        this.#capture(previous);
        this.#restore = true;
      }
    }
    if (changed.has('modes') && this.#ready) {
      const allowed = this.#allowed();
      if (this.mode === undefined && !allowed.includes(this.#modeInternal)) {
        const previous = this.#modeInternal;
        this.#capture();
        this.#modeInternal = allowed[0]!;
        this.#restore = true;
        this.emit('modechange', {
          mode: this.#modeInternal,
          previous,
          source: 'config',
        });
      }
    }
  }

  #selectionAfter(text: string): { start: number; end: number } {
    return {
      start: mdClamp(this.#sel.start, 0, text.length),
      end: mdClamp(this.#sel.end, 0, text.length),
    };
  }

  override firstUpdated(): void {
    this.#ready = true;
    this.#updateLayout();
    this.#updateForm();
    this.emit('ready', { mode: this.currentMode });
  }

  override updated(changed: PropertyValues): void {
    this.#syncSource();
    const mode = this.currentMode;
    this.#renderRich(mode);
    this.#renderPreview(changed);
    this.#scheduleParse();
    if (this.#restore) {
      this.#restore = false;
      this.#restoreView();
    }
    if (
      changed.has('splitOrientation') ||
      changed.has('narrowFallback') ||
      changed.has('narrowBreakpoint') ||
      changed.has('mode')
    )
      this.#updateLayout();
    this.#updateForm();
    this.#replaying = false;
  }

  // ----------------------------------------------------------- rendering

  override render() {
    const mode = this.currentMode;
    const labels = this.#labels();
    const showSource =
      mode === 'source' ||
      (mode === 'split' &&
        (this.layout !== 'tabs' || this.activeTab === 'source'));
    const showRich = mode === 'wysiwyg';
    const showPreview =
      mode === 'preview' ||
      (mode === 'split' &&
        (this.layout !== 'tabs' || this.activeTab === 'preview'));
    const empty = this.text === '';
    const ratio = this.currentSplitRatio;
    const split = mode === 'split' && this.layout !== 'tabs';
    const modes = this.#allowed();
    return html`<div
      part="base"
      class="base"
      data-mode=${mode}
      ?data-wrap=${this.lineWrapping}
      ?data-highlight=${this.sourceHighlighting && showSource}
      ?data-virtualized=${this.virtualization}
      aria-disabled=${this.disabled ? 'true' : nothing}
    >
      ${
        this.showModeSwitcher
          ? html`<div
              part="modes"
              class="modes"
              role="tablist"
              aria-label=${this.#msg('modeSwitcher')}
            >
              ${modes.map(
                (m) =>
                  html`<button
                    part="mode"
                    class="mode"
                    type="button"
                    role="tab"
                    data-mode=${m}
                    aria-selected=${m === mode ? 'true' : 'false'}
                    tabindex=${m === mode ? '0' : '-1'}
                    aria-label=${labels[m]}
                    ?disabled=${this.disabled}
                    @click=${() => this.#requestMode(m, 'user')}
                    @keydown=${(e: KeyboardEvent) => this.#onTabKey(e, modes, m)}
                  >
                    ${labels[m]}
                  </button>`,
              )}
            </div>`
          : nothing
      }
      ${
        mode === 'split' && this.layout === 'tabs'
          ? html`<div
              class="modes"
              role="tablist"
              aria-label=${this.#msg('panes')}
              data-role="pane-tabs"
            >
              ${(['source', 'preview'] as const).map(
                (t) =>
                  html`<button
                    class="mode"
                    type="button"
                    role="tab"
                    data-tab=${t}
                    aria-selected=${this.activeTab === t ? 'true' : 'false'}
                    @click=${() => {
                      this.activeTab = t;
                    }}
                  >
                    ${t === 'source' ? labels.source : labels.preview}
                  </button>`,
              )}
            </div>`
          : nothing
      }
      <div
        class="panes"
        data-layout=${this.layout}
        data-preview-position=${this.previewPosition}
        @keydown=${this.#onKeyDown}
      >
        ${
          showSource
            ? html`<div class="pane" data-pane="source">
                <div class="stack">
                  ${
                    this.sourceHighlighting
                      ? html`<pre
                          class="hl"
                          aria-hidden="true"
                          part="highlight"
                          dir=${this.dir || nothing}
                          .innerHTML=${mdHighlight(this.text) + '\n'}
                        ></pre>`
                      : nothing
                  }
                  <textarea
                    part="source"
                    class="source"
                    spellcheck="false"
                    wrap=${this.lineWrapping ? 'soft' : 'off'}
                    placeholder=${this.placeholder}
                    aria-label=${this.label || this.#msg('source')}
                    aria-multiline="true"
                    aria-placeholder=${this.placeholder || nothing}
                    aria-readonly=${this.readOnly ? 'true' : nothing}
                    aria-disabled=${this.disabled ? 'true' : nothing}
                    aria-describedby="hint"
                    aria-required=${this.required ? 'true' : nothing}
                    dir=${this.dir || nothing}
                    lang=${this.lang || nothing}
                    ?readonly=${this.readOnly}
                    ?disabled=${this.disabled}
                    @input=${this.#onInput}
                    @beforeinput=${this.#onBeforeInput}
                    @keydown=${this.#onSourceKey}
                    @keyup=${this.#syncSelection}
                    @select=${this.#syncSelection}
                    @pointerup=${this.#syncSelection}
                    @focus=${this.#syncSelection}
                    @scroll=${this.#onSourceScroll}
                    @paste=${(e: ClipboardEvent) => this.#guardEdit(e, 'paste')}
                    @cut=${(e: ClipboardEvent) => this.#guardEdit(e, 'cut')}
                    @drop=${(e: DragEvent) => this.#guardEdit(e, 'drop')}
                    @compositionstart=${this.#onCompositionStart}
                    @compositionend=${this.#onCompositionEnd}
                  ></textarea>
                </div>
                <span id="hint" class="sr-only">${this.#msg('tabHint')}</span>
              </div>`
            : nothing
        }
        ${
          showRich
            ? html`<div class="pane" data-pane="rich">
                <div
                  part="rich"
                  class="rich"
                  role="textbox"
                  aria-multiline="true"
                  aria-label=${this.label || this.#msg('rich')}
                  aria-placeholder=${this.placeholder || nothing}
                  aria-readonly=${this.readOnly ? 'true' : nothing}
                  aria-disabled=${this.disabled ? 'true' : nothing}
                  aria-describedby="rich-live"
                  tabindex=${this.disabled ? '-1' : '0'}
                  contenteditable=${this.readOnly || this.disabled ? 'false' : 'true'}
                  dir=${this.dir || nothing}
                  @input=${this.#onRichInput}
                  @keydown=${this.#onRichKey}
                  @beforeinput=${this.#onBeforeInput}
                  @paste=${(e: ClipboardEvent) => this.#guardEdit(e, 'paste')}
                  @cut=${(e: ClipboardEvent) => this.#guardEdit(e, 'cut')}
                  @drop=${(e: DragEvent) => this.#guardEdit(e, 'drop')}
                ></div>
                ${empty && this.placeholder ? html`<p class="placeholder" data-role="placeholder">${this.placeholder}</p>` : nothing}
                <span
                  id="rich-live"
                  class="sr-only"
                  role="status"
                  aria-live="polite"
                  >${this.#richStatus}</span
                >
              </div>`
            : nothing
        }
        ${
          split && this.resizable !== undefined
            ? html`<div
                part="divider"
                class="divider"
                role="separator"
                tabindex=${this.disabled || !this.resizable ? '-1' : '0'}
                aria-orientation=${this.layout === 'stacked' ? 'horizontal' : 'vertical'}
                aria-valuenow=${Math.round(ratio * 100)}
                aria-valuemin=${Math.round(this.#minRatio() * 100)}
                aria-valuemax=${Math.round((1 - this.#minRatio()) * 100)}
                aria-label=${this.#msg('divider')}
                aria-disabled=${this.disabled || !this.resizable ? 'true' : nothing}
                @keydown=${this.#onDividerKey}
                @pointerdown=${this.#onDividerDown}
                @pointermove=${this.#onDividerMove}
                @pointerup=${this.#onDividerUp}
              ></div>`
            : nothing
        }
        ${
          showPreview
            ? html`<div class="pane" data-pane="preview">
                <div
                  part="preview"
                  class="preview ${this.previewClassName}"
                  role="document"
                  tabindex="0"
                  aria-label=${this.#msg('preview')}
                  dir=${this.dir || nothing}
                  @click=${this.#onPreviewClick}
                  @dblclick=${this.#onPreviewDblClick}
                  @scroll=${this.#onPreviewScroll}
                ></div>
                ${
                  empty && this.placeholder && this.placeholderInPreview
                    ? html`<p
                        class="placeholder"
                        data-role="preview-placeholder"
                      >
                        ${this.placeholder}
                      </p>`
                    : nothing
                }
                ${this.staleState ? html`<span class="stale" role="status">${this.#msg('stale')}</span>` : nothing}
              </div>`
            : nothing
        }
      </div>
      ${
        this.showStatus
          ? html`<div class="status" role="status">
              ${this.text.length} ${this.#msg('characters')}
            </div>`
          : nothing
      }
      <span
        class="sr-only"
        data-role="dialect-live"
        role="status"
        aria-live="polite"
        >${this.#dialectAnnouncement}</span
      >
      ${this.helpOpen ? this.#renderHelp() : nothing}
    </div>`;
  }

  #richStatus = '';

  #msg(key: string): string {
    const m: Record<string, string> = {
      modeSwitcher: 'Editor mode',
      panes: 'Editor panes',
      source: 'Markdown source',
      rich: 'Rich text editor',
      preview: 'Preview',
      divider: 'Resize editor and preview',
      tabHint:
        'Press Escape, then Tab, to leave the editor. Tab inserts indentation.',
      stale: 'Updating preview',
      characters: 'characters',
      shortcuts: 'Keyboard shortcuts',
    };
    return m[key] ?? key;
  }

  #labels(): Record<WarMarkdownEditorMode, string> {
    return { ...DEFAULT_LABELS, ...this.modeLabels };
  }

  #renderHelp() {
    const b = this.#bindings();
    const names: Record<string, string> = {
      modeSource: 'Source mode',
      modeWysiwyg: 'Rich mode',
      modeSplit: 'Split mode',
      modePreview: 'Preview mode',
      focusSource: 'Focus source',
      focusPreview: 'Focus preview',
      undo: 'Undo',
      redo: 'Redo',
      help: 'Show shortcuts',
    };
    return html`<dl
      class="help"
      part="help"
      role="region"
      aria-label=${this.#msg('shortcuts')}
    >
      ${Object.entries(b).map(
        ([action, binding]) =>
          html`<dt>${names[action] ?? action}</dt>
            <dd><kbd>${this.shortcutLabel(binding)}</kbd></dd>`,
      )}
    </dl>`;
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

  /** Brings the textarea in line with the value, mapping the caret through the change. */
  #syncSource(): void {
    const ta = this.sourceElement;
    if (!ta || this.#composing) return;
    const next = this.text;
    if (!ta.dataset['ready']) {
      // A fresh textarea starts from the stored selection; there is nothing to map.
      ta.dataset['ready'] = '1';
      ta.value = next;
      this.#selectionDirty = true;
      this.#applySavedSelection(ta);
      return;
    }
    if (ta.value === next) {
      this.#applySavedSelection(ta);
      return;
    }
    const prev = ta.value;
    let p = 0;
    const max = Math.min(prev.length, next.length);
    while (p < max && prev[p] === next[p]) p++;
    let s = 0;
    while (
      s < max - p &&
      prev[prev.length - 1 - s] === next[next.length - 1 - s]
    )
      s++;
    const delta = next.length - prev.length;
    const map = (o: number): number => {
      if (this.externalUpdatePolicy === 'replace')
        return Math.min(o, next.length);
      if (o <= p) return o;
      if (o >= prev.length - s) return o + delta;
      return p;
    };
    const start = map(ta.selectionStart);
    const end = map(ta.selectionEnd);
    const scrollTop = ta.scrollTop;
    ta.value = next;
    ta.scrollTop = scrollTop;
    try {
      ta.setSelectionRange(
        start,
        end,
        this.#sel.direction === 'backward' ? 'backward' : 'forward',
      );
    } catch {
      /* selection is not settable on detached textareas */
    }
    this.#sel = { start, end, direction: this.#sel.direction };
  }

  #applySavedSelection(ta: HTMLTextAreaElement): void {
    if (this.#restore || this.#selectionDirty) {
      this.#selectionDirty = false;
      const len = ta.value.length;
      try {
        ta.setSelectionRange(
          mdClamp(this.#sel.start, 0, len),
          mdClamp(this.#sel.end, 0, len),
          this.#sel.direction === 'backward' ? 'backward' : 'forward',
        );
      } catch {
        /* ignore */
      }
    }
  }
  #selectionDirty = false;

  #onInput = (event: Event): void => {
    const ta = event.target as HTMLTextAreaElement;
    const inputType = (event as InputEvent).inputType ?? 'insertText';
    if (this.readOnly) {
      ta.value = this.text;
      return;
    }
    if (this.#composing) {
      this.#compositionValue = ta.value;
      this.emit('input', { value: ta.value, composing: true });
      return;
    }
    this.#syncSelectionFrom(ta);
    const origin: WarMarkdownEditorChangeOrigin =
      inputType === 'insertFromPaste'
        ? 'paste'
        : inputType === 'insertFromDrop'
          ? 'drop'
          : 'user';
    const data = (event as InputEvent).data ?? '';
    let group = '';
    if (inputType === 'insertText' && data !== '' && !/\s/.test(data))
      group = 'type';
    else if (inputType.startsWith('delete') && !/\s/.test(data))
      group = 'delete';
    this.emit('input', { value: ta.value, composing: false });
    this.#commit(ta.value, origin, group);
  };

  #onBeforeInput = (event: Event): void => {
    const type = (event as InputEvent).inputType;
    if (type === 'historyUndo') {
      event.preventDefault();
      this.undo();
    } else if (type === 'historyRedo') {
      event.preventDefault();
      this.redo();
    } else if (this.readOnly && type) {
      event.preventDefault();
      this.emit('editattempt', {
        type: type.startsWith('delete') ? 'delete' : 'input',
        inputType: type,
      });
    }
  };

  #guardEdit(event: Event, type: string): void {
    if (this.readOnly || this.disabled) {
      event.preventDefault();
      this.emit('editattempt', { type });
    }
  }

  /** Applies new text from the user or the API. Controlled editors only propose it. */
  #commit(
    next: string,
    origin: WarMarkdownEditorChangeOrigin,
    group = '',
  ): void {
    const normalized = mdNormalizeEol(next);
    const previous = this.text;
    if (normalized === previous) return;
    this.#meta = { origin, group };
    if (!this.isControlled) this.#internalText = normalized;
    this.requestUpdate();
    this.emit('change', { value: normalized, previousValue: previous, origin });
    this.#viewStateChanged();
  }

  #onCompositionStart = (): void => {
    this.#composing = true;
    this.emit('compositionstart', {});
  };

  #onCompositionEnd = (event: Event): void => {
    if (!this.#composing) return;
    this.#composing = false;
    const ta =
      (event.target as HTMLTextAreaElement | null) ?? this.sourceElement;
    this.emit('compositionend', {});
    if (ta) {
      this.#syncSelectionFrom(ta);
      this.#commit(ta.value, 'user', '');
    }
    this.#compositionValue = undefined;
  };

  /** Ends any composition now, so a mode switch commits it exactly once. */
  #commitComposition(): void {
    if (!this.#composing) return;
    const ta = this.sourceElement;
    this.#composing = false;
    this.emit('compositionend', {});
    if (ta) this.#commit(ta.value, 'user', '');
  }

  #syncSelection = (): void => {
    const ta = this.sourceElement;
    if (ta) this.#syncSelectionFrom(ta);
  };

  #syncSelectionFrom(ta: HTMLTextAreaElement): void {
    const sel: WarMarkdownEditorSelection = {
      start: ta.selectionStart,
      end: ta.selectionEnd,
      direction:
        ta.selectionDirection === 'backward'
          ? 'backward'
          : ta.selectionStart === ta.selectionEnd
            ? 'none'
            : 'forward',
    };
    this.#setSel(sel);
  }

  #setSel(sel: WarMarkdownEditorSelection, silent = false): void {
    this.#sel = sel;
    const key = `${sel.start}:${sel.end}:${sel.direction}`;
    if (key !== this.#lastSelectionKey) {
      this.#lastSelectionKey = key;
      if (!silent) {
        this.emit('selectionchange', { ...sel });
        this.#viewStateChanged();
      }
    }
  }

  #unit(): string {
    return this.insertSpaces ? ' '.repeat(Math.max(1, this.tabSize)) : '\t';
  }

  #onSourceKey = (event: KeyboardEvent): void => {
    const ta = event.target as HTMLTextAreaElement;
    if (event.key === 'Escape') {
      this.#escapeArmed = true;
      return;
    }
    if (
      event.key === 'Tab' &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      if (this.#escapeArmed) {
        this.#escapeArmed = false;
        return;
      }
      if (this.readOnly) return;
      event.preventDefault();
      const next = mdIndent(
        { text: ta.value, start: ta.selectionStart, end: ta.selectionEnd },
        this.#unit(),
        event.shiftKey,
      );
      this.#applyState(next, 'user', 'indent');
      return;
    }
    this.#escapeArmed = false;
  };

  /** Writes an edited state into the textarea and commits it. */
  #applyState(
    state: MdState,
    origin: WarMarkdownEditorChangeOrigin,
    group = '',
  ): void {
    const ta = this.sourceElement;
    if (ta) {
      ta.value = state.text;
      ta.setSelectionRange(state.start, state.end);
      this.#syncSelectionFrom(ta);
    } else
      this.#setSel({ start: state.start, end: state.end, direction: 'none' });
    this.#commit(state.text, origin, group);
  }

  // --------------------------------------------------------------- keys

  #bindings(): WarMarkdownEditorKeyBindings {
    return { ...warMarkdownEditorDefaultBindings, ...this.keyBindings };
  }

  /** Human readable label of a binding for the current platform. */
  shortcutLabel(binding: string): string {
    const mac = this.#isMac;
    return binding
      .split('+')
      .map((part) => {
        if (part === 'Mod') return mac ? '⌘' : 'Ctrl';
        if (part === 'Alt') return mac ? '⌥' : 'Alt';
        if (part === 'Shift') return mac ? '⇧' : 'Shift';
        return part;
      })
      .join(mac ? '' : '+');
  }

  #matches(binding: string, event: KeyboardEvent): boolean {
    const parts = binding.split('+');
    const key = parts[parts.length - 1]!.toLowerCase();
    const wantMod = parts.includes('Mod');
    const mod = this.#isMac ? event.metaKey : event.ctrlKey;
    if (wantMod !== mod) return false;
    if (parts.includes('Alt') !== event.altKey) return false;
    if (parts.includes('Shift') !== event.shiftKey) return false;
    return (
      event.key.toLowerCase() === key ||
      event.code === `Digit${key}` ||
      event.code === `Key${key.toUpperCase()}`
    );
  }

  #onKeyDown = (event: KeyboardEvent): void => {
    if (!this.shortcutsEnabled || event.defaultPrevented || this.disabled)
      return;
    const target = event.composedPath()[0] as HTMLElement | undefined;
    if (target?.closest('.divider')) return;
    for (const [action, binding] of Object.entries(this.#bindings())) {
      if (!binding || !this.#matches(binding, event)) continue;
      if (
        (action === 'undo' || action === 'redo') &&
        !target?.matches('textarea, .rich')
      )
        continue;
      const mode = ACTION_MODE[action];
      if (mode && !this.#allowed().includes(mode)) return;
      if (
        !this.emit('shortcut', { action, binding, event }, { cancelable: true })
      )
        return;
      event.preventDefault();
      this.#runAction(action);
      return;
    }
  };

  #runAction(action: string): void {
    const mode = ACTION_MODE[action];
    if (mode) this.#requestMode(mode, 'shortcut');
    else if (action === 'focusSource') this.focusPane('source');
    else if (action === 'focusPreview') this.focusPane('preview');
    else if (action === 'undo') this.undo();
    else if (action === 'redo') this.redo();
    else if (action === 'help') {
      if (this.helpOpen) this.closeShortcutHelp();
      else this.openShortcutHelp();
    }
  }

  openShortcutHelp(): void {
    this.helpOpen = true;
  }

  closeShortcutHelp(): void {
    this.helpOpen = false;
  }

  /** Moves focus to one pane. */
  focusPane(pane: 'source' | 'preview' | 'rich'): void {
    const el =
      pane === 'source'
        ? this.sourceElement
        : pane === 'rich'
          ? this.richElement
          : this.previewElement;
    el?.focus();
  }

  // -------------------------------------------------------------- modes

  #onTabKey(
    event: KeyboardEvent,
    modes: readonly WarMarkdownEditorMode[],
    current: WarMarkdownEditorMode,
  ): void {
    const i = modes.indexOf(current);
    let next = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
      next = (i + 1) % modes.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      next = (i - 1 + modes.length) % modes.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = modes.length - 1;
    if (next < 0) return;
    event.preventDefault();
    this.#requestMode(modes[next]!, 'user');
    void this.updateComplete.then(() =>
      this.renderRoot
        .querySelector<HTMLElement>(`.mode[data-mode="${modes[next]}"]`)
        ?.focus(),
    );
  }

  #requestMode(next: WarMarkdownEditorMode, source: string): boolean {
    const previous = this.currentMode;
    if (!this.#allowed().includes(next)) return false;
    if (next === previous) return true;
    const proceed = this.emit(
      'beforemodechange',
      { mode: next, previous, source },
      { cancelable: true },
    );
    if (!proceed) return false;
    this.#commitComposition();
    this.#capture();
    if (this.mode === undefined) {
      this.#modeInternal = next;
      this.#restore = true;
      this.requestUpdate();
    }
    this.emit('modechange', { mode: next, previous, source });
    this.#viewStateChanged();
    return true;
  }

  getMode(): WarMarkdownEditorMode {
    return this.currentMode;
  }

  setMode(mode: WarMarkdownEditorMode): boolean {
    return this.#requestMode(mode, 'api');
  }

  // ------------------------------------------------------- scroll state

  #lineHeight(): number {
    const ta = this.sourceElement;
    const v = ta ? parseFloat(getComputedStyle(ta).lineHeight) : NaN;
    return Number.isFinite(v) && v > 0 ? v : 21;
  }

  #pane(mode = this.currentMode): HTMLElement | null {
    if (mode === 'source' || mode === 'split') return this.sourceElement;
    if (mode === 'wysiwyg') return this.richElement?.parentElement ?? null;
    return this.previewElement?.parentElement ?? null;
  }

  /** Reads the top-of-viewport anchor of the active pane as a source line. */
  #anchor(
    mode: WarMarkdownEditorMode = this.currentMode,
  ): { line: number; offset: number } | undefined {
    const pane = this.#pane(mode);
    if (!pane) return undefined;
    if (mode === 'source' || mode === 'split') {
      const lh = this.#lineHeight();
      return {
        line: Math.floor(pane.scrollTop / lh),
        offset: (pane.scrollTop % lh) / lh,
      };
    }
    const host = mode === 'wysiwyg' ? this.richElement : this.previewElement;
    const blocks = [...(host?.children ?? [])].filter((c) =>
      c.hasAttribute('data-line'),
    ) as HTMLElement[];
    const top = pane.scrollTop;
    for (const b of blocks) {
      if (b.offsetTop + b.offsetHeight > top) {
        const h = Math.max(1, b.offsetHeight);
        return {
          line: Number(b.dataset['line']),
          offset: mdClamp((top - b.offsetTop) / h, 0, 1),
        };
      }
    }
    return { line: 0, offset: 0 };
  }

  #applyAnchor(
    anchor: { line: number; offset: number },
    mode = this.currentMode,
  ): void {
    const pane = this.#pane(mode);
    if (!pane) return;
    if (mode === 'source' || mode === 'split') {
      pane.scrollTop = (anchor.line + anchor.offset) * this.#lineHeight();
      return;
    }
    const host = mode === 'wysiwyg' ? this.richElement : this.previewElement;
    const blocks = [...(host?.children ?? [])].filter((c) =>
      c.hasAttribute('data-line'),
    ) as HTMLElement[];
    let target: HTMLElement | undefined;
    for (const b of blocks)
      if (Number(b.dataset['line']) <= anchor.line) target = b;
    if (target) {
      const span = Math.max(
        1,
        Number(target.dataset['end']) - Number(target.dataset['line']),
      );
      const within =
        (anchor.line - Number(target.dataset['line']) + anchor.offset) / span;
      pane.scrollTop = target.offsetTop + within * target.offsetHeight;
    } else pane.scrollTop = 0;
  }

  #capture(mode: WarMarkdownEditorMode = this.currentMode): void {
    const ta = this.sourceElement;
    if (ta) this.#syncSelectionFrom(ta);
    const pane = this.#pane(mode);
    // Without layout (nothing scrolled yet) the stored anchor is still the truth.
    if (pane && pane.scrollHeight === 0 && this.#scroll) return;
    const anchor = this.#anchor(mode);
    if (anchor) this.#scroll = anchor;
  }

  #restoreView(): void {
    this.#selectionDirty = true;
    const ta = this.sourceElement;
    if (ta) this.#applySavedSelection(ta);
    const caretAnchor =
      this.scrollAnchorStrategy === 'caret' && this.#sel.start >= 0
        ? {
            line: this.text.slice(0, this.#sel.start).split('\n').length - 1,
            offset: 0,
          }
        : undefined;
    const anchor = caretAnchor ?? this.#scroll;
    if (anchor) this.#applyAnchor(anchor);
    if (this.#focused && ta) ta.focus({ preventScroll: true });
  }

  getScrollState(): WarMarkdownEditorScrollState {
    const a = this.#anchor() ?? this.#scroll ?? { line: 0, offset: 0 };
    return {
      mode: this.currentMode,
      line: a.line,
      offset: a.offset,
      top: this.#pane()?.scrollTop ?? 0,
    };
  }

  setScrollState(state: { line: number; offset?: number }): void {
    const anchor = {
      line: mdClamp(
        Math.floor(Number(state?.line) || 0),
        0,
        Math.max(0, this.text.split('\n').length - 1),
      ),
      offset: mdClamp(Number(state?.offset) || 0, 0, 0.999),
    };
    this.#scroll = anchor;
    this.#applyAnchor(anchor);
  }

  #onSourceScroll = (): void => {
    if (this.sourceHighlighting) {
      const ta = this.sourceElement;
      const hl = this.renderRoot.querySelector<HTMLElement>('.hl');
      if (ta && hl) {
        hl.scrollTop = ta.scrollTop;
        hl.scrollLeft = ta.scrollLeft;
      }
    }
    if (this.currentMode === 'split') this.#syncFrom('source');
  };

  #onPreviewScroll = (): void => {
    if (this.currentMode === 'split') this.#syncFrom('preview');
  };

  #syncFrom(origin: 'source' | 'preview'): void {
    if (!this.syncScroll || this.#syncing) return;
    if (
      this.syncScrollDirection === 'source-to-preview' &&
      origin === 'preview'
    )
      return;
    if (this.syncScrollDirection === 'preview-to-source' && origin === 'source')
      return;
    const preview = this.previewElement?.parentElement;
    const source = this.sourceElement;
    if (!preview || !source) return;
    this.#syncing = true;
    try {
      if (this.syncScrollMode === 'proportional') {
        const from = origin === 'source' ? source : preview;
        const to = origin === 'source' ? preview : source;
        const range = Math.max(1, from.scrollHeight - from.clientHeight);
        to.scrollTop =
          (from.scrollTop / range) *
          Math.max(0, to.scrollHeight - to.clientHeight);
      } else if (origin === 'source') {
        const lh = this.#lineHeight();
        this.#applyAnchor(
          {
            line: Math.floor(source.scrollTop / lh),
            offset: (source.scrollTop % lh) / lh,
          },
          'preview',
        );
      } else {
        const a = this.#anchor();
        void a;
        const blocks = [...(this.previewElement?.children ?? [])].filter((c) =>
          c.hasAttribute('data-line'),
        ) as HTMLElement[];
        let hit: HTMLElement | undefined;
        for (const b of blocks)
          if (b.offsetTop + b.offsetHeight > preview.scrollTop) {
            hit = b;
            break;
          }
        if (hit) {
          const lh = this.#lineHeight();
          const line = Number(hit.dataset['line']);
          const frac = mdClamp(
            (preview.scrollTop - hit.offsetTop) / Math.max(1, hit.offsetHeight),
            0,
            1,
          );
          source.scrollTop =
            (line + frac * (Number(hit.dataset['end']) - line)) * lh;
        }
      }
    } finally {
      // Release on the next frame so the echoed scroll event is ignored.
      queueMicrotask(() => {
        this.#syncing = false;
      });
      const later =
        typeof requestAnimationFrame === 'function'
          ? requestAnimationFrame
          : (cb: () => void) => setTimeout(cb, 0);
      this.#syncing = true;
      later(() => {
        this.#syncing = false;
      });
    }
  }

  // ------------------------------------------------------------ preview

  #renderOptions(lines = true, report?: MdSanitizeReport): MdRenderOptions {
    const policy: MdHtmlPolicy =
      this.htmlPolicy === 'allow' && this.sanitize
        ? 'sanitize'
        : this.htmlPolicy;
    const schemes = this.parsed.dialect.options.autolinks.protocols
      .map((p) => `${p.replace(/:$/, '').toLowerCase()}:`)
      .filter((p) => !/^(javascript|data|vbscript):$/.test(p));
    return {
      html: policy,
      lines,
      baseUrl: this.linkBase || undefined,
      linkTarget: this.linkTarget || undefined,
      headingIds: this.headingIds,
      positions: this.sourcePositions ? this.#spans() : undefined,
      headingIdPrefix: this.headingIdPrefix || undefined,
      slugify: this.slugify,
      linkRel: this.linkRel,
      allowlist: this.htmlAllowlist,
      containers: this.#containers,
      report,
      protocols: [...new Set([...mdDefaultProtocols, ...schemes])],
    };
  }

  #renderPreview(changed: PropertyValues): void {
    const host = this.previewElement;
    if (!host) {
      this.#previewTextRendered = undefined;
      return;
    }
    const key = `${this.#dialectKey()}|${this.htmlPolicy}|${JSON.stringify(this.htmlAllowlist ?? {})}|${this.sanitize}|${this.linkBase}|${this.linkTarget}|${this.linkRel}|${this.headingIds}|${this.sourcePositions}|${this.headingIdPrefix}|${this.#containerVersion}|${this.#slugKey()}|${this.dir}`;
    const text = this.text;
    const dirty =
      this.#previewTextRendered !== text ||
      this.#previewKey !== key ||
      (host.childElementCount === 0 && text !== '');
    if (!dirty) return;
    const strategy = this.previewUpdate;
    const first =
      this.#previewTextRendered === undefined || this.#previewKey !== key;
    if (first || strategy === 'immediate') {
      this.#doRenderPreview(host, 'update');
      return;
    }
    if (strategy === 'manual') {
      this.#setStale(true);
      return;
    }
    this.#setStale(true);
    clearTimeout(this.#previewTimer);
    const run = (): void => {
      const el = this.previewElement;
      if (el) this.#doRenderPreview(el, 'update');
    };
    if (strategy === 'idle' && typeof requestIdleCallback === 'function')
      this.#previewTimer = setTimeout(() => requestIdleCallback(run), 0);
    else
      this.#previewTimer = setTimeout(run, Math.max(0, this.previewDebounceMs));
    void changed;
  }

  #setStale(value: boolean): void {
    if (this.staleState !== value) this.staleState = value;
  }

  #doRenderPreview(host: HTMLElement, reason: string): void {
    const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
    clearTimeout(this.#previewTimer);
    const text = this.text;
    const doc = this.parsed;
    const report: MdSanitizeReport = {
      removedTags: [],
      removedAttributes: [],
      blockedUrls: [],
      removed: [],
    };
    const out = mdRenderDoc(doc, this.#renderOptions(true, report));
    if (report.removed?.length)
      this.emit('htmlsanitized', { removed: [...report.removed] });
    const stats = this.#patch(host, out.html, this.incrementalPreview);
    if (this.dir === 'auto')
      for (const c of host.children) c.setAttribute('dir', 'auto');
    this.#previewTextRendered = text;
    this.#previewKey = `${this.#dialectKey()}|${this.htmlPolicy}|${JSON.stringify(this.htmlAllowlist ?? {})}|${this.sanitize}|${this.linkBase}|${this.linkTarget}|${this.linkRel}|${this.headingIds}|${this.sourcePositions}|${this.headingIdPrefix}|${this.#containerVersion}|${this.#slugKey()}|${this.dir}`;
    this.#setStale(false);
    const durationMs =
      typeof performance !== 'undefined' ? performance.now() - t0 : 0;
    this.#stats = {
      durationMs,
      blocks: stats.total,
      reused: stats.reused,
      rendered: stats.rendered,
      length: text.length,
    };
    this.emit('previewrender', { ...this.#stats, reason });
    this.emit('performancemark', {
      name: 'preview-render',
      durationMs,
      blocks: stats.total,
    });
  }

  /** Replaces only the blocks whose markup changed. */
  #patch(
    host: HTMLElement,
    htmlText: string,
    incremental: boolean,
  ): { total: number; reused: number; rendered: number } {
    const tpl = document.createElement('template');
    tpl.innerHTML = htmlText;
    const next = [...tpl.content.children];
    if (!incremental) {
      host.replaceChildren(...next);
      return { total: next.length, reused: 0, rendered: next.length };
    }
    const strip = (el: Element): string =>
      el.outerHTML.replace(/ data-(?:line|end)="\d+"/g, '');
    const cur = [...host.children];
    let reused = 0;
    let rendered = 0;
    next.forEach((n, i) => {
      const c = cur[i];
      if (c && strip(c) === strip(n)) {
        for (const a of ['data-line', 'data-end']) {
          const v = n.getAttribute(a);
          if (v !== null && c.getAttribute(a) !== v) c.setAttribute(a, v);
        }
        reused++;
      } else if (c) {
        c.replaceWith(n);
        rendered++;
      } else {
        host.append(n);
        rendered++;
      }
    });
    for (const c of cur.slice(next.length)) c.remove();
    return { total: next.length, reused, rendered };
  }

  /** Renders the preview now, whatever the update strategy. */
  refreshPreview(): WarMarkdownEditorPreviewStats | undefined {
    const host = this.previewElement;
    if (host) this.#doRenderPreview(host, 'refresh');
    return this.#stats;
  }

  /**
   * Flips the task checkbox on a 1-based source line by editing exactly one character.
   * Returns the new state, or undefined when the line holds no task item or the editor is read-only.
   */
  toggleTask(line: number): boolean | undefined {
    const lines = this.text.split('\n');
    const src = lines[line - 1];
    if (src === undefined) return undefined;
    const m =
      /^((?:[ \t]*>)*[ \t]*(?:[-*+]|\d{1,9}[.)])[ \t]+\[)([ xX])\](.*)$/.exec(
        src,
      );
    if (!m || !this.parsed.dialect.taskLists) return undefined;
    if (this.readOnly || this.disabled) {
      this.emit('editattempt', { type: 'tasktoggle' });
      return undefined;
    }
    const checked = m[2] === ' ';
    const col = m[1]!.length;
    lines[line - 1] =
      `${src.slice(0, col)}${checked ? 'x' : ' '}${src.slice(col + 1)}`;
    this.setValue(lines.join('\n'), 'api');
    this.emit('tasktoggle', { line, checked, text: m[3]!.trim() });
    return checked;
  }

  #onPreviewClick = (event: MouseEvent): void => {
    const box = (event.target as Element | null)?.closest?.<HTMLInputElement>(
      'input[data-task-line]',
    );
    if (box) {
      const line = Number(box.getAttribute('data-task-line'));
      if (this.toggleTask(line) === undefined) event.preventDefault();
      return;
    }
    const a = (event.target as Element | null)?.closest?.('a');
    if (!a) return;
    const href = a.getAttribute('href') ?? '';
    const proceed = this.emit(
      'linkclick',
      { href, text: a.textContent ?? '', event },
      { cancelable: true },
    );
    if (!proceed) event.preventDefault();
  };

  /** The sanitised HTML the preview shows for the current value. */
  getHTML(): string {
    return mdRenderDoc(this.parsed, this.#renderOptions(false)).html;
  }

  /** The referenced footnotes in numbering order: label, number, reference count and AST node. */
  getFootnotes(): WarMarkdownEditorFootnote[] {
    return mdRenderDoc(this.parsed, this.#renderOptions(false)).footnotes.map(
      (f) => ({ ...f }),
    );
  }

  /** The headings as a nested outline of { level, text, id, line, children }; line is 1-based. */
  getOutline(): WarMarkdownEditorOutlineEntry[] {
    return mdOutline(this.parsed, this.#renderOptions(false));
  }

  #slugIds = new WeakMap<object, number>();
  #slugSeq = 0;
  #slugKey(): number {
    if (!this.slugify) return 0;
    let id = this.#slugIds.get(this.slugify);
    if (!id) this.#slugIds.set(this.slugify, (id = ++this.#slugSeq));
    return id;
  }
  #outlineKey: string | undefined;

  /** The abbreviations in effect: the configured globals merged with the document's own definitions. */
  getAbbreviations(): Record<string, string> {
    return Object.fromEntries(this.parsed.abbrs);
  }

  #containers = new Map<string, MdContainerRenderer>();
  #containerVersion = 0;

  /**
   * Registers a renderer for `::: name` containers. It receives { name, args, children, node, position }
   * and returns trusted HTML, or undefined for the default markup. Returns a function that unregisters it.
   */
  registerContainer(name: string, renderer: MdContainerRenderer): () => void {
    this.#containers.set(name, renderer);
    this.#containerVersion++;
    this.requestUpdate();
    return () => {
      if (this.#containers.get(name) === renderer) {
        this.#containers.delete(name);
        this.#containerVersion++;
        this.requestUpdate();
      }
    };
  }

  #adTypes: Record<string, { label: string; icon: string }> = {};
  #adVersion = 0;

  /** Adds or replaces an admonition type: its default title label and icon key. */
  registerAdmonitionType(
    name: string,
    type: { label: string; icon?: string },
  ): void {
    this.#adTypes = {
      ...this.#adTypes,
      [name.toLowerCase()]: { label: type.label, icon: type.icon ?? 'info' },
    };
    this.#adVersion++;
    this.requestUpdate();
  }

  /** The front matter at the start of the document: { format, raw, data, error }, or null. */
  getFrontMatter(): MdFrontMatter | null {
    const fm = this.parsed.frontMatter;
    return fm ? { ...fm } : null;
  }
  #frontKey: string | undefined;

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

  #spanCache: { doc: MdDocument; map: Map<MdBlock, MdPosition> } | undefined;
  #spans(): Map<MdBlock, MdPosition> {
    const doc = this.parsed;
    if (this.#spanCache?.doc !== doc) {
      const map = new Map<MdBlock, MdPosition>();
      mdToAst(doc, this.text, map);
      this.#spanCache = { doc, map };
    }
    return this.#spanCache.map;
  }

  /** Converts a 1-based line to the source offset of its start. */
  #lineOffset(line: number): number {
    const lines = this.text.split('\n');
    let at = 0;
    for (let i = 0; i < Math.min(line - 1, lines.length); i++)
      at += lines[i]!.length + 1;
    return at;
  }

  /**
   * The rendered block element nearest to a source offset: the innermost block containing it,
   * or the closest block before it. Returns null when nothing is rendered.
   */
  sourceToPreview(offset: number): HTMLElement | null {
    const host = this.previewElement;
    if (!host) return null;
    const text = this.text;
    const at = mdClamp(Math.trunc(Number(offset) || 0), 0, text.length);
    const line = text.slice(0, at).split('\n').length - 1;
    let best: HTMLElement | null = null;
    let bestSpan = Infinity;
    let before: HTMLElement | null = null;
    let beforeLine = -1;
    for (const el of host.querySelectorAll<HTMLElement>('[data-line]')) {
      const s = Number(el.dataset['line']);
      const e = Number(el.dataset['end']);
      if (line >= s && line < Math.max(e, s + 1)) {
        if (e - s <= bestSpan) {
          best = el;
          bestSpan = e - s;
        }
      } else if (s <= line && s >= beforeLine) {
        before = el;
        beforeLine = s;
      }
    }
    return best ?? before ?? host.querySelector<HTMLElement>('[data-line]');
  }

  /** The source range of the innermost mapped block that contains an element of the preview. */
  previewToSource(
    element: Element | null,
  ): WarMarkdownEditorSourceRange | null {
    const host = this.previewElement;
    const hit = element?.closest?.<HTMLElement>('[data-line]');
    if (!host || !hit || !host.contains(hit)) return null;
    const pos = hit.dataset['sourcepos'];
    const m = pos ? /^(\d+):(\d+)-(\d+):(\d+)$/.exec(pos) : null;
    const lines = this.text.split('\n');
    const sl = m ? Number(m[1]) : Number(hit.dataset['line']) + 1;
    const sc = m ? Number(m[2]) : 1;
    const el = m ? Number(m[3]) : Math.max(Number(hit.dataset['end']), sl);
    const ec = m ? Number(m[4]) : (lines[el - 1]?.length ?? 0) + 1;
    const startOffset = this.#lineOffset(sl) + sc - 1;
    return {
      start: { line: sl, column: sc, offset: startOffset },
      end: { line: el, column: ec, offset: this.#lineOffset(el) + ec - 1 },
    };
  }

  #onPreviewDblClick = (event: MouseEvent): void => {
    const range = this.previewToSource(event.target as Element | null);
    if (!range) return;
    const element = (event.target as Element).closest<HTMLElement>(
      '[data-line]',
    )!;
    const proceed = this.emit(
      'previewactivate',
      { element, range, event },
      { cancelable: true },
    );
    if (proceed && this.jumpToSource) {
      this.setSelection(range.start.offset);
      this.focusPane('source');
    }
  };

  /** Alias of getHTML(). */
  getHtml(): string {
    return this.getHTML();
  }

  // --------------------------------------------------------------- rich

  #renderRich(mode: WarMarkdownEditorMode): void {
    const host = this.richElement;
    if (!host || mode !== 'wysiwyg') {
      this.#richText = undefined;
      return;
    }
    if (this.#richText === this.text && host.childElementCount > 0) return;
    if (this.#richText === this.text && this.text === '') return;
    const lines = this.text.split('\n');
    const island = (b: MdBlock): string => {
      const src = lines.slice(b.line, b.end).join('\n');
      const editable =
        this.unsupportedSyntaxStrategy === 'raw-block'
          ? 'plaintext-only'
          : 'false';
      return `<div class="raw-island" data-raw data-line="${b.line}" data-end="${b.end}" contenteditable="${editable}" role="group" aria-label="Raw markdown block" tabindex="0">${mdEscape(src)}</div>`;
    };
    const out = mdRenderDoc(this.parsed, {
      ...this.#renderOptions(),
      html: 'escape',
      keepAll: true,
      nodeRenderer: (b, rendered) =>
        [
          'html',
          'math',
          'frontmatter',
          'footdef',
          'container',
          'admonition',
          'deflist',
        ].includes(b.t)
          ? island(b)
          : rendered,
    });
    const tpl = document.createElement('template');
    tpl.innerHTML = out.html;
    host.replaceChildren(...tpl.content.children);
    for (const c of host.children) this.#richSnapshots.set(c, c.innerHTML);
    this.#richText = this.text;
  }

  #onRichInput = (): void => {
    const host = this.richElement;
    if (!host || this.readOnly) return;
    const next = this.#serializeRich(host);
    this.#richText = next;
    for (const c of host.children) {
      if (
        !this.#richSnapshots.has(c) ||
        c.innerHTML !== this.#richSnapshots.get(c)
      )
        this.#richSnapshots.set(c, c.innerHTML);
    }
    this.emit('input', { value: next, composing: false });
    this.#commit(next, 'rich', 'type');
    // Re-key the line mapping on the next render.
    this.#richText = undefined;
  };

  /** Rebuilds markdown from the rich DOM; blocks that were not touched keep their original text. */
  #serializeRich(host: HTMLElement): string {
    const source = this.text.split('\n');
    const chunks: string[] = [];
    let prevEnd: number | undefined;
    let first = true;
    for (const child of host.children) {
      const el = child as HTMLElement;
      const line =
        el.dataset['line'] !== undefined
          ? Number(el.dataset['line'])
          : undefined;
      const end =
        el.dataset['end'] !== undefined ? Number(el.dataset['end']) : undefined;
      let piece: string;
      const untouched =
        line !== undefined &&
        this.#richSnapshots.get(el) === el.innerHTML &&
        !el.hasAttribute('data-dirty');
      if (el.hasAttribute('data-raw'))
        piece =
          el.hasAttribute('data-raw') &&
          el.getAttribute('contenteditable') === 'plaintext-only'
            ? (el.textContent ?? '')
            : source.slice(line ?? 0, end ?? 0).join('\n');
      else if (untouched) piece = source.slice(line, end).join('\n');
      else piece = htmlToMarkdown(el);
      if (first) {
        if (line !== undefined && line > 0)
          chunks.push(source.slice(0, line).join('\n'), '\n');
        first = false;
      } else if (
        prevEnd !== undefined &&
        line !== undefined &&
        line >= prevEnd
      ) {
        const gap = source.slice(prevEnd, line);
        chunks.push('\n', gap.length ? gap.join('\n') + '\n' : '');
      } else chunks.push('\n\n');
      chunks.push(piece);
      prevEnd = end;
    }
    let result = chunks.join('');
    if (prevEnd !== undefined && prevEnd < source.length) {
      const tail = source.slice(prevEnd).join('\n');
      result += `\n${tail}`;
    }
    return result;
  }

  #onRichKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      this.#escapeArmed = true;
      return;
    }
    const mod = event.ctrlKey || event.metaKey;
    if (
      mod &&
      !event.altKey &&
      !event.shiftKey &&
      (event.key === 'b' || event.key === 'i')
    ) {
      event.preventDefault();
      if (this.readOnly) return;
      const cmd = event.key === 'b' ? 'bold' : 'italic';
      const doc = document as Document & {
        execCommand?: (c: string) => boolean;
      };
      if (typeof doc.execCommand === 'function') doc.execCommand(cmd);
      this.#richStatus = `${cmd} toggled`;
      this.requestUpdate();
      this.#onRichInput();
      return;
    }
    this.#escapeArmed = false;
  };

  // ------------------------------------------------------------- layout

  #updateLayout(): void {
    const prev = this.layout;
    let next: WarMarkdownEditorLayout = 'side';
    const narrow = this.#width > 0 && this.#width < this.narrowBreakpoint;
    if (this.splitOrientation === 'vertical') next = 'stacked';
    else if (this.splitOrientation === 'horizontal') next = 'side';
    else if (narrow) next = this.narrowFallback === 'tabs' ? 'tabs' : 'stacked';
    if (next !== prev) {
      if (this.currentMode === 'split') this.#capture();
      this.layout = next;
      this.#restore = true;
      this.emit('layoutchange', { layout: next, previous: prev });
    }
  }

  #minRatio(): number {
    const size =
      this.layout === 'stacked'
        ? this.clientHeight
        : this.#width || this.clientWidth;
    return size > 0 ? mdClamp(this.minPaneSize / size, 0.02, 0.45) : 0.1;
  }

  #setRatio(value: number, commit: boolean): void {
    const min = this.#minRatio();
    const ratio = Math.round(mdClamp(value, min, 1 - min) * 1000) / 1000;
    if (this.splitRatio === undefined) this.#splitInternal = ratio;
    this.requestUpdate();
    this.emit('splitratioinput', { ratio });
    if (commit) {
      this.emit('splitratiochange', { ratio });
      this.#viewStateChanged();
    }
  }

  #onDividerKey = (event: KeyboardEvent): void => {
    if (this.disabled || !this.resizable) return;
    const step = event.shiftKey ? 0.1 : 0.02;
    const stacked = this.layout === 'stacked';
    const rtl = this.direction === 'rtl' && !stacked;
    let ratio = this.currentSplitRatio;
    const less = stacked ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    const more = stacked ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    if (event.key === less) ratio -= step;
    else if (event.key === more) ratio += step;
    else if (event.key === 'Home') ratio = 0;
    else if (event.key === 'End') ratio = 1;
    else return;
    event.preventDefault();
    event.stopPropagation();
    this.#setRatio(ratio, true);
  };

  #onDividerDown = (event: PointerEvent): void => {
    if (this.disabled || !this.resizable) return;
    this.#dragging = true;
    (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
  };

  #onDividerMove = (event: PointerEvent): void => {
    if (!this.#dragging) return;
    const panes = this.renderRoot.querySelector<HTMLElement>('.panes');
    if (!panes) return;
    const rect = panes.getBoundingClientRect();
    const stacked = this.layout === 'stacked';
    const size = stacked ? rect.height : rect.width;
    if (size <= 0) return;
    let pos = stacked ? event.clientY - rect.top : event.clientX - rect.left;
    if (this.direction === 'rtl' && !stacked) pos = size - pos;
    this.#setRatio(pos / size, false);
  };

  #onDividerUp = (): void => {
    if (!this.#dragging) return;
    this.#dragging = false;
    this.#setRatio(this.currentSplitRatio, true);
  };

  // -------------------------------------------------------------- focus

  #onFocusIn = (event: FocusEvent): void => {
    if (this.#focused) return;
    void event;
    this.#focused = true;
    this.emit('focus', {});
  };

  #onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (next && (this.contains(next) || this.renderRoot.contains(next))) return;
    if (!this.#focused) return;
    this.#focused = false;
    this.#escapeArmed = false;
    const ta = this.sourceElement;
    if (ta) this.#syncSelectionFrom(ta);
    this.emit('blur', {});
  };

  override focus(options?: FocusOptions): void {
    if (!this.isConnected) {
      devWarn(
        'war-markdown-editor',
        'focus() called before the editor was connected.',
      );
      return;
    }
    const mode = this.currentMode;
    const target =
      mode === 'wysiwyg'
        ? this.richElement
        : mode === 'preview'
          ? this.previewElement
          : this.sourceElement;
    if (target) target.focus(options);
    else void this.updateComplete.then(() => this.focus(options));
  }

  override blur(): void {
    const active = (this.renderRoot as ShadowRoot)
      .activeElement as HTMLElement | null;
    active?.blur();
  }

  // ------------------------------------------------------ imperative API

  getValue(): string {
    return this.text;
  }

  /** Sets the markdown. A controlled editor emits war-change and waits for the host to update value. */
  setValue(value: string, origin: WarMarkdownEditorChangeOrigin = 'api'): void {
    if (!this.isConnected) {
      devWarn(
        'war-markdown-editor',
        'setValue() called while the editor is not connected.',
      );
      return;
    }
    this.#commit(String(value ?? ''), origin, '');
  }

  getSelection(): WarMarkdownEditorSelection {
    const ta = this.sourceElement;
    if (ta && this.#focused) this.#syncSelectionFrom(ta);
    return { ...this.#sel };
  }

  setSelection(
    start: number,
    end: number = start,
    direction: WarMarkdownEditorSelection['direction'] = 'forward',
  ): void {
    const text = this.text;
    const snap = (o: number): number =>
      this.#snapOffset(
        text,
        mdClamp(Math.trunc(Number(o) || 0), 0, text.length),
      );
    let s = snap(start);
    let e = snap(end);
    if (s > e) [s, e] = [e, s];
    this.#selectionDirty = true;
    this.#setSel({ start: s, end: e, direction: s === e ? 'none' : direction });
    const ta = this.sourceElement;
    if (ta) this.#applySavedSelection(ta);
  }

  /** Never splits a surrogate pair or a combining sequence. */
  #snapOffset(text: string, offset: number): number {
    if (offset <= 0 || offset >= text.length) return offset;
    const SegmenterCtor = (
      Intl as unknown as {
        Segmenter?: new (
          l?: string,
          o?: object,
        ) => { segment(s: string): Iterable<{ index: number }> };
      }
    ).Segmenter;
    if (SegmenterCtor) {
      const from = Math.max(0, offset - 32);
      const slice = text.slice(from, offset + 32);
      let best = from;
      for (const seg of new SegmenterCtor(undefined, {
        granularity: 'grapheme',
      }).segment(slice)) {
        if (from + seg.index <= offset) best = from + seg.index;
        else break;
      }
      return best;
    }
    const c = text.charCodeAt(offset);
    return c >= 0xdc00 && c <= 0xdfff ? offset - 1 : offset;
  }

  replaceSelection(insert: string, select: 'end' | 'inserted' = 'end'): void {
    const sel = this.getSelection();
    const next = mdReplace(
      { text: this.text, start: sel.start, end: sel.end },
      sel.start,
      sel.end,
      String(insert),
      select,
    );
    this.#applyState(next, 'api');
  }

  undo(): boolean {
    const snap = this.#history.undo();
    if (snap) this.#replay(snap, 'undo');
    return !!snap;
  }

  redo(): boolean {
    const snap = this.#history.redo();
    if (snap) this.#replay(snap, 'redo');
    return !!snap;
  }

  #replay(snap: MdSnapshot, origin: WarMarkdownEditorChangeOrigin): void {
    this.#replaying = true;
    const len = snap.text.length;
    this.#setSel({
      start: mdClamp(snap.start, 0, len),
      end: mdClamp(snap.end, 0, len),
      direction: 'none',
    });
    this.#selectionDirty = true;
    const previous = this.text;
    if (!this.isControlled) this.#internalText = snap.text;
    this.requestUpdate();
    if (snap.text !== previous)
      this.emit('change', {
        value: snap.text,
        previousValue: previous,
        origin,
      });
    this.#emitHistory();
  }

  canUndo(): boolean {
    return this.#history.canUndo();
  }

  canRedo(): boolean {
    return this.#history.canRedo();
  }

  get historyDepth(): number {
    return this.#history.depth;
  }

  #emitHistory(): void {
    this.emit('historychange', {
      canUndo: this.canUndo(),
      canRedo: this.canRedo(),
      depth: this.historyDepth,
    });
  }

  // ---------------------------------------------------------- view state

  getViewState(): WarMarkdownEditorViewState {
    const scroll = this.#anchor() ?? this.#scroll ?? { line: 0, offset: 0 };
    return {
      version: 1,
      mode: this.currentMode,
      selection: this.getSelection(),
      scroll: { line: scroll.line, offset: scroll.offset },
      splitRatio: this.currentSplitRatio,
      length: this.text.length,
    };
  }

  /** Restores a saved view. Invalid input is ignored; positions are clamped to the current document. */
  restoreViewState(state: unknown): boolean {
    const s = state as Partial<WarMarkdownEditorViewState> | null;
    if (!s || typeof s !== 'object' || s.version !== 1) return false;
    const text = this.text;
    if (s.mode && this.#allowed().includes(s.mode) && this.mode === undefined)
      this.#modeInternal = s.mode;
    if (
      typeof s.splitRatio === 'number' &&
      Number.isFinite(s.splitRatio) &&
      this.splitRatio === undefined
    )
      this.#splitInternal = mdClamp(s.splitRatio, 0.05, 0.95);
    if (s.selection && typeof s.selection.start === 'number') {
      const a = mdClamp(Math.trunc(s.selection.start), 0, text.length);
      const b = mdClamp(
        Math.trunc(Number(s.selection.end ?? a)),
        0,
        text.length,
      );
      this.#setSel(
        {
          start: Math.min(a, b),
          end: Math.max(a, b),
          direction: s.selection.direction ?? 'none',
        },
        true,
      );
    }
    if (s.scroll && typeof s.scroll.line === 'number') {
      this.#scroll = {
        line: mdClamp(
          Math.trunc(s.scroll.line),
          0,
          Math.max(0, text.split('\n').length - 1),
        ),
        offset: mdClamp(Number(s.scroll.offset) || 0, 0, 1),
      };
    }
    this.#restore = true;
    this.requestUpdate();
    return true;
  }

  #viewStateChanged(): void {
    if (!this.#ready) return;
    this.emit('viewstatechange', this.getViewState());
  }

  // --------------------------------------------------------------- form

  /** The value this control submits with its form. */
  getFormValue(): string | null {
    return this.name ? this.text : null;
  }

  #updateForm(): void {
    const internals = this.internals;
    if (!internals?.setFormValue) return;
    if (this.name) internals.setFormValue(this.text);
    else internals.setFormValue(null);
    if (this.required && this.text.trim() === '') {
      const anchor = this.sourceElement ?? this.richElement ?? undefined;
      internals.setValidity(
        { valueMissing: true },
        'Please fill out this field.',
        anchor,
      );
    } else internals.setValidity({});
  }

  get validity(): { valid: boolean; valueMissing: boolean } {
    const valueMissing = this.required && this.text.trim() === '';
    return { valid: !valueMissing, valueMissing };
  }

  get validationMessage(): string {
    return this.validity.valueMissing ? 'Please fill out this field.' : '';
  }

  checkValidity(): boolean {
    const ok = this.validity.valid;
    if (!ok) this.emit('invalid', { message: this.validationMessage });
    return ok;
  }

  reportValidity(): boolean {
    const ok = this.checkValidity();
    if (!ok) this.sourceElement?.focus();
    return ok;
  }

  /** Restores the default value (uncontrolled editors only). */
  reset(): void {
    if (this.isControlled) {
      devWarn(
        'war-markdown-editor',
        "reset() on a controlled editor is the host's responsibility.",
      );
      return;
    }
    const next = mdNormalizeEol(this.defaultValue ?? '');
    this.#commit(next, 'reset', '');
  }

  formResetCallback(): void {
    this.reset();
  }

  formDisabledCallback(disabled: boolean): void {
    if (disabled) this.setAttribute('data-form-disabled', '');
    else this.removeAttribute('data-form-disabled');
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (typeof state === 'string' && !this.isControlled)
      this.#commit(state, 'external', '');
  }
}

defineWarElement('markdown-editor', WarMarkdownEditor);

declare global {
  interface HTMLElementTagNameMap {
    'war-markdown-editor': WarMarkdownEditor;
  }
}
