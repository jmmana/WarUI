import { CODE_VIEW_PROPERTIES } from './code-view-properties.js';
import type {
  CodeDiagnostic,
  CodeToken,
  DiffLine,
  FormatSqlOptions,
  LanguageDefinition,
  LineRange,
  LineTokens,
  SchemaDef,
  TokenOverlay,
  WarCodeViewAction,
  WarCodeViewAnnotation,
  WarCodeViewCallout,
  WarCodeViewCopySource,
  WarCodeViewEmbeddedRule,
  WarCodeViewFormatDetail,
  WarCodeViewGutterMarker,
  WarCodeViewHighlighter,
  WarCodeViewHoverProvider,
  WarCodeViewInlayHint,
  WarCodeViewLineMarks,
  WarCodeViewLineWidget,
  WarCodeViewStatus,
  WarCodeViewStreamEndDetail,
  WarCodeViewValidator,
  WarCodeViewWorkerLike,
} from './code-view-types.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import type { PropertyValues, TemplateResult } from 'lit';
import {
  type WarCodeViewMessages,
  codeViewMessages,
  formatCodeView,
} from './code-view-messages.js';
import { WarElement } from '../../base/war-element.js';
import {
  applyCollapse,
  applyExpand,
  applyFold,
  applyFoldAll,
  applyUnfold,
  applyUnfoldAll,
  toggleRanges,
} from './code-view-fold.js';
import {
  applyDiagnosticJump,
  applyNextProblem,
  applyPreviousProblem,
  applyRangeReveal,
  applyScrollToLine,
  getLineAnchor,
  getPathAt,
  parseLineAnchor,
} from './code-view-navigation.js';
import {
  applyEmptyCode,
  getHighlightedHtml,
  getLine,
  getLines,
  getText,
  setCode,
} from './code-view-content.js';
import {
  applyFindClear,
  applyFindNext,
  applyFindPrevious,
  applyFindQuery,
  applyMatchReveal,
  closeFind,
  emitSearchResult,
  openFind,
} from './code-view-find.js';
import {
  applyFormatDiff,
  applyNextChange,
  applyPreviousChange,
} from './code-view-diff.js';
import { applyOccurrenceHighlight } from './code-view-events.js';
import {
  applyRevalidation,
  applyValidationSchedule,
  handleValidationNow,
} from './code-view-validation.js';
import {
  applyStreamChunk,
  applyStreamFlush,
  applyStreamStop,
  closeStream,
  loadStream,
} from './code-view-streaming.js';
import { applyUpdateChanges, getChildSource } from './code-view-update.js';
import {
  brandThemes,
  resolveLanguage,
  stripInvisible,
} from './code-view-constants.js';
import * as codeView from '@warlockcode/warui-core/code-view';
import { codeViewStyles } from './code-view-styles.js';
import { defineFeatures } from '../../base/features.js';
import { focusLine } from './code-view-lines.js';
import { getBrackets, getTokens } from './code-view-tokens.js';
import { getCodeViewHost } from './code-view-host.js';
import { getExplainStatement } from './code-view-chrome.js';
import { getRowHeight, syncOverflow } from './code-view-virtual.js';
import { getWhitespace, renderText } from './code-view-segments.js';
import {
  handleCopy,
  handleCopyImage,
  handleCopySelectedLines,
  handleCopyText,
  handleDownload,
} from './code-view-copy.js';
import { renderCodeViewTemplate } from './code-view-template.js';
import { updateMarks } from './code-view-model.js';

export type {
  WarCodeViewCopySourceExtra,
  WarCodeViewEmbeddedRule,
  WarCodeViewWorkerLike,
  WarCodeViewLineWidget,
  WarCodeViewInlayHint,
  WarCodeViewCallout,
  WarCodeViewAnnotation,
  WarCodeViewTokenInfo,
  WarCodeViewHoverProvider,
  WarCodeViewGutterMarker,
  WarCodeViewAction,
  WarCodeViewLineMarks,
  WarCodeViewCopySource,
  WarCodeViewStatus,
  WarCodeViewHighlightContext,
  WarCodeViewHighlighter,
  WarCodeViewValidatorContext,
  WarCodeViewValidator,
  WarCodeViewCopyDetail,
  WarCodeViewFormatDetail,
  WarCodeViewDiagnosticsDetail,
  WarCodeViewStreamEndDetail,
} from './code-view-types.js';

/** Registers a brand theme: a set of `--war-code-view-*` custom properties applied with `theme="name"`. */
export function registerWarCodeViewTheme(
  name: string,
  tokens: Record<string, string>,
): void {
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(tokens))
    if (/^--war-code-view-[\w-]+$/.test(k) && typeof v === 'string')
      clean[k] = v;
  brandThemes.set(name, clean);
}

/**
 * Read-only code viewer for generated SQL: dependency-free highlighting, an SQL formatter,
 * honest syntax checks and streaming support. The source is untrusted text and is never rendered as HTML.
 * @tag war-code-view
 * @attr code - The source text (controlled, read-only).
 * @attr language - `sql`, `tsql`, `plpgsql`, `mysql`, `sqlite`, `plsql`, `text` or a registered language.
 * @attr dialect - SQL dialect when `language="sql"`.
 * @attr line-numbers - Shows line numbers.
 * @attr wrap - Wraps long lines instead of scrolling horizontally.
 * @attr highlight-lines - Highlighted lines, such as `2,4-6`.
 * @attr label - Accessible name of the code region.
 * @attr no-header - Hides the header.
 * @attr no-copy - Hides the copy button.
 * @attr format-toggle - Shows the format toggle button.
 * @attr formatted - Shows the formatted text.
 * @attr streaming - Text is still arriving.
 * @attr max-height - CSS length limit for the code area.
 * @attr height - CSS length of the code area.
 * @slot header-start - Content after the language label.
 * @slot header-end - Extra header actions.
 * @slot status - Replaces the validation badge.
 * @slot footer - Content below the code.
 * @fires war-code-view-copy - Before copying; cancelable. detail: `{text, source}`.
 * @fires war-code-view-format-change - detail: `{formatted, ok, reason}`.
 * @fires war-code-view-diagnostics-change - detail: the merged diagnostics and counts.
 * @fires war-code-view-stream-end - detail: `{status, lines, length}`.
 * @fires war-code-view-truncated - The text exceeded `max-length`.
 * @fires war-code-view-render-error - A plugin threw or returned bad data.
 * @csspart base @csspart header @csspart language @csspart status @csspart button @csspart problems
 * @csspart scroller @csspart code @csspart line @csspart gutter @csspart line-number @csspart marker
 * @csspart text @csspart token @csspart notice @csspart footer
 * @cssprop --war-code-view-token-keyword
 * @cssprop --war-code-view-background
 */
export class WarCodeView extends WarElement {
  /** Version label used in the coexistence warning. */
  static readonly version = `token-contract ${codeView.TOKEN_CONTRACT_VERSION}`;
  /** Loaded when the find bar opens; `code-view/full` loads it up front. */
  static override features = defineFeatures({
    find: {
      props: { _findOpen: false },
      load: () => import('./features/find.js'),
    },
  });
  static override styles = [WarElement.styles, codeViewStyles];
  static override properties = CODE_VIEW_PROPERTIES;

  declare code: string;
  declare language: string;
  declare dialect: string;
  declare lineNumbers: boolean;
  declare wrap: boolean;
  declare highlightLines: string | number | readonly LineRange[] | undefined;
  declare label: string;
  declare languageLabel: string;
  declare noHeader: boolean;
  declare noCopy: boolean;
  declare formatToggle: boolean;
  declare formatted: boolean;
  declare formatOptions: FormatSqlOptions | undefined;
  declare copySource: WarCodeViewCopySource;
  declare streaming: boolean;
  declare maxHeight: string;
  declare height: string;
  declare maxLength: number;
  declare locale: string;
  declare highlighter: WarCodeViewHighlighter | undefined;
  declare validator: WarCodeViewValidator | undefined;
  declare diagnostics: readonly Partial<CodeDiagnostic>[];
  declare noBuiltinChecks: boolean;
  declare validateOnChange: boolean;
  declare validateDelay: number;
  declare dedent: boolean;
  declare trimBlankLines: boolean;
  declare tabSize: number;
  declare placeholder: string;
  declare inline: boolean;
  declare fileName: string;
  declare caption: string;
  declare copyTransform:
    ((text: string, source: WarCodeViewCopySource) => string) | undefined;
  declare downloadable: boolean;
  declare downloadName: string;
  declare explainable: boolean;
  declare actions: readonly WarCodeViewAction[];
  declare startLine: number;
  declare lineMarks: WarCodeViewLineMarks | undefined;
  declare collapseAfter: number;
  declare follow: boolean;
  declare searchable: boolean;
  declare searchTerms: readonly string[];
  declare highlightTerm: string;
  declare annotations: readonly WarCodeViewAnnotation[];
  declare lineWidgets: readonly WarCodeViewLineWidget[];
  declare inlayHints: readonly WarCodeViewInlayHint[];
  declare showInlayHints: boolean;
  declare announceInlayHints: boolean;
  declare occurrenceHighlight: boolean;
  declare callouts: readonly WarCodeViewCallout[];
  declare embeddedLanguages: readonly WarCodeViewEmbeddedRule[];
  declare embeddedSql: boolean;
  declare stripPrompts: boolean;
  declare worker: 'off' | 'auto' | 'on';
  declare workerUrl: string;
  declare workerThreshold: number;
  declare workerFactory: ((url: string) => WarCodeViewWorkerLike) | undefined;
  declare elideAt: number;
  declare folding: '' | 'statement' | 'block' | 'indent';
  declare jsonPath: boolean;
  declare jsonPathSyntax: 'jsonpath' | 'js';
  declare lineAnchorPrefix: string;
  declare gutterMarkers: readonly WarCodeViewGutterMarker[];
  declare expandable: boolean;
  declare minSeverity: '' | 'error' | 'warning' | 'info';
  declare diagnosticActions:
    ((d: CodeDiagnostic) => readonly WarCodeViewAction[]) | undefined;
  declare _folded: ReadonlySet<number>;
  declare _elideOpen: ReadonlySet<number>;
  declare _path: string;
  declare _full: boolean;
  declare reading: string;
  declare _cur: number;
  declare _goto: boolean;
  declare bracketColors: boolean;
  declare _brActive: number;
  declare showWhitespace: boolean;
  declare streamingCaret: boolean;
  declare motion: string;
  declare lineSelect: boolean;
  declare inspect: boolean;
  declare _sel: readonly [number, number] | null;
  declare _inspected: string;
  declare _occ: string;
  declare hoverProvider: WarCodeViewHoverProvider | undefined;
  declare compareTo: string | null | undefined;
  declare diffLayout: 'inline' | 'split';
  declare diffIgnore: string;
  declare diffContext: number;
  declare formatDiff: boolean;
  declare _diffOpen: ReadonlySet<number>;
  declare theme: string;
  declare density: string;
  declare variant: string;
  declare fontSize: string;
  declare schema: SchemaDef | undefined;
  declare overlays: readonly TokenOverlay[];
  declare virtualize: number;
  declare maxLineLength: number;
  declare maxLines: number;
  declare noShortcuts: boolean;
  declare showCount: boolean;
  declare hydrated: boolean;
  declare _child: string;
  declare _collapsed: boolean;
  declare _findOpen: boolean;
  declare _query: string;
  declare _matchIndex: number;
  declare _expanded: ReadonlySet<number>;
  declare _vStart: number;
  declare _vEnd: number;
  declare _hover: { text: string; line: number } | null;
  declare _streamStatus: '' | 'error' | 'aborted';
  declare _problemsOpen: boolean;
  declare _copied: boolean;
  declare _rev: number;

  private readonly live = new LiveRegionController(this);
  private langDef: LanguageDefinition = resolveLanguage('text');
  private rawLines: string[] = [];
  private visible = '';
  private tokenCache: LineTokens = { lines: [], states: [''] };
  private lineKey = '';
  private highlighted: Set<number> = new Set();
  private auto: CodeDiagnostic[] = [];
  private merged: CodeDiagnostic[] = [];
  private byLine = new Map<number, CodeDiagnostic[]>();
  private status: WarCodeViewStatus = 'unchecked';
  private formatResult: WarCodeViewFormatDetail = {
    formatted: false,
    ok: true,
  };
  private truncatedFrom = 0;
  private buffer = '';
  private frame: ReturnType<typeof setTimeout> | undefined;
  private validateTimer: ReturnType<typeof setTimeout> | undefined;
  private validateRun = 0;
  private abort: AbortController | undefined;
  private current = -1;
  private copyTimer: ReturnType<typeof setTimeout> | undefined;
  private lastDiagKey = '';

  constructor() {
    super();
    this.code = '';
    this.language = 'text';
    this.dialect = '';
    this.lineNumbers = false;
    this.wrap = false;
    this.label = '';
    this.languageLabel = '';
    this.noHeader = false;
    this.noCopy = false;
    this.formatToggle = false;
    this.formatted = false;
    this.copySource = 'visible';
    this.streaming = false;
    this.maxHeight = '';
    this.height = '';
    this.maxLength = 500_000;
    this.locale = '';
    this.diagnostics = [];
    this.noBuiltinChecks = false;
    this.validateOnChange = true;
    this.validateDelay = 150;
    this.dedent = false;
    this.trimBlankLines = false;
    this.tabSize = 4;
    this.placeholder = '';
    this.inline = false;
    this.fileName = '';
    this.caption = '';
    this.downloadable = false;
    this.downloadName = '';
    this.explainable = false;
    this.actions = [];
    this.startLine = 1;
    this.collapseAfter = 0;
    this.follow = false;
    this.searchable = false;
    this.searchTerms = [];
    this.highlightTerm = '';
    this.annotations = [];
    this.diffLayout = 'inline';
    this.diffIgnore = '';
    this.diffContext = 0;
    this.lineWidgets = [];
    this.inlayHints = [];
    this.showInlayHints = true;
    this.announceInlayHints = false;
    this.occurrenceHighlight = false;
    this.callouts = [];
    this.embeddedLanguages = [];
    this.embeddedSql = false;
    this.stripPrompts = false;
    this.worker = 'off';
    this.workerUrl = '';
    this.workerThreshold = 200_000;
    this.elideAt = 0;
    this.folding = '';
    this.jsonPath = false;
    this.jsonPathSyntax = 'jsonpath';
    this.lineAnchorPrefix = 'L';
    this.gutterMarkers = [];
    this.expandable = false;
    this.minSeverity = '';
    this._folded = new Set();
    this._elideOpen = new Set();
    this._path = '';
    this._full = false;
    this.reading = 'continuous';
    this._cur = 1;
    this._goto = false;
    this.bracketColors = false;
    this._brActive = -1;
    this.showWhitespace = false;
    this.streamingCaret = false;
    this.motion = 'auto';
    this.lineSelect = false;
    this.inspect = false;
    this._sel = null;
    this._inspected = '';
    this._occ = '';
    this.formatDiff = false;
    this._diffOpen = new Set();
    this.theme = '';
    this.density = '';
    this.variant = '';
    this.fontSize = '';
    this.overlays = [];
    this.virtualize = 5000;
    this.maxLineLength = 10_000;
    this.maxLines = 0;
    this.noShortcuts = false;
    this.showCount = false;
    this.hydrated = false;
    this._child = '';
    this._collapsed = true;
    this._findOpen = false;
    this._query = '';
    this._matchIndex = -1;
    this._expanded = new Set();
    this._vStart = 0;
    this._vEnd = 200;
    this._hover = null;
    this._streamStatus = '';
    this._problemsOpen = false;
    this._copied = false;
    this._rev = 0;
  }

  private get msg(): WarCodeViewMessages {
    return codeViewMessages(
      this.locale || this.ownerDocument.documentElement.lang || 'en',
    );
  }

  // ---- public API -------------------------------------------------------------------------

  /** Text currently shown (formatted or original, truncated to `max-length`). */
  get visibleText(): string {
    return this.visible;
  }

  get lineCount(): number {
    return this.rawLines.length;
  }

  /** Merged host, built-in and validator diagnostics for the visible text. */
  get allDiagnostics(): readonly CodeDiagnostic[] {
    return this.merged;
  }

  get validationStatus(): WarCodeViewStatus {
    return this.status;
  }

  /** Tokens per line of the visible text. */
  getTokens(): readonly (readonly CodeToken[])[] {
    return getTokens(getCodeViewHost(this));
  }

  /** Appends streamed text; rendering is batched per frame (CODEV-A18-F01, A18-F05). */
  append(text: string): void {
    return applyStreamChunk(getCodeViewHost(this), text);
  }

  /** Renders buffered text now. */
  flush(): void {
    return applyStreamFlush(getCodeViewHost(this));
  }

  /** Ends the stream; formatting and validation run now (CODEV-A18-F08). */
  endStream(options: { status?: 'complete' | 'error' | 'aborted' } = {}): void {
    return closeStream(getCodeViewHost(this), options);
  }

  private noAutoFormat = false;
  private streamAbort: AbortController | undefined;

  /**
   * Reads a stream of text (async iterable or ReadableStream of strings or bytes) into the viewer
   * (CODEV-A18-F10). Resolves with how the stream ended; failures never throw.
   */
  async streamFrom(
    source:
      AsyncIterable<string | Uint8Array> | ReadableStream<string | Uint8Array>,
    options: { signal?: AbortSignal; reset?: boolean } = {},
  ): Promise<'complete' | 'error' | 'aborted'> {
    return loadStream(getCodeViewHost(this), source, options);
  }

  /** Stops a stream started with `streamFrom`; the text so far stays and is marked as incomplete. */
  stopStream(): void {
    return applyStreamStop(getCodeViewHost(this));
  }

  private pendingStreamEnd: WarCodeViewStreamEndDetail['status'] | undefined;

  /** Copies the text chosen by `copy-source` to the clipboard. Resolves `false` when blocked or failed. */
  async copy(
    options: { lines?: readonly [number, number] } = {},
  ): Promise<boolean> {
    return handleCopy(getCodeViewHost(this), options);
  }

  /**
   * Markup for the clipboard: every text is escaped and the colours are read from the rendered
   * tokens, so the theme in use is what gets pasted. The markup is a string for the clipboard and is
   * never parsed into the page (CODEV-A15-F11).
   */
  highlightedHtml(): string {
    return getHighlightedHtml(getCodeViewHost(this));
  }

  /** The shown lines from `a` to `b` (1-based, inclusive), joined with line feeds. */
  private linesText([a, b]: readonly [number, number]): string {
    const lo = Math.max(1, Math.min(a, b));
    const hi = Math.min(this.rawLines.length, Math.max(a, b));
    return stripInvisible(this.rawLines.slice(lo - 1, hi).join('\n'));
  }

  /** Selected line range (1-based), or null; set by clicking line numbers with `line-select`. */
  get selectedLines(): readonly [number, number] | null {
    return this._sel;
  }

  /** Copies the lines selected in the gutter. */
  copySelectedLines(): Promise<boolean> {
    return handleCopySelectedLines(getCodeViewHost(this));
  }

  /**
   * Draws the visible code to a PNG with the current theme and copies it (or downloads it when the
   * clipboard cannot take images). The drawing module loads on first use; nothing is requested from the network.
   */
  async copyImage(
    options: { padding?: number; scale?: number; download?: boolean } = {},
  ): Promise<'copied' | 'downloaded' | 'unavailable'> {
    return handleCopyImage(getCodeViewHost(this), options);
  }

  /** Text that `copy()` would write for a source; hidden and bidirectional characters are never copied. */
  copyText(source: WarCodeViewCopySource = this.copySource): string {
    return handleCopyText(getCodeViewHost(this), source);
  }

  /** Offers the visible text as a file; returns the file name used (CODEV-A15-F09). */
  download(): string | null {
    return handleDownload(getCodeViewHost(this));
  }

  /** Replaces the text. */
  setCode(text: string): void {
    return setCode(getCodeViewHost(this), text);
  }

  /** Empties the viewer. */
  clear(): void {
    return applyEmptyCode(getCodeViewHost(this));
  }

  /** The text that is shown (after dedent, formatting and truncation). */
  getText(): string {
    return getText(getCodeViewHost(this));
  }

  getLines(): readonly string[] {
    return getLines(getCodeViewHost(this));
  }

  /** A shown line (1-based) or `undefined`. */
  getLine(n: number): string | undefined {
    return getLine(getCodeViewHost(this), n);
  }

  // ---- search, navigation (CODEV-A23, A16-F11) ----------------------------------------------

  private findOpts: codeView.SearchOptions = {};
  private hits: codeView.SearchMatch[] = [];
  private searchErr: 'invalid' | 'slow' | undefined;
  private searchSource: 'api' | 'ui' = 'api';
  private searchPending = false;

  /** Why the last search found nothing: `invalid` pattern or `slow` (time budget). */
  get searchError(): 'invalid' | 'slow' | undefined {
    return this.searchErr;
  }

  /** Coalesces state changes into one `war-code-view-search-change` event (CODEV-A23-F09). */
  private emitSearchResult(source: 'api' | 'ui'): void {
    return emitSearchResult(getCodeViewHost(this), source);
  }
  private marks = new Map<
    number,
    { start: number; end: number; kind: 'hit' | 'term' | 'xhl' | 'occ' }[]
  >();

  get matchCount(): number {
    return this.hits.length;
  }

  /** 1-based index of the current match, 0 when there is none. */
  get currentMatch(): number {
    return this.hits.length ? this._matchIndex + 1 : 0;
  }

  /** Highlights every match of `query`; returns how many were found. */
  find(query: string, options: codeView.SearchOptions = {}): number {
    return applyFindQuery(getCodeViewHost(this), query, options);
  }

  findNext(): boolean {
    return applyFindNext(getCodeViewHost(this));
  }

  findPrevious(): boolean {
    return applyFindPrevious(getCodeViewHost(this));
  }

  clearFind(): void {
    return applyFindClear(getCodeViewHost(this));
  }

  openFind(): void {
    return openFind(getCodeViewHost(this));
  }

  closeFind(): void {
    return closeFind(getCodeViewHost(this));
  }

  private async applyMatchReveal(): Promise<void> {
    return applyMatchReveal(getCodeViewHost(this));
  }

  private updateMarks(): void {
    return updateMarks(getCodeViewHost(this));
  }

  private revealed = new Set<number>();
  private revealTimer: ReturnType<typeof setTimeout> | undefined;
  private rowH = 0;

  /** Scrolls a shown line (1-based) into view; with a virtualized list the line is rendered first. */
  async scrollToLine(n: number): Promise<boolean> {
    return applyScrollToLine(getCodeViewHost(this), n);
  }

  /** Highlights lines `from` to `to` for a moment and scrolls to the first (CODEV-A16-F11). */
  async revealRange(from: number, to: number = from): Promise<boolean> {
    return applyRangeReveal(getCodeViewHost(this), from, to);
  }

  private get virtualActive(): boolean {
    return (
      !this.wrap &&
      !this.diffRows &&
      this.virtualize > 0 &&
      this.rawLines.length > this.virtualize
    );
  }

  /** Moves to a problem (0-based) and announces it. */
  goToDiagnostic(index: number): boolean {
    return applyDiagnosticJump(getCodeViewHost(this), index);
  }

  nextProblem(): boolean {
    return applyNextProblem(getCodeViewHost(this));
  }

  previousProblem(): boolean {
    return applyPreviousProblem(getCodeViewHost(this));
  }

  /** Runs the built-in checks and the validator now. */
  async revalidate(): Promise<void> {
    return applyRevalidation(getCodeViewHost(this));
  }

  protected override willUpdate(changed: PropertyValues): void {
    return applyUpdateChanges(getCodeViewHost(this), changed);
  }

  // ---------------------------------------------------------------- folding (A16-F09, A09-F08)
  private foldKey = '';
  private foldCache: codeView.FoldRange[] = [];

  /** Foldable ranges for the current text and `folding` mode. */
  foldRanges(): readonly codeView.FoldRange[] {
    return toggleRanges(getCodeViewHost(this));
  }

  /** Folds the range that starts at a 1-based line, or a `{start, end}` range. Returns false when there is none. */
  fold(range: number | { start: number }): boolean {
    return applyFold(getCodeViewHost(this), range);
  }

  unfold(start: number): boolean {
    return applyUnfold(getCodeViewHost(this), start);
  }

  /** Folds every range, or only those nested at most `level` deep (1 = outermost). */
  foldAll(level = Infinity): void {
    return applyFoldAll(getCodeViewHost(this), level);
  }

  unfoldAll(): void {
    return applyUnfoldAll(getCodeViewHost(this));
  }

  /** Path of the JSON value at a 1-based line and column, or `null`. */
  pathAt(line: number, column: number): string | null {
    return getPathAt(getCodeViewHost(this), line, column);
  }

  /** Anchor text for a line, for example `L12`. The component never changes the page URL. */
  lineAnchor(line: number): string {
    return getLineAnchor(getCodeViewHost(this), line);
  }

  /** Parses `#L12`, `L12` or `#L12-L14` into a line range, or `null`. */
  parseLineAnchor(hash: string): readonly [number, number] | null {
    return parseLineAnchor(getCodeViewHost(this), hash);
  }

  /** Opens the code at full size in a modal dialog; focus returns to the trigger on close. */
  expand(): void {
    return applyExpand(getCodeViewHost(this));
  }

  collapse(): void {
    return applyCollapse(getCodeViewHost(this));
  }

  private expandTrigger: HTMLElement | null = null;

  private autoDef: LanguageDefinition = resolveLanguage('text');
  private detectedFor: string | undefined;
  private appliedTheme: string[] = [];
  private diffRows: DiffLine[] | undefined;
  private fmtDiffInfo: { original: string; unchanged: boolean } | null = null;
  private hunkAt = -1;

  /** Shows the original against the formatted text with a token check; false when SQL formatting is not available. */
  showFormatDiff(): boolean {
    return applyFormatDiff(getCodeViewHost(this));
  }

  /** Whether the last format diff changed only spacing and letter case; `null` outside the format diff. */
  get formatDiffTokensUnchanged(): boolean | null {
    return this.fmtDiffInfo ? this.fmtDiffInfo.unchanged : null;
  }

  /** Counts of added and removed lines when a comparison is shown. */
  get diffSummary(): { added: number; removed: number } | null {
    if (!this.diffRows) return null;
    return {
      added: this.diffRows.filter((r) => r.kind === 'added').length,
      removed: this.diffRows.filter((r) => r.kind === 'removed').length,
    };
  }

  /** 1-based index of the change last visited, 0 before any navigation. */
  get currentChange(): number {
    return this.hunkAt + 1;
  }

  /** Moves to the next change (wraps); expands a collapsed run that hides it. */
  nextChange(): boolean {
    return applyNextChange(getCodeViewHost(this));
  }

  previousChange(): boolean {
    return applyPreviousChange(getCodeViewHost(this));
  }
  private hiddenLines = 0;
  private lineStarts: number[] = [];
  private pinned = true;
  private parsedMarks = new Map<number, string>();
  private annByLine = new Map<
    number,
    { start: number; end: number; message: string; kind: string }[]
  >();
  private annList: { line: number; message: string }[] = [];

  private lastValidated = '\u0000';

  // ---------------------------------------------------------------- worker tokenization (A20-F04)
  private workerRun = 0;
  private workerInstance: codeView.WorkerLike | null = null;

  private hiddenProblems = 0;
  private checkedOnce = false;
  private validateRunning = false;

  /** Runs the built-in checks and the validator hook now instead of after the delay. */
  validateNow(): Promise<void> {
    return handleValidationNow(getCodeViewHost(this));
  }

  private brKey = '';
  private brMap = new Map<
    string,
    { depth: number; invalid: boolean; id: number }
  >();

  /** Pairs brackets across the whole text; strings and comments are not punctuation tokens, so they are ignored (CODEV-A03-F15). */
  private getBracketPairs(): Map<
    string,
    { depth: number; invalid: boolean; id: number }
  > {
    return getBrackets(getCodeViewHost(this));
  }

  private embKey = '';
  private embCache: TokenOverlay[] = [];
  private getEmbeddedOverlays(): TokenOverlay[] {
    const key = `${this._rev}|${this.langDef.id}|${this.visible.length}|${this.embeddedSql}|${this.dialect}`;
    if (key !== this.embKey) {
      this.embKey = key;
      try {
        const host = this.langDef.id;
        this.embCache = [
          ...(this.embeddedLanguages?.length
            ? codeView.embeddedOverlays(
                this.visible,
                { language: host, dialect: this.dialect },
                this.embeddedLanguages,
              )
            : []),
          ...(this.embeddedSql && (host === 'csharp' || host === 'python')
            ? codeView.embeddedSqlOverlays(
                this.visible,
                host,
                this.dialect ? { dialect: this.dialect } : {},
              )
            : []),
        ];
      } catch (error) {
        this.embCache = [];
        this.emit('code-view-render-error', { source: 'embedded', error });
      }
    }
    return this.embCache;
  }

  private schemaKey = '';
  private schemaCache: TokenOverlay[] = [];

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated && this.rawLines.length === 0) this.requestUpdate();
    getChildSource(getCodeViewHost(this));
    this.childObserver = new MutationObserver(() =>
      getChildSource(getCodeViewHost(this)),
    );
    this.childObserver.observe(this, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  }

  private childObserver: MutationObserver | undefined;

  protected override firstUpdated(): void {
    this.hydrated = true;
  }

  protected override updated(changed: PropertyValues): void {
    const scroller = this.renderRoot.querySelector<HTMLElement>('.scroller');
    if (scroller) {
      const first = this.renderRoot.querySelector<HTMLElement>('.line');
      if (first && first.offsetHeight > 0) this.rowH = first.offsetHeight;
      const top = this.renderRoot.querySelector<HTMLElement>('.vtop');
      const bottom = this.renderRoot.querySelector<HTMLElement>('.vbottom');
      const row = getRowHeight(getCodeViewHost(this));
      if (top) top.style.blockSize = `${this._vStart * row}px`;
      if (bottom)
        bottom.style.blockSize = `${Math.max(0, this.rawLines.length - this._vEnd) * row}px`;
      syncOverflow(getCodeViewHost(this), scroller);
      if (this.follow && this.pinned && changed.has('_rev'))
        scroller.scrollTop = scroller.scrollHeight;
    }
    if (changed.has('streaming') && !this.streaming && this.pendingStreamEnd) {
      const status = this.pendingStreamEnd;
      this.pendingStreamEnd = undefined;
      this.emit<WarCodeViewStreamEndDetail>('code-view-stream-end', {
        status,
        lines: this.rawLines.length,
        length: this.visible.length,
      });
      this.live.announce(
        formatCodeView(
          status === 'complete' ? this.msg.streamEnded : this.msg.streamFailed,
          {
            n: this.rawLines.length,
          },
        ),
      );
      applyValidationSchedule(getCodeViewHost(this));
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.childObserver?.disconnect();
    clearTimeout(this.revealTimer);
    this.streamAbort?.abort();
    clearTimeout(this.frame);
    clearTimeout(this.validateTimer);
    clearTimeout(this.copyTimer);
    this.abort?.abort();
    this.workerRun++;
    this.workerInstance?.terminate();
    this.workerInstance = null;
    // Release the per-document memory; a reconnect rebuilds it (CODEV-A20-F07).
    this.tokenCache = { lines: [], states: [''] };
    this.rawLines = [];
    this.lineStarts = [];
    this.visible = '';
    this.foldKey = '';
    this.embKey = '';
  }

  /** Wraps spaces and tabs in spans drawn by CSS; the characters themselves stay in the text (CODEV-A01-F14). */
  private getWhitespaceMarks(
    value: string,
  ): (string | TemplateResult)[] | string {
    return getWhitespace(getCodeViewHost(this), value);
  }

  private renderTextParts(value: string): (string | TemplateResult)[] | string {
    return renderText(getCodeViewHost(this), value);
  }

  /** Moves focus to a shown line (1-based); the position survives a change of reading mode. */
  focusLine(n: number): boolean {
    return focusLine(getCodeViewHost(this), n);
  }

  /** Highlights every occurrence of an identifier (by name); `null` clears it (CODEV-A22-F09). */
  highlightOccurrences(name: string | null): number {
    return applyOccurrenceHighlight(getCodeViewHost(this), name);
  }

  /** Statement-level explain hook (CODEV-A22-F06): asks the host to explain one statement. */
  explainStatement(index = 0): boolean {
    return getExplainStatement(getCodeViewHost(this), index);
  }

  private get collapsible(): boolean {
    return this.collapseAfter > 0 && this.rawLines.length > this.collapseAfter;
  }

  protected override render(): TemplateResult {
    return renderCodeViewTemplate(getCodeViewHost(this));
  }
}

/**
 * Registers `<war-code-view>`; a second definition from another bundle is skipped with a warning
 * that names both versions, instead of throwing (CODEV-A19-F12). Pass a scoped registry to let
 * two versions live in different shadow roots.
 */
export function registerWarCodeView(
  registry:
    | Pick<CustomElementRegistry, 'get' | 'define'>
    | undefined = globalThis.customElements,
  ctor: CustomElementConstructor = WarCodeView,
): { defined: boolean; skipped: boolean } {
  if (!registry) return { defined: false, skipped: false };
  const existing = registry.get('war-code-view');
  if (existing && existing !== ctor) {
    const v = (c: unknown): string =>
      String((c as { version?: string }).version ?? 'unknown');
    console.warn(
      `war-code-view is already defined (version ${v(existing)}); skipping the definition of version ${v(ctor)}.`,
    );
    return { defined: false, skipped: true };
  }
  if (!existing) registry.define('war-code-view', ctor);
  return { defined: !existing, skipped: false };
}

registerWarCodeView();

declare global {
  interface HTMLElementTagNameMap {
    'war-code-view': WarCodeView;
  }
}
