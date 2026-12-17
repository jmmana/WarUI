import * as codeView from '@warlockcode/warui-core/code-view';

export type CodeDiagnostic = codeView.CodeDiagnostic;

export type CodeToken = codeView.CodeToken;

export type FormatSqlOptions = codeView.FormatSqlOptions;

export type LanguageDefinition = codeView.LanguageDefinition;

export type LineRange = codeView.LineRange;

export type LineTokens = codeView.LineTokens;

export type DiffLine = codeView.DiffLine;

export type SchemaDef = codeView.SchemaDef;

export type TokenOverlay = codeView.TokenOverlay;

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

export type WarCodeViewCopySource =
  | 'visible'
  | 'raw'
  | 'formatted'
  | 'markdown'
  | 'before'
  | 'after'
  | 'html'
  | 'image';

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

export interface Seg {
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
