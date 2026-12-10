import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { codeView } from '@warlockcode/warui-core';
type CodeDiagnostic = codeView.CodeDiagnostic;
type CodeToken = codeView.CodeToken;
type FormatSqlOptions = codeView.FormatSqlOptions;
type LanguageDefinition = codeView.LanguageDefinition;
type LineRange = codeView.LineRange;
type LineTokens = codeView.LineTokens;
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import {
  codeViewMessages,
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
} = codeView;

export type WarCodeViewCopySource = 'visible' | 'raw' | 'formatted';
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
  diag?: CodeDiagnostic;
  index?: number;
}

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
    this.streaming = false;
    this.pendingStreamEnd = options.status ?? 'complete';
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
  async copy(): Promise<boolean> {
    const source = this.copySource;
    const text = this.copyText(source);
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
      await this.ownerDocument.defaultView?.navigator.clipboard.writeText(text);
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

  private copyText(source: WarCodeViewCopySource): string {
    if (source === 'raw') return this.code;
    if (source === 'formatted') {
      const r = tryFormatSql(this.code, this.sqlOptions());
      return r.ok ? r.text : this.code;
    }
    return this.visible;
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
      'code',
      'language',
      'dialect',
      'formatted',
      'formatOptions',
      'maxLength',
      'highlighter',
      'streaming',
    ];
    const modelChanged =
      modelKeys.some((k) => changed.has(k)) || this.rawLines.length === 0;
    if (changed.has('language') || changed.has('dialect') || modelChanged) {
      this.langDef = resolveLanguage(this.language, this.dialect);
    }
    if (modelChanged)
      this.rebuildModel(changed.has('streaming') && !this.streaming);
    if (changed.has('highlightLines') || modelChanged)
      this.highlighted = parseLineRanges(
        this.highlightLines,
        this.rawLines.length,
      );
    if (changed.has('maxHeight') || changed.has('height')) this.applySizes();
    this.rebuildDiagnostics();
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
    if (this.formatted && !this.streaming && this.langDef.family === 'sql') {
      const r = tryFormatSql(text, this.sqlOptions());
      result = {
        formatted: true,
        ok: r.ok,
        ...(r.reason ? { reason: r.reason } : {}),
      };
      if (r.ok) {
        text = r.text;
        formattedNow = true;
      }
    } else if (this.formatted && !this.streaming) {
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

    const lines = splitLines(text);
    const key = `${this.langDef.id}|${this.highlighter ? 'h' : ''}`;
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
    this.tokenCache = this.highlighter
      ? this.highlightWithPlugin(text, lines)
      : tokenizeLines(lines, this.langDef, this.tokenCache, from);
    void streamJustEnded;
    this._rev++;

    if (this.visible !== this.lastValidated) this.scheduleValidation();
  }

  private lastValidated = '\u0000';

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
    const merged = normalizeDiagnostics(
      [...(this.diagnostics ?? []), ...this.auto],
      this.rawLines,
    );
    this.merged = merged;
    this.byLine = new Map();
    for (const d of merged) {
      const list = this.byLine.get(d.line) ?? [];
      list.push(d);
      this.byLine.set(d.line, list);
    }
    const checkable = this.langDef.family === 'sql' && !this.noBuiltinChecks;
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

  private async runValidation(): Promise<void> {
    const text = this.visible;
    const run = ++this.validateRun;
    this.abort?.abort();
    this.abort = new AbortController();
    this.lastValidated = text;
    let auto: CodeDiagnostic[] = [];
    if (!this.noBuiltinChecks && this.langDef.family === 'sql')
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

  protected override updated(changed: PropertyValues): void {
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

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this.frame);
    clearTimeout(this.validateTimer);
    clearTimeout(this.copyTimer);
    this.abort?.abort();
  }

  // ---- rendering ---------------------------------------------------------------------------

  private summaryText(): string {
    const s = summarizeDiagnostics(this.merged);
    const m = this.msg;
    const parts: string[] = [];
    if (s.errors) parts.push(formatCodeView(m.errors, { n: s.errors }));
    if (s.warnings) parts.push(formatCodeView(m.warnings, { n: s.warnings }));
    if (s.infos) parts.push(formatCodeView(m.infos, { n: s.infos }));
    return parts.join(', ');
  }

  private statusView(): { text: string; glyph: string; severity: string } {
    const m = this.msg;
    const s = summarizeDiagnostics(this.merged);
    switch (this.status) {
      case 'valid':
        return { text: m.statusValid, glyph: '✓', severity: '' };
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
    const line = this.rawLines[i] ?? '';
    const tokens = this.tokenCache.lines[i] ?? [];
    const diags = (this.byLine.get(i + 1) ?? []).filter(
      (d) => d.endLine === undefined || d.endLine === d.line || true,
    );
    const cuts = new Set<number>([0, line.length]);
    for (const t of tokens) {
      cuts.add(t.start);
      cuts.add(t.end);
    }
    const ranges = diags.map((d) => {
      const start = d.column - 1;
      const end =
        d.endLine && d.endLine > d.line
          ? line.length
          : Math.max(start + 1, (d.endColumn ?? d.column + 1) - 1);
      cuts.add(Math.min(start, line.length));
      cuts.add(Math.min(end, line.length));
      return { d, start, end };
    });
    const points = [...cuts]
      .filter((p) => p >= 0 && p <= line.length)
      .sort((a, b) => a - b);
    const segs: Seg[] = [];
    let t = 0;
    for (let k = 0; k < points.length - 1; k++) {
      const a = points[k]!;
      const b = points[k + 1]!;
      if (b <= a) continue;
      while (t < tokens.length && tokens[t]!.end <= a) t++;
      const tok = tokens[t];
      const cat = tok && tok.start <= a && tok.end >= b ? tok.category : 'text';
      const range = ranges.find((r) => r.start <= a && r.end >= b);
      segs.push({
        text: line.slice(a, b),
        cat,
        ...(range ? { diag: range.d } : {}),
      });
    }
    return segs;
  }

  private renderLine(i: number): TemplateResult {
    const n = i + 1;
    const marks = this.byLine.get(n);
    const worst = marks?.[0]?.severity;
    const highlighted = this.highlighted.has(n);
    const current = this.current >= 0 && this.merged[this.current]?.line === n;
    const title = marks
      ?.map(
        (d) =>
          `${d.message}${d.code || d.source ? ` (${[d.code, d.source].filter(Boolean).join(', ')})` : ''}`,
      )
      .join('\n');
    return html`<div
      class="line"
      part=${`line${highlighted ? ' line-highlight' : ''}${worst ? ` line-${worst}` : ''}`}
      data-line=${n}
      ?data-highlight=${highlighted}
      ?data-current=${current}
      tabindex="-1"
    >
      <span class="gutter" part="gutter" aria-hidden="true"
        >${this.lineNumbers ? html`<span class="ln" part="line-number">${n}</span>` : nothing}<span
          class="mark"
          part="marker"
          data-severity=${worst ?? nothing}
          title=${title ?? nothing}
        ></span
      ></span>
      <span class="text" part="text"
        >${this.segments(i).map((s) =>
          s.diag
            ? html`<span
                class=${`t-${s.cat} d d-${s.diag.severity}`}
                part=${`token token-${s.cat} squiggle`}
                title=${`${s.diag.message}${s.diag.code || s.diag.source ? ` (${[s.diag.code, s.diag.source].filter(Boolean).join(', ')})` : ''}`}
                >${this.text(s.text)}</span
              >`
            : s.cat === 'text'
              ? this.text(s.text)
              : html`<span class=${`t-${s.cat}`} part=${`token token-${s.cat}`}
                  >${this.text(s.text)}</span
                >`,
        )}</span
      >
    </div>`;
  }

  private onKeydown(event: KeyboardEvent): void {
    if (event.key === 'F8' && this.merged.length) {
      event.preventDefault();
      if (event.shiftKey) this.previousProblem();
      else this.nextProblem();
    }
  }

  private toggleFormat(): void {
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

  protected override render(): TemplateResult {
    const m = this.msg;
    const langLabel = this.languageLabel || this.langDef.label;
    const status = this.statusView();
    const checks =
      this.langDef.family === 'sql' ||
      !!this.validator ||
      this.merged.length > 0;
    const region =
      this.label || formatCodeView(m.region, { language: langLabel });
    const lines = this.rawLines;
    return html`<div
      class="base"
      part="base"
      data-streaming=${this.streaming ? '' : nothing}
    >
      ${
        this.noHeader
          ? nothing
          : html`<div class="header" part="header">
              <span class="lang" part="language">${langLabel}</span>
              <slot name="header-start"></slot>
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
              ${
                this.formatToggle && this.langDef.family === 'sql'
                  ? html`<button
                      type="button"
                      part="button format-button"
                      aria-pressed=${String(this.formatted)}
                      @click=${() => this.toggleFormat()}
                    >
                      ${m.format}
                    </button>`
                  : nothing
              }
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
                  </li>`,
              )}
            </ul>`
          : nothing
      }
      <div
        class="scroller"
        part="scroller"
        role="region"
        aria-label=${region}
        tabindex="0"
        @keydown=${(e: KeyboardEvent) => this.onKeydown(e)}
      >
        <div class="code" part="code" dir="ltr">
          ${repeat(
            lines,
            (_, i) => i,
            (_, i) => this.renderLine(i),
          )}
        </div>
      </div>
      ${
        this.truncatedFrom
          ? html`<div class="notice" part="notice">
              ${formatCodeView(m.truncated, { shown: this.visible.length, total: this.truncatedFrom })}
            </div>`
          : nothing
      }
      <div class="footer" part="footer"><slot name="footer"></slot></div>
    </div>`;
  }
}

defineWarElement('code-view', WarCodeView);

declare global {
  interface HTMLElementTagNameMap {
    'war-code-view': WarCodeView;
  }
}
