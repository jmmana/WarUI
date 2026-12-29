import type { MdAstNode, MdAstRoot, MdPoint } from './md-ast.js';
import type {
  MdContainerRenderer,
  MdHeading,
  MdHtmlPolicy,
  MdOutlineEntry,
  MdRenderOptions,
  MdRendered,
} from './md-render.js';
import type {
  MdDialect,
  MdExtOptionMap,
  MdExtensionConfig,
  MdExtensionName,
  MdPreset,
} from './md-parse.js';
import type { MdFrontMatter } from './md-frontmatter.js';
import type { MdRemoval } from './md-sanitize.js';

export type WarMarkdownEditorMode = 'source' | 'wysiwyg' | 'split' | 'preview';

/** A mode, or one of the view layouts `edit` (source only) and `tabbed` (Write / Preview). */
export type WarMarkdownEditorViewMode =
  | WarMarkdownEditorMode
  | 'edit'
  | 'tabbed';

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

/** What `getPreviewHtml()` puts in the HTML. */
export interface WarMarkdownEditorExportOptions {
  /** A whole document with a title and a language instead of a fragment. */
  standalone?: boolean;
  /** Adds the preview's styles; on by default for a standalone document. */
  inlineStyles?: boolean;
  /** Keeps the attributes that map the HTML back to the source. */
  includeSourceMap?: boolean;
  /** Writes pictures into the HTML; those that cannot be read keep their address. */
  embedImages?: boolean;
  /** How long to wait for one picture, in milliseconds. */
  timeoutMs?: number;
}

export interface WarMarkdownEditorPreviewStats {
  durationMs: number;
  blocks: number;
  reused: number;
  rendered: number;
  length: number;
  /** The source lines of the blocks this render built. */
  changedBlocks: { startLine: number; endLine: number }[];
}

export type WarMarkdownEditorKeyBindings = Record<string, string>;

export interface WarMarkdownEditorShortcutDetail {
  action: string;
  binding: string;
  event: KeyboardEvent;
}

/** How `findMatches()` and the find bar read a query. */
export interface WarMarkdownEditorFindOptions {
  matchCase?: boolean;
  wholeWord?: boolean;
  /** `cafe` also finds `café`. */
  ignoreDiacritics?: boolean;
  /** The query is a JavaScript regular expression; the replacement may use `$1`, `$&` and `$$`. */
  useRegex?: boolean;
}

/** One match: offsets into the markdown, its line counted from 1, and the captured groups. */
export interface WarMarkdownEditorFindMatch {
  start: number;
  end: number;
  line: number;
  text: string;
  groups: string[];
}

/** Detail of `war-find-change`. `current` counts from 1 and is 0 when there is no match. */
export interface WarMarkdownEditorFindChangeDetail {
  open: boolean;
  query: string;
  options: WarMarkdownEditorFindOptions;
  total: number;
  current: number;
  error: string | undefined;
  match: WarMarkdownEditorFindMatch | undefined;
}

/** Detail of `war-replace`. */
export interface WarMarkdownEditorReplaceDetail {
  count: number;
  query: string;
  replacement: string;
}
