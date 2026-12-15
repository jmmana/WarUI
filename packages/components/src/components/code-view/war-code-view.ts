import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import * as codeView from '@warlockcode/warui-core/code-view';
type CodeDiagnostic = codeView.CodeDiagnostic;
type CodeToken = codeView.CodeToken;
type FormatSqlOptions = codeView.FormatSqlOptions;
type LanguageDefinition = codeView.LanguageDefinition;
type LineRange = codeView.LineRange;
type LineTokens = codeView.LineTokens;
import { WarElement } from '../../base/war-element.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import {
  codeViewMessages,
  countText,
  formatCodeView,
  type WarCodeViewMessages,
} from './code-view-messages.js';
import { codeViewStyles } from './code-view-styles.js';

const {
  tokenizeLines,
  resolveLanguage,
  splitLines,
  sanitizeTokens,
  normalizeDiagnostics,
  summarizeDiagnostics,
  parseLineRanges,
  tryFormatSql,
  validate,
  dedent,
  trimBlankLines,
  diffLines,
  findMatches,
  searchLines,
  toMarkdownFence,
  detectLanguage,
  classifyWithSchema,
  stripInvisible,
  applyOverlays,
} = codeView;

type DiffLine = codeView.DiffLine;
type SchemaDef = codeView.SchemaDef;
type TokenOverlay = codeView.TokenOverlay;

export type WarCodeViewCopySourceExtra = 'markdown';

export type WarCodeViewEmbeddedRule = codeView.EmbeddedRule;
export type WarCodeViewWorkerLike = codeView.WorkerLike;

export interface WarCodeViewLineWidget {
  /** 1-based line the widget sits under. */
  line: number;
  /** Text, or a node created by the host. Never parsed as HTML. */
  content: string | Node;
}
export interface WarCodeViewInlayHint {
  line: number;
  /** 1-based column the hint is drawn before. */
  column: number;
  label: string;
}
export interface WarCodeViewCallout {
  line: number;
  label: string;
}

export interface WarCodeViewAnnotation {
  /** 1-based line. */
  line: number;
  /** 1-based first column; the whole line when omitted. */
  column?: number;
  /** Exclusive end column. */
  endColumn?: number;
  /** Text shown on hover and read by assistive technology. Always rendered as text. */
  message: string;
  kind?: 'info' | 'note' | 'warning' | 'deprecated';
}
export interface WarCodeViewTokenInfo {
  text: string;
  category: string;
  line: number;
  column: number;
}
export type WarCodeViewHoverProvider = (
  info: WarCodeViewTokenInfo,
) => string | null | undefined;
export interface WarCodeViewGutterMarker {
  line: number;
  /** Short text or glyph drawn in the gutter. */
  icon: string;
  /** Text alternative announced by assistive technology. */
  label: string;
}
export interface WarCodeViewAction {
  id: string;
  label: string;
  disabled?: boolean;
}
export type WarCodeViewLineMarks =
  | string
  | Partial<
      Record<
        'focus' | 'added' | 'removed' | 'warning',
        string | number | readonly number[]
      >
    >;

const brandThemes = new Map<string, Record<string, string>>();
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

export type WarCodeViewCopySource =
  'visible' | 'raw' | 'formatted' | 'markdown' | 'before' | 'after' | 'html' | 'image';
export type WarCodeViewStatus = 'unchecked' | 'checking' | 'valid' | 'issues';

export interface WarCodeViewHighlightContext {
  language: string;
  dialect: string;
}
/** Pluggable tokenizer: return tokens for the whole text, or `null` to use the built-in one. */
export type WarCodeViewHighlighter = (
  text: string,
  context: WarCodeViewHighlightContext,
) => readonly Partial<CodeToken>[] | null | undefined;

export interface WarCodeViewValidatorContext extends WarCodeViewHighlightContext {
  /** Problems already found by the built-in checks. */
  diagnostics: readonly CodeDiagnostic[];
  signal: AbortSignal;
}
/** Pluggable deep validator: server dry run, schema checks, sqlguardllm verdicts. */
export type WarCodeViewValidator = (
  text: string,
  context: WarCodeViewValidatorContext,
) =>
  | readonly Partial<CodeDiagnostic>[]
  | { diagnostics: readonly Partial<CodeDiagnostic>[] }
  | null
  | undefined
  | Promise<
      | readonly Partial<CodeDiagnostic>[]
      | { diagnostics: readonly Partial<CodeDiagnostic>[] }
      | null
      | undefined
    >;

export interface WarCodeViewCopyDetail {
  text: string;
  source: WarCodeViewCopySource;
}
export interface WarCodeViewFormatDetail {
  formatted: boolean;
  ok: boolean;
  reason?: string;
}
export interface WarCodeViewDiagnosticsDetail {
  diagnostics: CodeDiagnostic[];
  errors: number;
  warnings: number;
  infos: number;
  status: WarCodeViewStatus;
}
export interface WarCodeViewStreamEndDetail {
  status: 'complete' | 'error' | 'aborted';
  lines: number;
  length: number;
}

interface Seg {
  text: string;
  cat: string;
  /** Offset of the segment in its line. */
  start: number;
  mods?: readonly string[];
  br?: { depth: number; invalid: boolean; id: number };
  diag?: CodeDiagnostic;
  index?: number;
  mark?: string;
  ann?: { message: string; kind: string };
}

const occurrenceCategory = /^(identifier|qualifier)/;
const occurrenceKey = (text: string): string =>
  text.replace(/^["`[]|["`\]]$/g, '').toLowerCase();

const rtlChars = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/;

const hostileChars =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁠-⁩؜﻿]/;
const hostileGlobal =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁠-⁩؜﻿]/g;
const cssLength =
  /^(?:none|auto|0|\d+(?:\.\d+)?(?:px|rem|em|vh|dvh|svh|vw|%|ch|lh))$/;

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
  static override styles = [WarElement.styles, codeViewStyles];
  static override properties = {
    code: { type: String },
    language: { type: String, reflect: true },
    dialect: { type: String, reflect: true },
    lineNumbers: { type: Boolean, attribute: 'line-numbers', reflect: true },
    wrap: { type: Boolean, reflect: true },
    highlightLines: { attribute: 'highlight-lines' },
    label: { type: String },
    languageLabel: { type: String, attribute: 'language-label' },
    noHeader: { type: Boolean, attribute: 'no-header', reflect: true },
    noCopy: { type: Boolean, attribute: 'no-copy', reflect: true },
    formatToggle: { type: Boolean, attribute: 'format-toggle', reflect: true },
    formatted: { type: Boolean, reflect: true },
    formatOptions: { attribute: false },
    copySource: { type: String, attribute: 'copy-source' },
    streaming: { type: Boolean, reflect: true },
    maxHeight: { type: String, attribute: 'max-height' },
    height: { type: String },
    maxLength: { type: Number, attribute: 'max-length' },
    locale: { type: String },
    highlighter: { attribute: false },
    validator: { attribute: false },
    diagnostics: { attribute: false },
    noBuiltinChecks: {
      type: Boolean,
      attribute: 'no-builtin-checks',
      reflect: true,
    },
    validateOnChange: { type: Boolean, attribute: 'validate-on-change' },
    validateDelay: { type: Number, attribute: 'validate-delay' },
    dedent: { type: Boolean },
    trimBlankLines: { type: Boolean, attribute: 'trim-blank-lines' },
    tabSize: { type: Number, attribute: 'tab-size' },
    placeholder: { type: String },
    inline: { type: Boolean, reflect: true },
    fileName: { type: String, attribute: 'file-name' },
    caption: { type: String },
    copyTransform: { attribute: false },
    downloadable: { type: Boolean, reflect: true },
    downloadName: { type: String, attribute: 'download-name' },
    explainable: { type: Boolean, reflect: true },
    actions: { attribute: false },
    startLine: { type: Number, attribute: 'start-line' },
    lineMarks: { attribute: false },
    collapseAfter: { type: Number, attribute: 'collapse-after' },
    follow: { type: Boolean, reflect: true },
    searchable: { type: Boolean, reflect: true },
    searchTerms: { attribute: false },
    highlightTerm: { type: String, attribute: 'highlight-term' },
    annotations: { attribute: false },
    lineWidgets: { attribute: false },
    inlayHints: { attribute: false },
    showInlayHints: { type: Boolean, attribute: 'show-inlay-hints' },
    announceInlayHints: { type: Boolean, attribute: 'announce-inlay-hints' },
    occurrenceHighlight: { type: Boolean, attribute: 'occurrence-highlight' },
    callouts: { attribute: false },
    embeddedLanguages: { attribute: false },
    embeddedSql: { type: Boolean, attribute: 'embedded-sql', reflect: true },
    stripPrompts: { type: Boolean, attribute: 'strip-prompts' },
    worker: { type: String, reflect: true },
    workerUrl: { type: String, attribute: 'worker-url' },
    workerThreshold: { type: Number, attribute: 'worker-threshold' },
    workerFactory: { attribute: false },
    elideAt: { type: Number, attribute: 'elide-at' },
    folding: { type: String, reflect: true },
    jsonPath: { type: Boolean, attribute: 'json-path' },
    jsonPathSyntax: { type: String, attribute: 'json-path-syntax' },
    lineAnchorPrefix: { type: String, attribute: 'line-anchor-prefix' },
    gutterMarkers: { attribute: false },
    expandable: { type: Boolean, reflect: true },
    minSeverity: { type: String, attribute: 'min-severity', reflect: true },
    diagnosticActions: { attribute: false },
    _folded: { state: true },
    _elideOpen: { state: true },
    _path: { state: true },
    _full: { state: true },
    reading: { type: String, reflect: true },
    _cur: { state: true },
    _goto: { state: true },
    bracketColors: {
      type: Boolean,
      attribute: 'bracket-colors',
      reflect: true,
    },
    _brActive: { state: true },
    showWhitespace: {
      type: Boolean,
      attribute: 'show-whitespace',
      reflect: true,
    },
    streamingCaret: { type: Boolean, attribute: 'streaming-caret' },
    motion: { type: String },
    lineSelect: { type: Boolean, attribute: 'line-select' },
    inspect: { type: Boolean, reflect: true },
    _sel: { state: true },
    _inspected: { state: true },
    _occ: { state: true },
    hoverProvider: { attribute: false },
    compareTo: { attribute: false },
    diffLayout: { type: String, attribute: 'diff-layout', reflect: true },
    diffIgnore: { type: String, attribute: 'diff-ignore' },
    diffContext: { type: Number, attribute: 'diff-context' },
    formatDiff: { type: Boolean, attribute: 'format-diff', reflect: true },
    _diffOpen: { state: true },
    theme: { type: String, reflect: true },
    density: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    fontSize: { type: String, attribute: 'font-size' },
    schema: { attribute: false },
    overlays: { attribute: false },
    virtualize: { type: Number },
    maxLineLength: { type: Number, attribute: 'max-line-length' },
    maxLines: { type: Number, attribute: 'max-lines' },
    noShortcuts: { type: Boolean, attribute: 'no-shortcuts' },
    showCount: { type: Boolean, attribute: 'show-count' },
    hydrated: { type: Boolean, reflect: true },
    _child: { state: true },
    _collapsed: { state: true },
    _findOpen: { state: true },
    _query: { state: true },
    _matchIndex: { state: true },
    _expanded: { state: true },
    _vStart: { state: true },
    _vEnd: { state: true },
    _hover: { state: true },
    _streamStatus: { state: true },
    _problemsOpen: { state: true },
    _copied: { state: true },
    _rev: { state: true },
  };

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
    | ((d: CodeDiagnostic) => readonly WarCodeViewAction[])
    | undefined;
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
    return this.tokenCache.lines;
  }

  /** Appends streamed text; rendering is batched per frame (CODEV-A18-F01, A18-F05). */
  append(text: string): void {
    if (!text) return;
    this._streamStatus = '';
    this.noAutoFormat = false;
    this.streaming = true;
    this.buffer += String(text);
    if (this.frame === undefined)
      this.frame = setTimeout(() => this.flushStream(), 16);
  }

  /** Renders buffered text now. */
  flush(): void {
    this.flushStream();
  }

  /** Ends the stream; formatting and validation run now (CODEV-A18-F08). */
  endStream(options: { status?: 'complete' | 'error' | 'aborted' } = {}): void {
    this.flushStream();
    const status = options.status ?? 'complete';
    this.noAutoFormat = status !== 'complete';
    this._streamStatus = status === 'complete' ? '' : status;
    this.streaming = false;
    this.pendingStreamEnd = status;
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
    if (options.reset !== false) this.code = '';
    this.streamAbort?.abort();
    const abort = new AbortController();
    this.streamAbort = abort;
    options.signal?.addEventListener('abort', () => abort.abort());
    const decoder = new TextDecoder();
    const push = (chunk: string | Uint8Array): void =>
      this.append(
        typeof chunk === 'string'
          ? chunk
          : decoder.decode(chunk, { stream: true }),
      );
    this._streamStatus = '';
    this.streaming = true;
    let status: 'complete' | 'error' | 'aborted' = 'complete';
    try {
      if ('getReader' in source) {
        const reader = source.getReader();
        for (;;) {
          if (abort.signal.aborted) {
            await reader.cancel();
            status = 'aborted';
            break;
          }
          const { done, value } = await reader.read();
          if (done) break;
          push(value);
        }
      } else {
        for await (const chunk of source) {
          if (abort.signal.aborted) {
            status = 'aborted';
            break;
          }
          push(chunk);
        }
      }
    } catch (error) {
      status = 'error';
      this.emit('code-view-render-error', { source: 'stream', error });
    }
    if (this.streamAbort === abort) this.streamAbort = undefined;
    this.endStream({ status });
    return status;
  }

  /** Stops a stream started with `streamFrom`; the text so far stays and is marked as incomplete. */
  stopStream(): void {
    this.streamAbort?.abort();
  }

  private pendingStreamEnd: WarCodeViewStreamEndDetail['status'] | undefined;

  private flushStream(): void {
    if (this.frame !== undefined) clearTimeout(this.frame);
    this.frame = undefined;
    if (this.buffer) {
      this.code += this.buffer;
      this.buffer = '';
    }
  }

  /** Copies the text chosen by `copy-source` to the clipboard. Resolves `false` when blocked or failed. */
  async copy(
    options: { lines?: readonly [number, number] } = {},
  ): Promise<boolean> {
    const source = this.copySource;
    if (source === 'image' && !options.lines) {
      const r = await this.copyImage();
      return r !== 'unavailable';
    }
    let text = options.lines
      ? this.linesText(options.lines)
      : this.copyText(source);
    if (this.copyTransform) {
      try {
        text = String(this.copyTransform(text, source));
      } catch (error) {
        this.emit('code-view-render-error', { source: 'copyTransform', error });
      }
    }
    if (
      !this.emit<WarCodeViewCopyDetail>(
        'code-view-copy',
        { text, source },
        { cancelable: true },
      )
    )
      return false;
    let ok = false;
    try {
      const win = this.ownerDocument.defaultView;
      const Item = (win as unknown as { ClipboardItem?: typeof ClipboardItem })
        ?.ClipboardItem;
      if (source === 'html' && Item && win?.navigator.clipboard.write) {
        await win.navigator.clipboard.write([
          new Item({
            'text/html': new Blob([this.highlightedHtml()], {
              type: 'text/html',
            }),
            'text/plain': new Blob([text], { type: 'text/plain' }),
          }),
        ]);
      } else await win?.navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = false;
    }
    this._copied = ok;
    this.live.announce(ok ? this.msg.copied : this.msg.copyFailed);
    clearTimeout(this.copyTimer);
    if (ok) this.copyTimer = setTimeout(() => (this._copied = false), 2000);
    return ok;
  }

  /**
   * Markup for the clipboard: every text is escaped and the colours are read from the rendered
   * tokens, so the theme in use is what gets pasted. The markup is a string for the clipboard and is
   * never parsed into the page (CODEV-A15-F11).
   */
  highlightedHtml(): string {
    const esc = (t: string): string =>
      t
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    const win = this.ownerDocument.defaultView;
    const colors = new Map<string, string>();
    for (const el of this.renderRoot.querySelectorAll<HTMLElement>(
      '[class^="t-"]',
    )) {
      const cat = [...el.classList].find((c) => c.startsWith('t-'))?.slice(2);
      const color = win?.getComputedStyle(el).color;
      if (cat && color && !colors.has(cat)) colors.set(cat, color);
    }
    const body = this.rawLines
      .map((line, i) => {
        let at = 0;
        let out = '';
        for (const t of this.tokenCache.lines[i] ?? []) {
          if (t.start > at) out += esc(line.slice(at, t.start));
          const color = colors.get(t.category);
          const text = esc(line.slice(t.start, t.end));
          out += color ? `<font color="${esc(color)}">${text}</font>` : text;
          at = t.end;
        }
        return out + esc(line.slice(at));
      })
      .join('\n');
    return `<pre><code>${body}</code></pre>`;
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
    return this._sel ? this.copy({ lines: this._sel }) : Promise.resolve(false);
  }

  private onGutterClick(e: MouseEvent): void {
    const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(
      '.gutter',
    );
    const line = Number(el?.closest<HTMLElement>('.line')?.dataset['line']);
    if (!el || !Number.isFinite(line)) return;
    if (!this.lineSelect) {
      this.emit('code-view-line-click', {
        line,
        anchor: this.lineAnchor(line),
        shift: e.shiftKey,
      });
      return;
    }
    const anchor = this._sel ? this._sel[0] : line;
    const range: readonly [number, number] =
      e.shiftKey && this._sel
        ? [Math.min(anchor, line), Math.max(anchor, line)]
        : [line, line];
    this._sel = range;
    this.emit('code-view-line-click', {
      line,
      range,
      anchor: this.lineAnchor(line),
      shift: e.shiftKey,
    });
  }

  /**
   * Draws the visible code to a PNG with the current theme and copies it (or downloads it when the
   * clipboard cannot take images). The drawing module loads on first use; nothing is requested from the network.
   */
  async copyImage(
    options: { padding?: number; scale?: number; download?: boolean } = {},
  ): Promise<'copied' | 'downloaded' | 'unavailable'> {
    if (
      !this.emit('code-view-copy', { text: this.visible, source: 'image' }, { cancelable: true })
    )
      return 'unavailable';
    try {
      const mod = await import('./code-view-image.js');
      const lines = this.rawLines.map((text, i) => ({
        text,
        tokens: this.tokenCache.lines[i] ?? [],
      }));
      const r = await mod.exportCodeImage(this, lines, {
        ...options,
        lineNumbers: this.lineNumbers,
        startLine: Math.floor(Number(this.startLine)) || 1,
        fileName: `${this.downloadName || 'code'}.png`,
      });
      this.emit('code-view-copied', { source: 'image', result: r });
      return r;
    } catch (error) {
      this.emit('code-view-render-error', { source: 'image', error });
      return 'unavailable';
    }
  }

  /** Text that `copy()` would write for a source; hidden and bidirectional characters are never copied. */
  copyText(source: WarCodeViewCopySource = this.copySource): string {
    return stripInvisible(this.copyRaw(source));
  }

  private copyRaw(source: WarCodeViewCopySource): string {
    if (source === 'markdown')
      return toMarkdownFence(this.visible, this.langDef.id);
    if (source === 'after') return this.visible;
    if (source === 'before')
      return this.fmtDiffInfo?.original ?? this.compareTo ?? this.visible;
    if (source === 'raw') return this.code || this._child;
    if (source === 'formatted') {
      const r = tryFormatSql(this.code, this.sqlOptions());
      return r.ok ? r.text : this.code;
    }
    return this.stripPrompts && this.langDef.id === 'python'
      ? codeView.stripReplPrompts(this.visible)
      : this.visible;
  }

  /** Offers the visible text as a file; returns the file name used (CODEV-A15-F09). */
  download(): string | null {
    const ext = this.langDef.family === 'sql' ? 'sql' : 'txt';
    const base = (this.downloadName || this.fileName || 'code').replace(
      /[\\/:*?"<>|\u0000-\u001f]/g,
      '_',
    );
    const filename = /\.[A-Za-z0-9]{1,8}$/.test(base) ? base : `${base}.${ext}`;
    const text = this.copyText('visible');
    if (
      !this.emit('code-view-download', { filename, text }, { cancelable: true })
    )
      return null;
    try {
      const doc = this.ownerDocument;
      const url = URL.createObjectURL(
        new Blob([text], { type: 'text/plain;charset=utf-8' }),
      );
      const a = doc.createElement('a');
      a.href = url;
      a.download = filename;
      a.rel = 'noopener';
      doc.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      this.emit('code-view-render-error', { source: 'download', error });
    }
    return filename;
  }

  // ---- imperative API (CODEV-A01-F12) -----------------------------------------------------

  /** Replaces the text. */
  setCode(text: string): void {
    this.code = text;
  }

  /** Empties the viewer. */
  clear(): void {
    this.code = '';
    this._child = '';
  }

  /** The text that is shown (after dedent, formatting and truncation). */
  getText(): string {
    return this.visible;
  }

  getLines(): readonly string[] {
    return this.rawLines;
  }

  /** A shown line (1-based) or `undefined`. */
  getLine(n: number): string | undefined {
    return this.rawLines[Math.floor(n) - 1];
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
  private notifySearch(source: 'api' | 'ui'): void {
    this.searchSource = source;
    if (this.searchPending) return;
    this.searchPending = true;
    queueMicrotask(() => {
      this.searchPending = false;
      this.emit('code-view-search-change', {
        query: this._query,
        options: { ...this.findOpts },
        count: this.hits.length,
        current: this.currentMatch,
        source: this.searchSource,
        error: this.searchErr ?? null,
      });
    });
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
    this.findOpts = options;
    this._query = query;
    this._matchIndex = query ? 0 : -1;
    this.rebuildMarks();
    this.requestUpdate();
    this.notifySearch('api');
    if (this.hits.length) void this.revealMatch();
    return this.hits.length;
  }

  findNext(): boolean {
    return this.stepMatch(1);
  }

  findPrevious(): boolean {
    return this.stepMatch(-1);
  }

  clearFind(): void {
    this._query = '';
    this._matchIndex = -1;
    this.rebuildMarks();
    this.notifySearch('api');
  }

  openFind(): void {
    this._findOpen = true;
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLInputElement>('.find-input')?.focus(),
    );
  }

  closeFind(): void {
    this._findOpen = false;
    this.clearFind();
    this.live.announce(this.msg.findClose);
  }

  private stepMatch(delta: number): boolean {
    const n = this.hits.length;
    if (!n) return false;
    this._matchIndex = (((this._matchIndex + delta) % n) + n) % n;
    this.rebuildMarks();
    this.notifySearch('api');
    this.live.announce(
      formatCodeView(this.msg.matchPosition, {
        i: this._matchIndex + 1,
        n,
      }),
    );
    void this.revealMatch();
    return true;
  }

  private async revealMatch(): Promise<void> {
    const hit = this.hits[this._matchIndex];
    if (hit) await this.scrollToLine(hit.line);
  }

  private rebuildMarks(): void {
    const lines = this.rawLines;
    const outcome = this._query
      ? searchLines(lines, this._query, this.findOpts, this.tokenCache.lines)
      : { matches: [] as codeView.SearchMatch[], error: undefined };
    this.hits = outcome.matches;
    this.searchErr = outcome.error;
    if (this._matchIndex >= this.hits.length)
      this._matchIndex = this.hits.length ? 0 : -1;
    const marks = new Map<
      number,
      { start: number; end: number; kind: 'hit' | 'term' | 'xhl' | 'occ' }[]
    >();
    const add = (
      list: readonly codeView.SearchMatch[],
      kind: 'hit' | 'term' | 'xhl' | 'occ',
    ): void => {
      for (const m of list) {
        const arr = marks.get(m.line) ?? [];
        arr.push({ start: m.start, end: m.end, kind });
        marks.set(m.line, arr);
      }
    };
    for (const term of (this.searchTerms ?? []).slice(0, 50))
      add(findMatches(lines, String(term), { wholeWord: true }), 'term');
    if (this.highlightTerm)
      add(findMatches(lines, this.highlightTerm, { wholeWord: true }), 'xhl');
    if (this.occurrenceHighlight && this._occ) {
      const occ: codeView.SearchMatch[] = [];
      this.tokenCache.lines.forEach((toks, li) => {
        for (const t of toks)
          if (occurrenceCategory.test(t.category)) {
            const text = lines[li]?.slice(t.start, t.end) ?? '';
            if (occurrenceKey(text) === this._occ)
              occ.push({ line: li + 1, start: t.start, end: t.end });
          }
      });
      add(occ, 'occ');
    }
    add(this.hits, 'hit');
    this.marks = marks;
    this._rev++;
  }

  private revealed = new Set<number>();
  private revealTimer: ReturnType<typeof setTimeout> | undefined;
  private rowH = 0;

  /** Scrolls a shown line (1-based) into view; with a virtualized list the line is rendered first. */
  async scrollToLine(n: number): Promise<boolean> {
    const count = this.rawLines.length;
    if (!count) return false;
    const line = Math.max(1, Math.min(count, Math.floor(Number(n)) || 1));
    const scroller = this.renderRoot.querySelector<HTMLElement>('.scroller');
    if (this.virtualActive) {
      const row = this.rowHeight();
      this.setWindow((line - 1) * row, scroller?.clientHeight ?? 0);
      if (scroller) scroller.scrollTop = (line - 1) * row;
    }
    await this.updateComplete;
    const el = this.renderRoot.querySelector<HTMLElement>(
      `.line[data-line="${line}"]`,
    );
    el?.scrollIntoView?.({ block: 'center' });
    return true;
  }

  /** Highlights lines `from` to `to` for a moment and scrolls to the first (CODEV-A16-F11). */
  async revealRange(from: number, to: number = from): Promise<boolean> {
    const a = Math.max(1, Math.floor(Math.min(from, to)));
    const b = Math.min(this.rawLines.length, Math.floor(Math.max(from, to)));
    this.revealed = new Set();
    for (let i = a; i <= b; i++) this.revealed.add(i);
    this._rev++;
    clearTimeout(this.revealTimer);
    this.revealTimer = setTimeout(() => {
      this.revealed = new Set();
      this._rev++;
    }, 3000);
    return this.scrollToLine(a);
  }

  private get virtualActive(): boolean {
    return (
      !this.wrap &&
      !this.diffRows &&
      this.virtualize > 0 &&
      this.rawLines.length > this.virtualize
    );
  }

  private rowHeight(): number {
    return this.rowH || 21;
  }

  private setWindow(top: number, height: number): void {
    const row = this.rowHeight();
    const over = 40;
    const n = this.rawLines.length;
    const start = Math.max(0, Math.floor(top / row) - over);
    const end = Math.min(n, Math.ceil((top + (height || 600)) / row) + over);
    if (start !== this._vStart || end !== this._vEnd) {
      this._vStart = start;
      this._vEnd = end;
    }
  }

  /** Moves to a problem (0-based) and announces it. */
  goToDiagnostic(index: number): boolean {
    const list = this.merged;
    if (!list.length) return false;
    const i = ((index % list.length) + list.length) % list.length;
    const d = list[i]!;
    this.current = i;
    this._rev++;
    void this.updateComplete.then(() => {
      const line = this.renderRoot.querySelector<HTMLElement>(
        `.line[data-line="${d.line}"]`,
      );
      line?.focus({ preventScroll: true });
      line?.scrollIntoView?.({ block: 'nearest' });
    });
    this.live.announce(
      formatCodeView(this.msg.problemAt, {
        i: i + 1,
        n: list.length,
        line: d.line,
        column: d.column,
        message: d.message,
      }),
    );
    return true;
  }

  nextProblem(): boolean {
    return this.goToDiagnostic(this.current + 1);
  }

  previousProblem(): boolean {
    return this.goToDiagnostic(
      this.current < 0 ? this.merged.length - 1 : this.current - 1,
    );
  }

  /** Runs the built-in checks and the validator now. */
  async revalidate(): Promise<void> {
    clearTimeout(this.validateTimer);
    await this.runValidation();
  }

  // ---- model ------------------------------------------------------------------------------

  private sqlOptions(): FormatSqlOptions {
    return {
      language: this.langDef.id,
      dialect: this.dialect || undefined,
      ...this.formatOptions,
    };
  }

  protected override willUpdate(changed: PropertyValues): void {
    const modelKeys = [
      'worker',
      'minSeverity',
      'code',
      'language',
      'dialect',
      'formatted',
      'formatOptions',
      'maxLength',
      'highlighter',
      'streaming',
      'dedent',
      'trimBlankLines',
      'compareTo',
      'diffIgnore',
      'formatDiff',
      'maxLines',
      'overlays',
      'embeddedLanguages',
      'embeddedSql',
      'schema',
      '_child',
    ];
    const modelChanged =
      modelKeys.some((k) => changed.has(k)) || this.rawLines.length === 0;
    if (changed.has('language') || changed.has('dialect') || modelChanged) {
      this.langDef =
        this.language === 'auto'
          ? this.autoDef
          : resolveLanguage(this.language, this.dialect);
    }
    if (changed.has('language') || changed.has('dialect')) this.loadLazyLanguage();
    if (modelChanged)
      this.rebuildModel(changed.has('streaming') && !this.streaming);
    if (changed.has('highlightLines') || modelChanged)
      this.highlighted = parseLineRanges(
        this.highlightLines,
        this.rawLines.length,
      );
    if (changed.has('maxHeight') || changed.has('height')) this.applySizes();
    if (
      changed.has('theme') ||
      changed.has('fontSize') ||
      changed.has('tabSize')
    )
      this.applyTheme();
    this.rebuildDiagnostics();
    if (
      modelChanged ||
      changed.has('searchTerms') ||
      changed.has('highlightTerm')
    )
      this.rebuildMarks();
    if (modelChanged || changed.has('annotations')) this.rebuildAnnotations();
    if (changed.has('lineMarks') || modelChanged)
      this.parsedMarks = this.parseMarks();
  }

  // ---------------------------------------------------------------- folding (A16-F09, A09-F08)
  private foldKey = '';
  private foldCache: codeView.FoldRange[] = [];
  /** Foldable ranges for the current text and `folding` mode. */
  foldRanges(): readonly codeView.FoldRange[] {
    if (!this.folding) return [];
    const key = `${this._rev}|${this.langDef.id}|${this.folding}|${this.visible.length}`;
    if (key !== this.foldKey) {
      this.foldKey = key;
      try {
        this.foldCache = codeView.computeFolds(
          this.visible,
          this.langDef.id,
          this.folding,
        );
      } catch {
        this.foldCache = [];
      }
    }
    return this.foldCache;
  }

  private hiddenByFold(): ReadonlySet<number> {
    const hidden = new Set<number>();
    if (!this._folded.size) return hidden;
    for (const r of this.foldRanges())
      if (this._folded.has(r.start))
        for (let n = r.start + 1; n <= r.end; n++) hidden.add(n);
    return hidden;
  }

  /** Folds the range that starts at a 1-based line, or a `{start, end}` range. Returns false when there is none. */
  fold(range: number | { start: number }): boolean {
    const start = typeof range === 'number' ? range : range.start;
    if (!this.foldRanges().some((r) => r.start === start)) return false;
    this._folded = new Set([...this._folded, start]);
    this.emit('code-view-expand-change', { kind: 'fold', line: start, expanded: false });
    return true;
  }

  unfold(start: number): boolean {
    if (!this._folded.has(start)) return false;
    const next = new Set(this._folded);
    next.delete(start);
    this._folded = next;
    this.emit('code-view-expand-change', { kind: 'fold', line: start, expanded: true });
    return true;
  }

  /** Folds every range, or only those nested at most `level` deep (1 = outermost). */
  foldAll(level = Infinity): void {
    const ranges = this.foldRanges();
    const out = new Set<number>();
    ranges.forEach((r) => {
      const depth = ranges.filter(
        (o) => o !== r && o.start <= r.start && o.end >= r.end,
      ).length;
      if (depth + 1 <= level) out.add(r.start);
    });
    this._folded = out;
    this.emit('code-view-expand-change', { kind: 'fold', all: true, expanded: false });
  }

  unfoldAll(): void {
    this._folded = new Set();
    this.emit('code-view-expand-change', { kind: 'fold', all: true, expanded: true });
  }

  // ---------------------------------------------------------------- long JSON strings (A09-F07)
  private elideHidden(i: number): number {
    if (!(this.elideAt > 0) || !this.langDef.id.startsWith('json')) return 0;
    if (this._elideOpen.has(i)) return 0;
    let hidden = 0;
    const line = this.rawLines[i] ?? '';
    for (const t of this.tokenCache.lines[i] ?? [])
      if (t.category === 'string' && t.end - t.start > this.elideAt)
        hidden += t.end - t.start - this.elideAt;
    void line;
    return hidden;
  }

  private toggleElide(i: number): void {
    const next = new Set(this._elideOpen);
    const open = !next.has(i);
    if (open) next.add(i);
    else next.delete(i);
    this._elideOpen = next;
    this.emit('code-view-expand-change', { kind: 'string', line: i + 1, expanded: open });
  }

  // ---------------------------------------------------------------- JSON path (A09-F09)
  /** Path of the JSON value at a 1-based line and column, or `null`. */
  pathAt(line: number, column: number): string | null {
    if (!this.langDef.id.startsWith('json')) return null;
    const start = this.lineStarts[line - 1];
    if (start === undefined) return null;
    return codeView.jsonPathAt(
      this.visible,
      start + column - 1,
      this.jsonPathSyntax === 'js' ? 'js' : 'jsonpath',
    );
  }

  private trackPath(e: Event): void {
    if (!this.jsonPath) return;
    const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-s]');
    const line = Number(el?.closest<HTMLElement>('.line')?.dataset['line']);
    if (!el || !Number.isFinite(line)) return;
    this._path = this.pathAt(line, Number(el.dataset['s']) + 1) ?? '';
  }

  // ---------------------------------------------------------------- line anchors (A16-F12)
  /** Anchor text for a line, for example `L12`. The component never changes the page URL. */
  lineAnchor(line: number): string {
    return `${this.lineAnchorPrefix || 'L'}${Math.floor(line)}`;
  }

  /** Parses `#L12`, `L12` or `#L12-L14` into a line range, or `null`. */
  parseLineAnchor(hash: string): readonly [number, number] | null {
    const p = (this.lineAnchorPrefix || 'L').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const m = new RegExp(`^#?${p}(\\d+)(?:-${p}?(\\d+))?$`).exec(hash.trim());
    if (!m) return null;
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    if (a < 1 || a > this.rawLines.length) return null;
    return [Math.min(a, b), Math.min(Math.max(a, b), this.rawLines.length)];
  }

  // ---------------------------------------------------------------- full screen (A16-F14)
  /** Opens the code at full size in a modal dialog; focus returns to the trigger on close. */
  expand(): void {
    if (this._full) return;
    this.expandTrigger = this.shadowRoot?.activeElement as HTMLElement | null;
    this._full = true;
    this.emit('code-view-expand-change', { kind: 'view', expanded: true });
    void this.updateComplete.then(() => {
      const d = this.renderRoot.querySelector<HTMLDialogElement>('dialog.full');
      if (d && !d.open) {
        try {
          d.showModal();
        } catch {
          d.setAttribute('open', '');
        }
      }
    });
  }

  collapse(): void {
    if (!this._full) return;
    this._full = false;
    this.emit('code-view-expand-change', { kind: 'view', expanded: false });
    const back = this.expandTrigger ?? this.renderRoot.querySelector<HTMLElement>('.expand-button');
    void this.updateComplete.then(() =>
      (this.renderRoot.querySelector<HTMLElement>('.expand-button') ?? back)?.focus(),
    );
  }

  private expandTrigger: HTMLElement | null = null;

  private renderFull(): TemplateResult | typeof nothing {
    if (!this._full) return nothing;
    const view = this.ownerDocument.createElement(this.localName) as WarCodeView;
    view.code = this.visible;
    view.language = this.langDef.id;
    if (this.dialect) view.dialect = this.dialect;
    view.lineNumbers = true;
    view.wrap = this.wrap;
    view.theme = this.theme;
    view.diagnostics = this.diagnostics;
    view.folding = this.folding;
    view.noShortcuts = this.noShortcuts;
    view.setAttribute('exportparts', 'base,scroller');
    return html`<dialog
      class="full"
      part="full"
      aria-label=${this.label || formatCodeView(this.msg.region, { language: this.langDef.label })}
      @close=${() => this.collapse()}
      @cancel=${() => this.collapse()}
    >
      <button type="button" part="button close-button" @click=${() => this.collapse()}>
        ${this.msg.closeView}
      </button>
      ${view}
    </dialog>`;
  }

  /** Loads a language module registered as lazy (JavaScript, YAML, ...) the first time it is used (CODEV-A25). */
  private loadLazyLanguage(): void {
    const name = this.language;
    if (!name || name === 'auto' || codeView.getLanguage(name)) return;
    if (!codeView.isLanguageKnown(name)) return;
    void codeView.loadLanguage(name).then((def) => {
      if (!def || this.language !== name || !this.isConnected) return;
      this.langDef = resolveLanguage(this.language, this.dialect);
      this.rebuildModel(false);
      this.requestUpdate();
    });
  }

  private autoDef: LanguageDefinition = resolveLanguage('text');
  private detectedFor: string | undefined;
  private appliedTheme: string[] = [];
  private diffRows: DiffLine[] | undefined;
  private fmtDiffInfo: { original: string; unchanged: boolean } | null = null;
  private hunkAt = -1;

  /** True when two texts have the same tokens apart from spacing and letter case (CODEV-A24-F09). */
  private sameTokens(a: string, b: string): boolean {
    const opts = { language: this.langDef.id, dialect: this.dialect };
    const seq = (t: string): string[] =>
      codeView
        .tokenize(t, opts)
        .map((k) => t.slice(k.start, k.end).trim().toLowerCase())
        .filter((x) => x !== '');
    const x = seq(a);
    const y = seq(b);
    return x.length === y.length && x.every((v, i) => v === y[i]);
  }

  /** Shows the original against the formatted text with a token check; false when SQL formatting is not available. */
  showFormatDiff(): boolean {
    if (this.langDef.family !== 'sql') return false;
    this.formatDiff = true;
    return true;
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

  private hunkStarts(): number[] {
    const out: number[] = [];
    (this.diffRows ?? []).forEach((r, i) => {
      if (
        r.kind !== 'same' &&
        (i === 0 || this.diffRows![i - 1]!.kind === 'same')
      )
        out.push(i);
    });
    return out;
  }

  /** 1-based index of the change last visited, 0 before any navigation. */
  get currentChange(): number {
    return this.hunkAt + 1;
  }

  /** Moves to the next change (wraps); expands a collapsed run that hides it. */
  nextChange(): boolean {
    return this.stepChange(1);
  }

  previousChange(): boolean {
    return this.stepChange(-1);
  }

  private stepChange(delta: number): boolean {
    const hunks = this.hunkStarts();
    if (!hunks.length) return false;
    const n = hunks.length;
    this.hunkAt =
      this.hunkAt < 0
        ? delta > 0
          ? 0
          : n - 1
        : (((this.hunkAt + delta) % n) + n) % n;
    const row = hunks[this.hunkAt]!;
    const gap = this.gapOf(row);
    if (gap !== undefined) this._diffOpen = new Set([...this._diffOpen, gap]);
    this.live.announce(
      formatCodeView(this.msg.matchPosition, { i: this.hunkAt + 1, n }),
    );
    void this.updateComplete.then(() => this.scrollToLine(row + 1));
    return true;
  }

  /** Start of the collapsed unchanged run that hides row `i`, if any. */
  private gapOf(i: number): number | undefined {
    return this.diffGaps().find((g) => i >= g.start && i < g.end)?.start;
  }

  /** Unchanged runs longer than the context on both sides (CODEV-A24-F07). */
  private diffGaps(): { start: number; end: number }[] {
    const rows = this.diffRows;
    const ctx = Math.floor(Number(this.diffContext)) || 0;
    if (!rows || ctx <= 0) return [];
    const out: { start: number; end: number }[] = [];
    let i = 0;
    while (i < rows.length) {
      if (rows[i]!.kind !== 'same') {
        i++;
        continue;
      }
      let j = i;
      while (j < rows.length && rows[j]!.kind === 'same') j++;
      const start = i === 0 ? i : i + ctx;
      const end = j === rows.length ? j : j - ctx;
      if (end - start >= 2 && !this._diffOpen.has(start))
        out.push({ start, end });
      i = j;
    }
    return out;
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

  /** Applies a registered brand theme, the font size and the tab size with CSSOM (no style attribute). */
  private applyTheme(): void {
    for (const k of this.appliedTheme) this.style.removeProperty(k);
    this.appliedTheme = [];
    const tokens = brandThemes.get(this.theme) ?? {};
    for (const [k, v] of Object.entries(tokens)) {
      this.style.setProperty(k, v);
      this.appliedTheme.push(k);
    }
    const size = this.fontSize.trim();
    if (size && cssLength.test(size)) {
      this.style.setProperty('--war-code-view-font-size', size);
      this.appliedTheme.push('--war-code-view-font-size');
    }
    const tab = Math.floor(Number(this.tabSize));
    if (tab >= 1 && tab <= 16 && tab !== 4) {
      this.style.setProperty('--war-code-view-tab-size', String(tab));
      this.appliedTheme.push('--war-code-view-tab-size');
    }
  }

  private parseMarks(): Map<number, string> {
    const out = new Map<number, string>();
    const raw = this.lineMarks;
    if (!raw) return out;
    const n = this.rawLines.length;
    const entries: [string, unknown][] = [];
    if (typeof raw === 'string') {
      for (const part of raw.split(/[;\s]+/)) {
        const m = /^(focus|added|removed|warning)[:=](.+)$/.exec(part);
        if (m) entries.push([m[1]!, m[2]]);
      }
    } else if (typeof raw === 'object') entries.push(...Object.entries(raw));
    for (const [kind, value] of entries) {
      if (!/^(focus|added|removed|warning)$/.test(kind)) continue;
      for (const r of parseLineRanges(value as string, n)) out.set(r, kind);
    }
    return out;
  }

  private rebuildAnnotations(): void {
    this.annByLine = new Map();
    this.annList = [];
    const kinds = new Set(['info', 'note', 'warning', 'deprecated']);
    for (const raw of (this.annotations ?? []).slice(0, 500)) {
      if (!raw || typeof raw !== 'object') continue;
      const line = Math.floor(Number(raw.line));
      if (!Number.isFinite(line) || line < 1 || line > this.rawLines.length)
        continue;
      const len = this.rawLines[line - 1]!.length;
      const start = Math.max(0, Math.floor(Number(raw.column ?? 1)) - 1);
      const end = raw.endColumn
        ? Math.max(start + 1, Math.floor(Number(raw.endColumn)) - 1)
        : len;
      const message = String(raw.message ?? '').slice(0, 500);
      if (!message) continue;
      const kind = kinds.has(raw.kind ?? '') ? raw.kind! : 'info';
      const list = this.annByLine.get(line) ?? [];
      list.push({
        start: Math.min(start, len),
        end: Math.min(end, len),
        message,
        kind,
      });
      this.annByLine.set(line, list);
      this.annList.push({ line, message });
    }
  }

  private applySizes(): void {
    const set = (name: string, value: string): void => {
      if (value && cssLength.test(value.trim()))
        this.style.setProperty(name, value.trim());
      else this.style.removeProperty(name);
    };
    set('--war-code-view-max-height', this.maxHeight);
    set('--war-code-view-height', this.height);
  }

  private rebuildModel(streamJustEnded: boolean): void {
    let text =
      typeof this.code === 'string' ? this.code : String(this.code ?? '');
    if (!text && this._child) text = this._child;
    if (this.dedent) text = dedent(text);
    if (this.trimBlankLines) text = trimBlankLines(text);
    const cap = Math.max(1000, this.maxLength || 500_000);
    const before = this.truncatedFrom;
    if (text.length > cap) {
      this.truncatedFrom = text.length;
      text = text.slice(0, cap);
      const cut = text.lastIndexOf('\n');
      if (cut > cap * 0.5) text = text.slice(0, cut);
    } else this.truncatedFrom = 0;
    if (this.truncatedFrom && this.truncatedFrom !== before)
      queueMicrotask(() =>
        this.emit('code-view-truncated', {
          length: this.truncatedFrom,
          shown: text.length,
        }),
      );

    // Formatting waits for the end of the stream.
    let formattedNow = false;
    let result: WarCodeViewFormatDetail = { formatted: false, ok: true };
    if (
      this.language === 'auto' &&
      !this.streaming &&
      text !== this.detectedFor
    ) {
      this.detectedFor = text;
      const d = detectLanguage(text);
      const apply = this.emit(
        'code-view-language-detect',
        { language: d.language, dialect: d.dialect, confidence: d.confidence },
        { cancelable: true },
      );
      if (apply) this.autoDef = resolveLanguage(d.language, d.dialect);
      this.langDef = this.autoDef;
    }
    const original = text;
    this.fmtDiffInfo = null;
    if (
      (this.formatted || this.formatDiff) &&
      !this.streaming &&
      !this.noAutoFormat &&
      this.langDef.family === 'sql'
    ) {
      const r = tryFormatSql(text, this.sqlOptions());
      result = {
        formatted: true,
        ok: r.ok,
        ...(r.reason ? { reason: r.reason } : {}),
      };
      if (r.ok) {
        text = r.text;
        formattedNow = true;
        if (this.formatDiff)
          this.fmtDiffInfo = {
            original,
            unchanged: this.sameTokens(original, text),
          };
      }
    } else if (this.formatted && !this.streaming && !this.noAutoFormat) {
      result = { formatted: true, ok: false, reason: 'not-sql' };
    }
    void formattedNow;
    const changedFormat =
      result.formatted !== this.formatResult.formatted ||
      result.ok !== this.formatResult.ok ||
      result.reason !== this.formatResult.reason;
    this.formatResult = result;
    if (changedFormat && (result.formatted || this.formatToggle))
      queueMicrotask(() =>
        this.emit<WarCodeViewFormatDetail>('code-view-format-change', result),
      );

    let lines = splitLines(text);
    this.diffRows = undefined;
    const base = this.fmtDiffInfo ? this.fmtDiffInfo.original : this.compareTo;
    if (typeof base === 'string') {
      const rows = diffLines(base, text, {
        ignoreWhitespace: /whitespace/.test(this.diffIgnore),
        ignoreCase: /case/.test(this.diffIgnore),
      });
      this.diffRows = rows;
      lines = rows.map((r) => r.text);
    }
    this.hiddenLines = 0;
    if (this.maxLines > 0 && lines.length > this.maxLines) {
      this.hiddenLines = lines.length - this.maxLines;
      lines = lines.slice(0, this.maxLines);
      if (this.diffRows) this.diffRows = this.diffRows.slice(0, this.maxLines);
    }
    const key = `${this.langDef.id}|${this.highlighter ? 'h' : ''}|${this.diffRows ? 'd' : ''}`;
    let from = 0;
    if (key === this.lineKey && !this.highlighter) {
      const old = this.rawLines;
      const max = Math.min(old.length, lines.length);
      while (from < max && old[from] === lines[from]) from++;
      // The line before an edit may continue (open string), so resume from its start.
      from = Math.max(0, Math.min(from, this.tokenCache.lines.length));
    }
    this.lineKey = key;
    this.visible = text;
    this.rawLines = lines;
    this.lineStarts = [];
    for (let off = 0, i = 0; i < lines.length; i++) {
      this.lineStarts.push(off);
      off += lines[i]!.length;
      if (text[off] === '\r' && text[off + 1] === '\n') off += 2;
      else if (text[off] === '\n' || text[off] === '\r') off += 1;
    }
    if (this._vEnd > lines.length) this._vEnd = Math.max(200, lines.length);
    if (this.workerWanted(text)) {
      this.tokenCache = { lines: lines.map(() => []), states: [''] };
      this.runWorker(text, ++this.workerRun);
    } else {
      this.workerRun++;
      this.tokenCache = this.highlighter
        ? this.highlightWithPlugin(text, lines)
        : tokenizeLines(lines, this.langDef, this.tokenCache, from);
      // Long documents keep their tokens in typed arrays (CODEV-A20-F07).
      if (lines.length >= 1000 && !this.streaming) {
        const store = codeView.TokenStore.from(this.tokenCache.lines);
        this.tokenCache = { lines: store.asArray(), states: this.tokenCache.states };
      }
    }
    void streamJustEnded;
    this._rev++;

    if (this.visible !== this.lastValidated) this.scheduleValidation();
  }

  private lastValidated = '\u0000';

  // ---------------------------------------------------------------- worker tokenization (A20-F04)
  private workerRun = 0;
  private workerInstance: codeView.WorkerLike | null = null;

  private workerWanted(text: string): boolean {
    if (this.worker === 'off' || !this.worker || this.highlighter || this.streaming) return false;
    if (!this.workerUrl && !this.workerFactory) return false;
    return this.worker === 'on' || text.length >= (this.workerThreshold || 200_000);
  }

  private runWorker(text: string, run: number): void {
    try {
      if (/^(?:blob|data|javascript):/i.test(this.workerUrl))
        throw new Error('The worker must be loaded from a URL, not from blob, data or javascript');
      this.workerInstance ??= this.workerFactory
        ? this.workerFactory(this.workerUrl)
        : (new Worker(this.workerUrl, { type: 'module' }) as unknown as codeView.WorkerLike);
    } catch (error) {
      this.workerFailed(text, run, error);
      return;
    }
    void codeView
      .tokenizeInWorker(this.workerInstance, text, this.langDef.id, this.dialect || undefined)
      .then((r) => {
        if (run !== this.workerRun) return;
        this.tokenCache = r;
        this._rev++;
        this.emit('code-view-tokens-ready', { source: 'worker', lines: r.lines.length });
      })
      .catch((error: unknown) => this.workerFailed(text, run, error));
  }

  /** The main thread tokenizes when the worker cannot: the text is always highlighted. */
  private workerFailed(text: string, run: number, error: unknown): void {
    if (run !== this.workerRun) return;
    this.workerInstance?.terminate();
    this.workerInstance = null;
    this.tokenCache = tokenizeLines(this.rawLines, this.langDef);
    this._rev++;
    this.emit('code-view-render-error', { source: 'worker', error });
    void text;
  }

  private highlightWithPlugin(text: string, lines: string[]): LineTokens {
    const fallback = (): LineTokens => tokenizeLines(lines, this.langDef);
    try {
      const raw = this.highlighter!(text, {
        language: this.langDef.id,
        dialect: this.dialect,
      });
      if (raw === null || raw === undefined) return fallback();
      const tokens = sanitizeTokens(raw, text.length);
      const out: LineTokens = { lines: lines.map(() => []), states: [] };
      let offset = 0;
      let t = 0;
      lines.forEach((line, i) => {
        const end = offset + line.length;
        while (t < tokens.length && tokens[t]!.end <= offset) t++;
        for (let k = t; k < tokens.length && tokens[k]!.start < end; k++) {
          const tok = tokens[k]!;
          out.lines[i]!.push({
            ...tok,
            start: Math.max(tok.start, offset) - offset,
            end: Math.min(tok.end, end) - offset,
          });
        }
        // Skip the line break (1 or 2 characters) using the original text.
        offset = end;
        if (text[offset] === '\r' && text[offset + 1] === '\n') offset += 2;
        else if (text[offset] === '\n' || text[offset] === '\r') offset += 1;
      });
      return out;
    } catch (error) {
      queueMicrotask(() =>
        this.emit('code-view-render-error', { source: 'highlighter', error }),
      );
      return fallback();
    }
  }

  // ---- diagnostics -------------------------------------------------------------------------

  private rebuildDiagnostics(): void {
    const all = normalizeDiagnostics(
      [...(this.diagnostics ?? []), ...this.auto],
      this.rawLines,
    );
    const limit = { error: 0, warning: 1, info: 2 }[this.minSeverity as string];
    const merged =
      limit === undefined
        ? all
        : all.filter((d) => ({ error: 0, warning: 1, info: 2 })[d.severity] <= limit);
    this.hiddenProblems = all.length - merged.length;
    this.merged = merged;
    this.byLine = new Map();
    for (const d of merged) {
      const list = this.byLine.get(d.line) ?? [];
      list.push(d);
      this.byLine.set(d.line, list);
    }
    const checkable = this.hasBuiltinChecks() && !this.noBuiltinChecks;
    if (this.validateRunning) this.status = 'checking';
    else if (merged.some((d) => d.severity !== 'info')) this.status = 'issues';
    else if (merged.length && !checkable && !this.validator)
      this.status = 'issues';
    else if (checkable || this.validator ? this.checkedOnce : false)
      this.status = 'valid';
    else this.status = merged.length ? 'issues' : 'unchecked';
    const key = JSON.stringify([merged, this.status]);
    if (key !== this.lastDiagKey) {
      const first = this.lastDiagKey === '';
      this.lastDiagKey = key;
      if (!first || merged.length)
        queueMicrotask(() => {
          const s = summarizeDiagnostics(merged);
          this.emit<WarCodeViewDiagnosticsDetail>(
            'code-view-diagnostics-change',
            {
              diagnostics: merged,
              errors: s.errors,
              warnings: s.warnings,
              infos: s.infos,
              status: this.status,
            },
          );
          if (!this.streaming && (s.errors || s.warnings))
            this.live.announce(this.summaryText());
        });
    }
  }

  private hiddenProblems = 0;

  private problemActions(d: CodeDiagnostic): readonly WarCodeViewAction[] {
    if (!this.diagnosticActions) return [];
    try {
      const list: unknown = this.diagnosticActions(d);
      return Array.isArray(list)
        ? (list as WarCodeViewAction[])
            .filter(
              (a) =>
                !!a && typeof a.id === 'string' && typeof a.label === 'string',
            )
            .slice(0, 5)
        : [];
    } catch {
      return [];
    }
  }
  private checkedOnce = false;
  private validateRunning = false;

  private scheduleValidation(): void {
    if (!this.validateOnChange) return;
    clearTimeout(this.validateTimer);
    if (this.streaming) return;
    this.validateTimer = setTimeout(
      () => void this.runValidation(),
      Math.max(0, this.validateDelay),
    );
  }

  private hasBuiltinChecks(): boolean {
    const id = this.langDef.id;
    return (
      this.langDef.family === 'sql' ||
      id === 'json' ||
      id === 'jsonc' ||
      id === 'jsonl' ||
      id === 'python' ||
      id === 'csharp'
    );
  }

  /** Runs the built-in checks and the validator hook now instead of after the delay. */
  validateNow(): Promise<void> {
    clearTimeout(this.validateTimer);
    return this.runValidation();
  }

  private async runValidation(): Promise<void> {
    const text = this.visible;
    const run = ++this.validateRun;
    this.abort?.abort();
    this.abort = new AbortController();
    this.lastValidated = text;
    let auto: CodeDiagnostic[] = [];
    if (!this.noBuiltinChecks && this.hasBuiltinChecks())
      auto = validate(text, {
        language: this.langDef.id,
        streaming: this.streaming,
      }).diagnostics;
    if (this.validator) {
      this.validateRunning = true;
      this.requestUpdate();
      try {
        const out = await this.validator(text, {
          language: this.langDef.id,
          dialect: this.dialect,
          diagnostics: auto,
          signal: this.abort.signal,
        });
        if (run !== this.validateRun) return;
        const list = Array.isArray(out)
          ? out
          : (out as { diagnostics?: unknown } | null | undefined)?.diagnostics;
        auto = [...auto, ...normalizeDiagnostics(list, this.rawLines)];
      } catch (error) {
        if (run !== this.validateRun) return;
        this.emit('code-view-render-error', { source: 'validator', error });
      }
      this.validateRunning = false;
    }
    if (run !== this.validateRun) return;
    this.checkedOnce = true;
    this.auto = auto;
    this.requestUpdate();
  }

  private tokensFor(i: number): readonly CodeToken[] {
    const base = this.tokenCache.lines[i] ?? [];
    const extra: TokenOverlay[] = [...(this.overlays ?? [])];
    if (this.schema && !this.diffRows) extra.push(...this.schemaOverlays());
    if ((this.embeddedLanguages?.length || this.embeddedSql) && !this.diffRows)
      extra.push(...this.embeddedFor());
    if (!extra.length || this.diffRows) return base;
    const a = this.lineStarts[i] ?? 0;
    const len = this.rawLines[i]?.length ?? 0;
    const local = extra
      .filter((o) => o.end > a && o.start < a + len)
      .map((o) => ({ ...o, start: o.start - a, end: o.end - a }));
    return local.length ? applyOverlays(base, local, len) : base;
  }

  private brKey = '';
  private brMap = new Map<
    string,
    { depth: number; invalid: boolean; id: number }
  >();

  /** Pairs brackets across the whole text; strings and comments are not punctuation tokens, so they are ignored (CODEV-A03-F15). */
  private brackets(): Map<
    string,
    { depth: number; invalid: boolean; id: number }
  > {
    const key = `${this._rev}|${this.visible.length}|${this.langDef.id}`;
    if (key === this.brKey) return this.brMap;
    this.brKey = key;
    const map = new Map<
      string,
      { depth: number; invalid: boolean; id: number }
    >();
    const stack: { ch: string; at: string; id: number }[] = [];
    const pairs: Record<string, string> = { ')': '(', ']': '[' };
    let id = 0;
    this.tokenCache.lines.forEach((toks, li) => {
      const line = this.rawLines[li] ?? '';
      for (const t of toks) {
        if (t.category !== 'punctuation' || t.end - t.start !== 1) continue;
        const ch = line[t.start]!;
        const at = `${li}:${t.start}`;
        if (ch === '(' || ch === '[') {
          const mine = id++;
          stack.push({ ch, at, id: mine });
          map.set(at, { depth: stack.length - 1, invalid: true, id: mine });
        } else if (ch === ')' || ch === ']') {
          const top = stack[stack.length - 1];
          if (top && top.ch === pairs[ch]) {
            stack.pop();
            map.set(at, { depth: stack.length, invalid: false, id: top.id });
            map.set(top.at, {
              depth: stack.length,
              invalid: false,
              id: top.id,
            });
          } else map.set(at, { depth: 0, invalid: true, id: id++ });
        }
      }
    });
    this.brMap = map;
    return map;
  }

  private embKey = '';
  private embCache: TokenOverlay[] = [];
  private embeddedFor(): TokenOverlay[] {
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
            ? codeView.embeddedSqlOverlays(this.visible, host, this.dialect ? { dialect: this.dialect } : {})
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
  private schemaOverlays(): TokenOverlay[] {
    const key = `${this._rev}|${this.langDef.id}`;
    if (key !== this.schemaKey) {
      this.schemaKey = key;
      try {
        this.schemaCache = classifyWithSchema(this.visible, this.schema!, {
          language: this.langDef.id,
          dialect: this.dialect,
        }).map((i) => ({
          start: i.start,
          end: i.end,
          modifiers: [i.status],
        }));
      } catch {
        this.schemaCache = [];
      }
    }
    return this.schemaCache;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated && this.rawLines.length === 0) this.requestUpdate();
    this.readChild();
    this.childObserver = new MutationObserver(() => this.readChild());
    this.childObserver.observe(this, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  }

  private childObserver: MutationObserver | undefined;

  /** Declarative source (CODEV-A01-F02): the text of a template or a text/plain script child. */
  private readChild(): void {
    let text = '';
    for (const c of Array.from(this.children)) {
      if (c.localName === 'template') {
        const t = c as HTMLTemplateElement;
        text = t.content?.textContent || t.textContent || '';
        break;
      }
      if (
        c.localName === 'script' &&
        (c.getAttribute('type') ?? '').toLowerCase() === 'text/plain'
      ) {
        text = c.textContent ?? '';
        break;
      }
    }
    if (text !== this._child) this._child = text;
  }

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
      const row = this.rowHeight();
      if (top) top.style.blockSize = `${this._vStart * row}px`;
      if (bottom)
        bottom.style.blockSize = `${Math.max(0, this.rawLines.length - this._vEnd) * row}px`;
      this.syncOverflow(scroller);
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
      this.scheduleValidation();
    }
  }

  private syncOverflow(sc: HTMLElement): void {
    sc.toggleAttribute('data-overflow-start', sc.scrollLeft > 0);
    sc.toggleAttribute(
      'data-overflow-end',
      sc.scrollWidth - sc.clientWidth - sc.scrollLeft > 1,
    );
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

  // ---- rendering ---------------------------------------------------------------------------

  private summaryText(): string {
    const s = summarizeDiagnostics(this.merged);
    const m = this.msg;
    const parts: string[] = [];
    if (s.errors) parts.push(formatCodeView(m.errors, { n: s.errors }));
    if (s.warnings) parts.push(formatCodeView(m.warnings, { n: s.warnings }));
    if (s.infos) parts.push(formatCodeView(m.infos, { n: s.infos }));
    if (this.hiddenProblems)
      parts.push(formatCodeView(m.hiddenCount, { n: this.hiddenProblems }));
    return parts.join(', ');
  }

  private statusView(): { text: string; glyph: string; severity: string } {
    const m = this.msg;
    const s = summarizeDiagnostics(this.merged);
    switch (this.status) {
      case 'valid':
        return {
          text: this.hiddenProblems
            ? this.summaryText()
            : m.statusValid,
          glyph: '✓',
          severity: '',
        };
      case 'checking':
        return { text: m.statusChecking, glyph: '…', severity: '' };
      case 'issues':
        return {
          text: this.summaryText(),
          glyph: s.errors ? '×' : s.warnings ? '!' : 'i',
          severity: s.errors ? 'error' : s.warnings ? 'warning' : 'info',
        };
      default:
        return { text: m.statusNotChecked, glyph: '–', severity: '' };
    }
  }

  /** Wraps spaces and tabs in spans drawn by CSS; the characters themselves stay in the text (CODEV-A01-F14). */
  private whitespace(value: string): (string | TemplateResult)[] | string {
    if (!/[ \t]/.test(value)) return this.text(value);
    return value
      .split(/([ \t]+)/)
      .filter((x) => x !== '')
      .map((x) =>
        /^[ \t]/.test(x)
          ? html`<span class=${x[0] === '\t' ? 'ws ws-tab' : 'ws ws-space'}
              >${x}</span
            >`
          : this.text(x),
      ) as (string | TemplateResult)[];
  }

  private text(value: string): (string | TemplateResult)[] | string {
    if (!hostileChars.test(value)) return value;
    const out: (string | TemplateResult)[] = [];
    let last = 0;
    hostileGlobal.lastIndex = 0;
    for (let m = hostileGlobal.exec(value); m; m = hostileGlobal.exec(value)) {
      if (m.index > last) out.push(value.slice(last, m.index));
      const code = `U+${m[0].codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`;
      out.push(
        html`<span
          class="ctl"
          part="control"
          data-code=${code}
          title=${formatCodeView(this.msg.hiddenCharacter, { code })}
          >${m[0]}</span
        >`,
      );
      last = m.index + m[0].length;
    }
    if (last < value.length) out.push(value.slice(last));
    return out;
  }

  private segments(i: number): Seg[] {
    const full = this.rawLines[i] ?? '';
    const cap = this.maxLineLength > 0 ? this.maxLineLength : Infinity;
    const cut = full.length > cap && !this._expanded.has(i);
    const line = cut ? full.slice(0, cap) : full;
    const tokens = this.tokensFor(i)
      .filter((t) => t.start < line.length)
      .map((t) => (t.end > line.length ? { ...t, end: line.length } : t));
    const diags = this.byLine.get(i + 1) ?? [];
    const marks = this.marks.get(i + 1) ?? [];
    const anns = this.annByLine.get(i + 1) ?? [];
    const current = this.hits[this._matchIndex];
    const brs = this.bracketColors ? this.brackets() : null;
    const cuts = new Set<number>([0, line.length]);
    for (const t of tokens) {
      cuts.add(t.start);
      cuts.add(t.end);
    }
    const clamp = (n: number): number => Math.max(0, Math.min(n, line.length));
    for (const m of marks) {
      cuts.add(clamp(m.start));
      cuts.add(clamp(m.end));
    }
    for (const a of anns) {
      cuts.add(clamp(a.start));
      cuts.add(clamp(a.end));
    }
    const ranges = diags.map((d) => {
      const start = d.column - 1;
      const end =
        d.endLine && d.endLine > d.line
          ? line.length
          : Math.max(start + 1, (d.endColumn ?? d.column + 1) - 1);
      cuts.add(clamp(start));
      cuts.add(clamp(end));
      return { d, start, end };
    });
    const points = [...cuts]
      .filter((p) => p >= 0 && p <= line.length)
      .sort((x, y) => x - y);
    const segs: Seg[] = [];
    let t = 0;
    for (let k = 0; k < points.length - 1; k++) {
      const a = points[k]!;
      const b = points[k + 1]!;
      if (b <= a) continue;
      while (t < tokens.length && tokens[t]!.end <= a) t++;
      const tok = tokens[t];
      const inTok = tok && tok.start <= a && tok.end >= b;
      const range = ranges.find((r) => r.start <= a && r.end >= b);
      const mark = marks.filter((m) => m.start <= a && m.end >= b).pop();
      const ann = anns.find((x) => x.start <= a && x.end >= b);
      segs.push({
        text: line.slice(a, b),
        cat: inTok ? tok.category : 'text',
        start: a,
        ...(inTok && tok.modifiers.length ? { mods: tok.modifiers } : {}),
        ...(range ? { diag: range.d } : {}),
        ...(mark
          ? {
              mark:
                mark.kind === 'hit' &&
                current &&
                current.line === i + 1 &&
                current.start === mark.start
                  ? 'current'
                  : mark.kind,
            }
          : {}),
        ...(ann ? { ann } : {}),
        ...(brs && inTok && tok.category === 'punctuation'
          ? (() => {
              const b = brs.get(`${i}:${a}`);
              return b ? { br: b } : {};
            })()
          : {}),
      });
    }
    if (this.elideHidden(i) > 0) {
      const max = this.elideAt;
      return segs.map((x) =>
        x.cat === 'string' && x.text.length > max
          ? { ...x, text: `${x.text.slice(0, max)}…` }
          : x,
      );
    }
    return segs;
  }

  /** Callouts sorted by line, numbered in that order (CODEV-A22-F10). */
  private calloutList(): { n: number; line: number; label: string }[] {
    return (this.callouts ?? [])
      .map((c, k) => ({ c, k }))
      .filter(
        ({ c }) =>
          c &&
          Math.floor(Number(c.line)) >= 1 &&
          Math.floor(Number(c.line)) <= this.rawLines.length,
      )
      .sort((a, b) => a.c.line - b.c.line || a.k - b.k)
      .slice(0, 99)
      .map(({ c }, i) => ({
        n: i + 1,
        line: Math.floor(Number(c.line)),
        label: String(c.label ?? '').slice(0, 500),
      }));
  }

  private focusCallout(id: string): void {
    this.renderRoot.querySelector<HTMLElement>(`#${id}`)?.focus();
  }

  /** Segments of a line with host inlay hints drawn between them; hints are never part of the text (CODEV-A22-F08). */
  private segmentsWithHints(
    i: number,
  ): (TemplateResult | string | (string | TemplateResult)[])[] {
    const segs = this.segments(i);
    const hints = this.showInlayHints
      ? (this.inlayHints ?? [])
          .filter((h) => h && Math.floor(Number(h.line)) === i + 1)
          .slice(0, 50)
          .sort((a, b) => a.column - b.column)
      : [];
    if (!hints.length) return segs.map((x) => this.renderSeg(x));
    const hint = (label: string): TemplateResult =>
      this.announceInlayHints
        ? html`<span
            class="inlay"
            part="inlay"
            role="img"
            aria-label=${label}
            data-hint=${label}
          ></span>`
        : html`<span
            class="inlay"
            part="inlay"
            aria-hidden="true"
            data-hint=${label}
          ></span>`;
    const out: (TemplateResult | string | (string | TemplateResult)[])[] = [];
    let h = 0;
    for (const seg of segs) {
      while (h < hints.length && hints[h]!.column - 1 <= seg.start)
        out.push(hint(String(hints[h++]!.label ?? '').slice(0, 80)));
      out.push(this.renderSeg(seg));
    }
    while (h < hints.length)
      out.push(hint(String(hints[h++]!.label ?? '').slice(0, 80)));
    return out;
  }

  private renderSeg(
    s: Seg,
  ): TemplateResult | string | (string | TemplateResult)[] {
    const body = this.showWhitespace
      ? this.whitespace(s.text)
      : this.text(s.text);
    const shown =
      (s.cat === 'string' || s.cat === 'comment') && rtlChars.test(s.text)
        ? html`<bdi>${body}</bdi>`
        : body;
    const schema = s.mods?.find((m) => m === 'known' || m === 'unknown');
    let out: TemplateResult | string | (string | TemplateResult)[];
    if (s.diag)
      out = html`<span
        class=${`t-${s.cat} d d-${s.diag.severity}`}
        part=${`token token-${s.cat} squiggle`}
        data-s=${s.start}
        title=${`${s.diag.message}${s.diag.code || s.diag.source ? ` (${[s.diag.code, s.diag.source].filter(Boolean).join(', ')})` : ''}`}
        >${shown}</span
      >`;
    else if (s.cat === 'text') out = shown;
    else if (s.br)
      out = html`<span
        class=${`t-${s.cat} br br-${s.br.depth % 4}${s.br.invalid ? ' br-invalid' : ''}`}
        part=${`token token-${s.cat} bracket`}
        data-s=${s.start}
        data-br=${s.br.id}
        ?data-br-active=${this._brActive === s.br.id}
        >${shown}</span
      >`;
    else
      out = html`<span
        class=${`t-${s.cat}`}
        part=${`token token-${s.cat}`}
        data-s=${s.start}
        data-m=${schema ?? nothing}
        data-mods=${this.inspect && s.mods?.length ? s.mods.join(' ') : nothing}
        >${shown}</span
      >`;
    if (s.ann)
      out = html`<span
        class=${`ann ann-${s.ann.kind}`}
        part="annotation"
        data-annotation
        title=${s.ann.message}
        >${out}</span
      >`;
    if (s.mark)
      out = html`<mark class=${`m-${s.mark}`} part=${`match match-${s.mark}`}
        >${out}</mark
      >`;
    return out;
  }

  private lineLabel(i: number): number {
    const row = this.diffRows?.[i];
    if (row) return row.newLine ?? row.oldLine ?? i + 1;
    return i + 1 + (Math.floor(Number(this.startLine)) || 1) - 1;
  }

  private renderLine(i: number): TemplateResult {
    const n = i + 1;
    const marks = this.byLine.get(n);
    const worst = marks?.[0]?.severity;
    const highlighted = this.highlighted.has(n) || this.revealed.has(n);
    const current = this.current >= 0 && this.merged[this.current]?.line === n;
    const row = this.diffRows?.[i];
    const kind =
      row && row.kind !== 'same' ? row.kind : this.parsedMarks.get(n);
    const title = marks
      ?.map(
        (d) =>
          `${d.message}${d.code || d.source ? ` (${[d.code, d.source].filter(Boolean).join(', ')})` : ''}`,
      )
      .join('\n');
    const full = this.rawLines[i] ?? '';
    const cap = this.maxLineLength > 0 ? this.maxLineLength : Infinity;
    const cut = full.length > cap && !this._expanded.has(i);
    const m = this.msg;
    const elided = this.elideHidden(i);
    const elideOpen = this.elideAt > 0 && this._elideOpen.has(i);
    const foldStart = this.folding
      ? this.foldRanges().find((r) => r.start === n)
      : undefined;
    const folded = !!foldStart && this._folded.has(n);
    const marker = (this.gutterMarkers ?? []).find(
      (g) => g && Math.floor(Number(g.line)) === n,
    );
    const side = this.diffRows && this.diffLayout === 'split' ? row : undefined;
    const text = html`<span class="text" part="text"
      >${this.segmentsWithHints(i)}${
        elided || elideOpen
          ? html`<button
              type="button"
              class="elide-toggle"
              part="more"
              aria-expanded=${elideOpen ? 'true' : 'false'}
              @click=${() => this.toggleElide(i)}
            >
              ${elideOpen ? m.showLess : formatCodeView(m.showMoreChars, { n: elided })}
            </button>`
          : nothing
      }${
        folded
          ? html`<button
              type="button"
              class="fold-placeholder"
              part="fold-placeholder"
              aria-expanded="false"
              @click=${() => this.unfold(n)}
            >
              ${formatCodeView(m.foldedLines, { n: foldStart.end - foldStart.start })}
            </button>`
          : nothing
      }${
        cut
          ? html`<button
              type="button"
              class="more-chars"
              part="more"
              @click=${() => {
                this._expanded = new Set([...this._expanded, i]);
              }}
            >
              ${formatCodeView(m.showMoreChars, { n: full.length - cap })}
            </button>`
          : nothing
      }</span
    >`;
    const srPrefix =
      row && row.kind !== 'same'
        ? html`<span class="sr-only"
            >${row.kind === 'added' ? m.diffAdded : m.diffRemoved}:
          </span>`
        : nothing;
    const dup = html`<span class="text split-dup" aria-hidden="true"
      >${this.segments(i).map((x) => this.renderSeg(x))}</span
    >`;
    const empty = html`<span
      class="text empty-side"
      aria-hidden="true"
    ></span>`;
    const widgets = (this.lineWidgets ?? [])
      .filter((w) => w && Math.floor(Number(w.line)) === n)
      .slice(0, 50);
    const callouts = this.calloutList().filter((c) => c.line === n);
    const lineRow = html`<div
      class="line"
      part=${`line${highlighted ? ' line-highlight' : ''}${worst ? ` line-${worst}` : ''}${kind ? ` line-${kind}` : ''}`}
      data-line=${n}
      role=${this.reading === 'lines' ? 'listitem' : nothing}
      aria-label=${this.reading === 'lines' ? formatCodeView(m.lineAnnounce, { n: this.lineLabel(i), text: full.slice(0, 200) }) : nothing}
      data-caret=${this.streaming && this.streamingCaret && this.motion !== 'none' && n === this.rawLines.length ? '' : nothing}
      data-selected=${this._sel && n >= this._sel[0] && n <= this._sel[1] ? '' : nothing}
      data-mark=${kind ?? nothing}
      data-diff=${row?.kind ?? nothing}
      ?data-highlight=${highlighted}
      ?data-current=${current}
      tabindex=${this.reading === 'lines' && n === this._cur ? '0' : '-1'}
    >
      ${
        foldStart
          ? html`<button
              type="button"
              class="fold-toggle"
              part="fold-toggle"
              aria-expanded=${folded ? 'false' : 'true'}
              aria-label=${folded ? m.unfoldLines : m.foldLines}
              @click=${() => (folded ? this.unfold(n) : this.fold(n))}
            ></button>`
          : this.folding
            ? html`<span class="fold-space" aria-hidden="true"></span>`
            : nothing
      }${
        marker
          ? html`<span
              class="gutter-marker"
              part="gutter-marker"
              role="img"
              aria-label=${String(marker.label ?? '')}
              title=${String(marker.label ?? '')}
              >${String(marker.icon ?? '')}<slot name=${`gutter-marker-${n}`}></slot
            ></span>`
          : nothing
      }<span class="gutter" part="gutter" aria-hidden="true"
        >${this.lineNumbers ? html`<span class="ln" part="line-number">${this.lineLabel(i)}</span>` : nothing}<span
          class="mark"
          part="marker"
          data-severity=${worst ?? nothing}
          title=${title ?? nothing}
        ></span
      ></span>
      ${srPrefix}${side ? (side.kind === 'added' ? html`${empty}${text}` : side.kind === 'removed' ? html`${text}${empty}` : html`${text}${dup}`) : text}${callouts.map(
        (c) =>
          html`<button
            type="button"
            class="callout-marker"
            part="callout"
            id=${`co-${c.n}`}
            data-n=${c.n}
            aria-label=${formatCodeView(m.calloutMarker, { n: c.n })}
            @click=${() => this.focusCallout(`cl-${c.n}`)}
          ></button>`,
      )}
    </div>`;
    if (!widgets.length) return lineRow;
    return html`${lineRow}${widgets.map(
      (w) =>
        html`<div class="line-widget" part="line-widget" data-widget-line=${n}>
          ${w.content instanceof Node ? w.content : String(w.content ?? '')}
        </div>`,
    )}`;
  }

  /** Moves focus to a shown line (1-based); the position survives a change of reading mode. */
  focusLine(n: number): boolean {
    const total = this.rawLines.length;
    if (!total) return false;
    this._cur = Math.max(1, Math.min(total, Math.floor(n)));
    void this.scrollToLine(this._cur).then(() => {
      this.renderRoot
        .querySelector<HTMLElement>(`.line[data-line="${this._cur}"]`)
        ?.focus();
    });
    return true;
  }

  private onLinesKey(event: KeyboardEvent): boolean {
    const mod = event.ctrlKey || event.metaKey;
    const total = this.rawLines.length;
    const keys: Record<string, number> = {
      ArrowDown: this._cur + 1,
      ArrowUp: this._cur - 1,
      Home: 1,
      End: total,
    };
    if (mod && event.key.toLowerCase() === 'g') {
      event.preventDefault();
      this._goto = true;
      void this.updateComplete.then(() =>
        this.renderRoot.querySelector<HTMLInputElement>('.goto-input')?.focus(),
      );
      return true;
    }
    if (mod || !(event.key in keys)) return false;
    event.preventDefault();
    this.focusLine(keys[event.key]!);
    return true;
  }

  private onKeydown(event: KeyboardEvent): void {
    const mod = event.ctrlKey || event.metaKey;
    if (this.reading === 'lines' && this.onLinesKey(event)) return;
    if (event.key === 'F7' && this.diffRows && !this.noShortcuts) {
      event.preventDefault();
      if (event.shiftKey) this.previousChange();
      else this.nextChange();
      return;
    }
    if (event.key === 'F8' && this.merged.length) {
      event.preventDefault();
      if (event.shiftKey) this.previousProblem();
      else this.nextProblem();
      return;
    }
    if (event.altKey && this.merged.length) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        this.nextProblem();
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        this.previousProblem();
        return;
      }
    }
    if (
      this.searchable &&
      mod &&
      !event.shiftKey &&
      event.key.toLowerCase() === 'f'
    ) {
      event.preventDefault();
      this.openFind();
      return;
    }
    if (event.key === 'Escape') {
      if (this._findOpen) {
        event.preventDefault();
        this.closeFind();
      } else if (this._hover) this._hover = null;
      return;
    }
    if (this.noShortcuts || !mod || !event.shiftKey) return;
    const key = event.key.toLowerCase();
    if (key === 'c' && !this.noCopy) {
      event.preventDefault();
      void this.copy();
    } else if (key === 'f' && this.formatToggle) {
      event.preventDefault();
      this.toggleFormat();
    }
  }

  private toggleFormat(): void {
    if (this.streaming) return;
    this.noAutoFormat = false;
    this.formatted = !this.formatted;
    void this.updateComplete.then(() => {
      if (this.formatted && !this.formatResult.ok)
        this.live.announce(this.msg.formatFailed);
      else
        this.live.announce(
          this.formatted ? this.msg.formatted : this.msg.original,
        );
    });
  }

  private onScroll(e: Event): void {
    const sc = e.currentTarget as HTMLElement;
    this.pinned = sc.scrollHeight - sc.scrollTop - sc.clientHeight < 8;
    this.syncOverflow(sc);
    if (this.virtualActive) this.setWindow(sc.scrollTop, sc.clientHeight);
  }

  private tokenFromEvent(e: Event): WarCodeViewTokenInfo | null {
    const el = (e.target as HTMLElement | null)?.closest?.(
      '[data-s]',
    ) as HTMLElement | null;
    if (!el) return null;
    const line = Number(el.closest<HTMLElement>('.line')?.dataset['line']);
    const cls = [...el.classList].find((c) => c.startsWith('t-'));
    return {
      text: el.textContent ?? '',
      category: cls ? cls.slice(2) : 'text',
      line,
      column: Number(el.dataset['s']) + 1,
    };
  }

  private onCodeClick(e: Event): void {
    const info = this.tokenFromEvent(e);
    if (
      !info ||
      !/^(identifier|qualifier|function|procedure|type)/.test(info.category)
    )
      return;
    this.emit('code-view-identifier-click', info);
  }

  /** Highlights every occurrence of an identifier (by name); `null` clears it (CODEV-A22-F09). */
  highlightOccurrences(name: string | null): number {
    const key = name ? occurrenceKey(name) : '';
    if (key === this._occ) return this.occurrences();
    this._occ = key;
    this.rebuildMarks();
    return this.occurrences();
  }

  private occurrences(): number {
    return this.marks.size
      ? [...this.marks.values()].reduce(
          (n, l) => n + l.filter((m) => m.kind === 'occ').length,
          0,
        )
      : 0;
  }

  private onCodeOver(e: Event): void {
    if (this.bracketColors) {
      const br = (e.target as HTMLElement | null)?.closest?.('[data-br]');
      const id = br ? Number(br.getAttribute('data-br')) : -1;
      if (id !== this._brActive) this._brActive = id;
    }
    if (this.inspect) {
      const el = (e.target as HTMLElement | null)?.closest?.('[data-s]');
      const cls = el ? [...el.classList].find((c) => c.startsWith('t-')) : '';
      const mods = el?.getAttribute('data-mods');
      this._inspected = cls ? `${cls.slice(2)}${mods ? ` (${mods})` : ''}` : '';
    }
    if (this.occurrenceHighlight) {
      const t = this.tokenFromEvent(e);
      this.highlightOccurrences(
        t && occurrenceCategory.test(t.category) ? t.text : null,
      );
    }
    if (!this.hoverProvider && !this.schema) return;
    const info = this.tokenFromEvent(e);
    if (!info) return;
    let text: string | null | undefined;
    try {
      text = this.hoverProvider?.(info);
    } catch (error) {
      this.emit('code-view-render-error', { source: 'hoverProvider', error });
    }
    if (!text && this.schema) text = this.schemaCard(info);
    this._hover = text
      ? { text: String(text).slice(0, 500), line: info.line }
      : null;
    if (text) this.live.announce(String(text).slice(0, 500));
  }

  /** Built-in hover text for tables and columns of the host-provided schema (CODEV-A22-F03). */
  private schemaCard(info: WarCodeViewTokenInfo): string | null {
    const start = (this.lineStarts[info.line - 1] ?? 0) + info.column - 1;
    const hit = this.schemaOverlays().find((o) => o.start === start);
    if (!hit) return null;
    const name = info.text.replace(/^["`\[]|["`\]]$/g, '').toLowerCase();
    const entry = Object.entries(this.schema ?? {}).find(
      ([t]) => t.split('.').pop()!.toLowerCase() === name,
    );
    if (hit.modifiers?.includes('unknown'))
      return `${info.text}: not in the schema provided by the host.`;
    if (entry) return `Table ${entry[0]}: ${entry[1].join(', ')}`;
    const owner = Object.entries(this.schema ?? {})
      .filter(([, cols]) => cols.some((c) => c.toLowerCase() === name))
      .map(([t]) => t);
    return owner.length ? `Column ${info.text} of ${owner.join(', ')}` : null;
  }

  /** Statement-level explain hook (CODEV-A22-F06): asks the host to explain one statement. */
  explainStatement(index = 0): boolean {
    const parts = codeView.splitStatements(this.visible, {
      language: this.langDef.id,
    });
    const part = parts[index];
    if (!part) return false;
    return this.emit(
      'code-view-explain',
      {
        index,
        text: this.visible.slice(part.start, part.end),
        count: parts.length,
      },
      { cancelable: true },
    );
  }

  private get collapsible(): boolean {
    return this.collapseAfter > 0 && this.rawLines.length > this.collapseAfter;
  }

  private renderActions(): TemplateResult | typeof nothing {
    const list = (this.actions ?? []).filter(
      (a) => a && typeof a.id === 'string' && typeof a.label === 'string',
    );
    const m = this.msg;
    const fire = (a: WarCodeViewAction): void => {
      this.emit('code-view-action', { id: a.id, text: this.visible });
    };
    const button = (a: WarCodeViewAction): TemplateResult =>
      html`<button
        type="button"
        part="button action-button"
        data-action=${a.id}
        ?disabled=${a.disabled}
        @click=${() => fire(a)}
      >
        ${a.label}
      </button>`;
    if (!list.length) return nothing;
    const inline = list.slice(0, 2);
    const rest = list.slice(2);
    return html`${inline.map(button)}${
      rest.length
        ? html`<details class="more-actions" part="more-actions">
            <summary part="button">${m.moreActions}</summary>
            <div role="group" aria-label=${m.moreActions}>
              ${rest.map(button)}
            </div>
          </details>`
        : nothing
    }`;
  }

  private renderFind(): TemplateResult | typeof nothing {
    if (!this.searchable || !this._findOpen) return nothing;
    const m = this.msg;
    const n = this.hits.length;
    const label = !this._query
      ? ''
      : this.searchErr === 'invalid'
        ? m.invalidPattern
        : this.searchErr === 'slow' && n === 0
          ? m.searchTooSlow
          : n === 0
            ? m.noMatches
            : `${formatCodeView(m.matchPosition, { i: this._matchIndex + 1, n })}`;
    return html`<div class="find" part="find" role="search">
      <input
        type="search"
        class="find-input"
        part="find-input"
        aria-label=${m.findPlaceholder}
        .value=${this._query}
        @input=${(e: Event) => {
          this._query = (e.target as HTMLInputElement).value;
          this._matchIndex = this._query ? 0 : -1;
          this.rebuildMarks();
          this.notifySearch('ui');
          if (this.hits.length) void this.revealMatch();
          this.live.announce(
            this._query
              ? n === 0 && this.hits.length === 0
                ? m.noMatches
                : countText(
                    m,
                    this.hits.length,
                    this.locale ||
                      this.ownerDocument.documentElement.lang ||
                      'en',
                  )
              : '',
          );
        }}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (e.shiftKey) this.findPrevious();
            else this.findNext();
          }
        }}
      />
      ${(['caseSensitive', 'wholeWord', 'regex'] as const).map(
        (key) =>
          html`<button
            type="button"
            part="button find-option"
            class="find-option"
            aria-pressed=${String(!!this.findOpts[key])}
            aria-label=${
              key === 'caseSensitive'
                ? m.matchCase
                : key === 'wholeWord'
                  ? m.wholeWord
                  : m.useRegex
            }
            @click=${() => {
              this.findOpts = { ...this.findOpts, [key]: !this.findOpts[key] };
              this._matchIndex = this._query ? 0 : -1;
              this.rebuildMarks();
              this.notifySearch('ui');
            }}
          >
            ${key === 'caseSensitive' ? 'Aa' : key === 'wholeWord' ? 'ab' : '.*'}
          </button>`,
      )}
      <select
        class="find-category"
        part="find-category"
        aria-label=${m.categoryFilter}
        @change=${(e: Event) => {
          const v = (e.target as HTMLSelectElement).value;
          this.findOpts = { ...this.findOpts, categories: v ? [v] : [] };
          this._matchIndex = this._query ? 0 : -1;
          this.rebuildMarks();
          this.notifySearch('ui');
        }}
      >
        <option value="">*</option>
        ${['identifier', 'string', 'keyword', 'number', 'comment'].map(
          (c) =>
            html`<option
              value=${c}
              ?selected=${this.findOpts.categories?.[0] === c}
            >
              ${c}
            </option>`,
        )}
      </select>
      <span class="find-count" part="find-count" aria-hidden="true"
        >${label}</span
      >
      <button
        type="button"
        part="button"
        aria-label=${m.findPrevious}
        @click=${() => this.findPrevious()}
      >
        ↑
      </button>
      <button
        type="button"
        part="button"
        aria-label=${m.findNext}
        @click=${() => this.findNext()}
      >
        ↓
      </button>
      <button
        type="button"
        part="button"
        aria-label=${m.findClose}
        @click=${() => this.closeFind()}
      >
        ×
      </button>
    </div>`;
  }

  protected override render(): TemplateResult {
    const m = this.msg;
    const langLabel = this.languageLabel || this.langDef.label;
    const status = this.statusView();
    const checks =
      this.hasBuiltinChecks() ||
      !!this.validator ||
      this.merged.length > 0;
    const region =
      this.label || formatCodeView(m.region, { language: langLabel });
    const lines = this.rawLines;
    const total = lines.length;
    const loc = this.locale || this.ownerDocument.documentElement.lang || 'en';
    const blank = !this.streaming && this.visible.trim() === '';
    const collapsed = this.collapsible && this._collapsed;
    const virtual = this.virtualActive;
    const from = virtual ? Math.min(this._vStart, total) : 0;
    const to = virtual
      ? Math.min(this._vEnd, total)
      : collapsed
        ? this.collapseAfter
        : total;
    const indexes = Array.from(
      { length: Math.max(0, to - from) },
      (_, k) => from + k,
    );
    const gaps = virtual ? [] : this.diffGaps();
    const hiddenFold = virtual ? new Set<number>() : this.hiddenByFold();
    const items: Array<
      { line: number } | { gap: { start: number; end: number } }
    > = [];
    for (const i of indexes) {
      if (hiddenFold.has(i + 1)) continue;
      const g = gaps.find((x) => i >= x.start && i < x.end);
      if (!g) items.push({ line: i });
      else if (i === g.start) items.push({ gap: g });
    }
    const summary = this.diffSummary;
    return html`<div
      class="base"
      part="base"
      data-streaming=${this.streaming ? '' : nothing}
      data-stream-status=${this._streamStatus || nothing}
      data-focus=${[...this.parsedMarks.values()].includes('focus') ? '' : nothing}
    >
      ${
        this.noHeader || this.inline
          ? nothing
          : html`<div class="header" part="header">
              <span class="lang" part="language">${langLabel}</span>
              ${this.fileName ? html`<span class="file-name" part="file-name">${this.fileName}</span>` : nothing}
              ${this.showCount ? html`<span class="count" part="count">${countText(m, total, loc, 'linesOne', 'lines')}</span>` : nothing}
              <slot name="header-start"></slot>
              ${
                summary
                  ? html`<span
                        class="diff-summary"
                        part="diff-summary"
                        aria-label=${formatCodeView(m.diffSummary, summary)}
                        >+${summary.added} -${summary.removed}</span
                      >${this.fmtDiffInfo ? html`<span class="diff-badge" part="status diff-badge" role="status">${this.fmtDiffInfo.unchanged ? m.tokensUnchanged : m.tokensChanged}</span>` : nothing}`
                  : nothing
              }
              <span class="spacer"></span>
              ${
                checks
                  ? html`<slot name="status"
                      ><button
                        type="button"
                        class="status"
                        part="status"
                        data-state=${this.status}
                        data-severity=${status.severity || nothing}
                        data-glyph=${status.glyph}
                        aria-expanded=${this.merged.length ? String(this._problemsOpen) : nothing}
                        title=${this.status === 'valid' ? m.statusLimits : nothing}
                        @click=${() => {
                          if (this.merged.length)
                            this._problemsOpen = !this._problemsOpen;
                        }}
                      >
                        ${status.text}
                      </button></slot
                    >`
                  : nothing
              }
              <slot name="header-end"></slot>
              ${this.searchable ? html`<button type="button" part="button find-button" aria-expanded=${String(this._findOpen)} @click=${() => (this._findOpen ? this.closeFind() : this.openFind())}>${m.find}</button>` : nothing}
              ${this.renderActions()}
              ${this.explainable ? html`<button type="button" part="button explain-button" @click=${() => void this.explainStatement(0)}>${m.explain}</button>` : nothing}
              ${
                this.formatToggle && this.langDef.family === 'sql'
                  ? html`<button
                      type="button"
                      part="button format-button"
                      aria-pressed=${String(this.formatted)}
                      aria-disabled=${this.streaming ? 'true' : nothing}
                      ?disabled=${this.streaming}
                      title=${this.streaming ? m.formatWhenComplete : nothing}
                      @click=${() => this.toggleFormat()}
                    >
                      ${m.format}
                    </button>`
                  : nothing
              }
              ${this.expandable ? html`<button type="button" class="expand-button" part="button expand-button" aria-haspopup="dialog" aria-expanded=${String(this._full)} @click=${() => this.expand()}>${m.expandView}</button>` : nothing}
              ${this.downloadable ? html`<button type="button" part="button download-button" @click=${() => void this.download()}>${m.download}</button>` : nothing}
              ${
                this.noCopy
                  ? nothing
                  : html`<button
                      type="button"
                      part="button copy-button"
                      @click=${() => void this.copy()}
                    >
                      ${this._copied ? m.copied : m.copy}
                    </button>`
              }
            </div>`
      }
      ${this.renderFind()}
      ${
        this.jsonPath && this._path
          ? html`<div class="path-readout" part="path" role="status">
              <code>${this._path}</code>
              <button
                type="button"
                part="button path-button"
                @click=${() => {
                  void navigator.clipboard?.writeText(this._path).catch(() => undefined);
                  this.emit('code-view-action', { id: 'copy-path', path: this._path });
                }}
              >
                ${m.copyPath}
              </button>
            </div>`
          : nothing
      }
      ${this.renderFull()}
      ${
        this._problemsOpen && this.merged.length
          ? html`<ul class="problems" part="problems" aria-label=${m.problems}>
              ${this.merged.map(
                (d, i) =>
                  html`<li>
                    <button
                      type="button"
                      part="problem"
                      @click=${() => this.goToDiagnostic(i)}
                    >
                      <span aria-hidden="true"
                        >${d.severity === 'error' ? '×' : d.severity === 'warning' ? '!' : 'i'}</span
                      >
                      ${d.line}:${d.column} ${d.message}
                    </button>
                    ${this.problemActions(d).map(
                      (a) =>
                        html`<button
                          type="button"
                          part="button problem-action"
                          class="problem-action"
                          ?disabled=${a.disabled === true}
                          @click=${() =>
                            this.emit('code-view-action', {
                              id: a.id,
                              diagnostic: d,
                              text: this.visible,
                            })}
                        >
                          ${a.label}
                        </button>`,
                    )}
                  </li>`,
              )}
            </ul>`
          : nothing
      }
      <div
        class="scroller"
        part="scroller"
        id="scroller"
        data-diff-layout=${this.diffRows ? this.diffLayout : nothing}
        role=${this.inline ? nothing : 'region'}
        aria-label=${this.inline ? nothing : region}
        tabindex=${this.inline ? nothing : '0'}
        @keydown=${(e: KeyboardEvent) => this.onKeydown(e)}
        @scroll=${(e: Event) => this.onScroll(e)}
      >
        <div
          class="code"
          part="code"
          dir="ltr"
          role=${this.reading === 'lines' ? 'list' : nothing}
          data-layout=${this.diffRows ? this.diffLayout : nothing}
          data-ws=${this.showWhitespace ? '' : nothing}
          data-line-select=${this.lineSelect ? '' : nothing}
          @click=${(e: Event) => {
            this.onGutterClick(e as MouseEvent);
            this.onCodeClick(e);
          }}
          @mouseover=${(e: Event) => {
            this.onCodeOver(e);
            this.trackPath(e);
          }}
          @focusin=${(e: Event) => {
            this.onCodeOver(e);
            this.trackPath(e);
          }}
          @mouseleave=${() => this.occurrenceHighlight && this.highlightOccurrences(null)}
        >
          ${
            blank
              ? html`<div class="empty" part="placeholder" role="status">
                  ${this.placeholder || m.emptyCode}
                </div>`
              : html`${virtual ? html`<div class="vtop" aria-hidden="true"></div>` : nothing}${repeat(
                  items,
                  (it) => ('line' in it ? it.line : `gap${it.gap.start}`),
                  (it) =>
                    'line' in it
                      ? this.renderLine(it.line)
                      : html`<div class="diff-gap" part="diff-gap">
                          <button
                            type="button"
                            part="button"
                            @click=${() => {
                              this._diffOpen = new Set([
                                ...this._diffOpen,
                                it.gap.start,
                              ]);
                            }}
                          >
                            ${formatCodeView(m.showUnchanged, {
                              n: it.gap.end - it.gap.start,
                            })}
                          </button>
                        </div>`,
                )}${virtual ? html`<div class="vbottom" aria-hidden="true"></div>` : nothing}`
          }
        </div>
      </div>
      ${
        this._hover
          ? html`<div class="hover" part="hover" role="tooltip">
              ${this._hover.text}
            </div>`
          : nothing
      }
      ${
        this.collapsible
          ? html`<div class="collapse" part="collapse">
              <button
                type="button"
                part="button"
                aria-expanded=${String(!this._collapsed)}
                aria-controls="scroller"
                @click=${() => (this._collapsed = !this._collapsed)}
              >
                ${
                  this._collapsed
                    ? formatCodeView(m.collapsedLines, {
                        n: total - this.collapseAfter,
                      })
                    : m.expandedLines
                }
              </button>
            </div>`
          : nothing
      }
      ${
        this._streamStatus
          ? html`<div class="notice stream-notice" part="notice" role="status">
              ${formatCodeView(m.streamFailed, { n: total })}
            </div>`
          : nothing
      }
      ${
        this.truncatedFrom
          ? html`<div class="notice" part="notice">
              ${formatCodeView(m.truncated, { shown: this.visible.length, total: this.truncatedFrom })}
            </div>`
          : nothing
      }
      ${this.hiddenLines ? html`<div class="notice" part="notice">${formatCodeView(m.moreLines, { n: this.hiddenLines })}</div>` : nothing}
      ${
        this.annList.length
          ? html`<ul class="sr-only" aria-label="Annotations">
              ${this.annList.map((a) => html`<li>Line ${a.line}: ${a.message}</li>`)}
            </ul>`
          : nothing
      }
      ${
        this.calloutList().length
          ? html`<ol
              class="callout-legend"
              part="callout-legend"
              aria-label=${m.calloutLegend}
            >
              ${this.calloutList().map(
                (c) =>
                  html`<li id=${`cl-${c.n}`} tabindex="-1" data-n=${c.n}>
                    <span class="callout-text">${c.label}</span>
                    <button
                      type="button"
                      class="callout-back"
                      part="button"
                      aria-label=${formatCodeView(m.calloutBack, { n: c.n })}
                      @click=${() => this.focusCallout(`co-${c.n}`)}
                    >
                      ↑
                    </button>
                  </li>`,
              )}
            </ol>`
          : nothing
      }
      ${
        this._goto
          ? html`<div class="find goto" part="goto" role="search">
              <input
                type="number"
                class="goto-input"
                part="find-input"
                min="1"
                aria-label=${m.gotoLine}
                @keydown=${(e: KeyboardEvent) => {
                  if (e.key === 'Escape') this._goto = false;
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    this._goto = false;
                    this.focusLine(
                      Number((e.target as HTMLInputElement).value),
                    );
                  }
                }}
              />
            </div>`
          : nothing
      }
      ${
        this._sel
          ? html`<div class="sel-bar" part="sel-bar">
              <button
                type="button"
                part="button"
                @click=${() => void this.copySelectedLines()}
              >
                ${formatCodeView(m.copyLines, { a: this._sel[0], b: this._sel[1] })}
              </button>
            </div>`
          : nothing
      }
      ${
        this.inspect
          ? html`<div class="inspector" part="inspector" role="status">
                ${this._inspected || '-'}
              </div>
              <ul class="legend" part="legend">
                ${[
                  ...new Set(
                    this.tokenCache.lines.flat().map((t) => t.category),
                  ),
                ]
                  .filter((c) => c !== 'text')
                  .map(
                    (c) => html`<li><span class=${`t-${c}`}>${c}</span></li>`,
                  )}
              </ul>`
          : nothing
      }
      ${this.caption ? html`<div class="caption" part="caption">${this.caption}</div>` : nothing}
      <div class="footer" part="footer">
        <slot name="footer"></slot><slot name="explain"></slot>
      </div>
    </div>`;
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
