import { type MdPosition } from './md-ast.js';
import { type MdBlock, type MdDocument } from './md-parse.js';
import { type MdHeadingIds } from './md-render-headings.js';
import {
  mdSafeAttributes,
  mdSafeTags,
  type MdSanitizeReport,
} from './md-sanitize.js';

export type MdHtmlPolicy =
  'escape' | 'strip' | 'sanitize' | 'allowlist' | 'allow';

export type MdHeading = Extract<MdBlock, { t: 'heading' }>;

export interface MdOutlineEntry {
  /** The GitHub-style anchor of the heading, also when the preview carries no ids. */
  slug: string;
  /** Where the heading's line starts in the markdown. */
  offset: number;
  level: number;
  text: string;
  id: string;
  line: number;
  children: MdOutlineEntry[];
}

export interface MdContainerPosition {
  start: { line: number; column: number };
  end: { line: number; column: number };
}

export interface MdContainerContext {
  name: string;
  args: string;
  /** The rendered HTML of the container body. */
  children: string;
  node: Extract<MdBlock, { t: 'container' }>;
  position: MdContainerPosition;
}

/** Returns the HTML of one container, or undefined to use the default markup. */
export type MdContainerRenderer = (
  ctx: MdContainerContext,
) => string | undefined;

export interface MdRenderOptions {
  /** Source ranges of blocks; when given, blocks carry data-sourcepos. */
  positions?: ReadonlyMap<MdBlock, MdPosition>;
  /** Renderers of registered container names. */
  containers?: ReadonlyMap<string, MdContainerRenderer>;
  html?: MdHtmlPolicy;
  protocols?: readonly string[];
  linkRel?: string;
  linkTarget?: string;
  /** Adds data-line attributes to blocks so the preview can map back to the source. */
  lines?: boolean;
  baseUrl?: string;
  resolveUrl?: (url: string, kind: 'link' | 'image') => string;
  headingIdPrefix?: string;
  /** Overrides the dialect's headingIds switch. */
  headingIds?: boolean;
  /** Builds the slug of a heading from its plain text and AST node. */
  slugify?: (text: string, node: MdHeading) => string;
  /** Prefix of the ids generated for task labels and footnotes. */
  idPrefix?: string;
  allowDataImages?: boolean;
  /** Replaces the HTML of one node; return undefined to keep the default. */
  nodeRenderer?: (block: MdBlock, html: string) => string | undefined;
  /** Replaces an allowed link; return undefined to keep the default. */
  linkRenderer?: (
    link: { href: string; title?: string },
    html: string,
  ) => string | undefined;
  /** Renders the body of a fenced code block (highlighters plug in here). Must return safe HTML. */
  codeRenderer?: (
    code: string,
    lang: string,
    info: string,
  ) => string | undefined;
  report?: MdSanitizeReport;
  /** Extra tags and attributes the sanitize policy keeps; script, style and on* attributes never survive. */
  allowlist?: {
    tags?: readonly string[];
    attributes?: Readonly<Record<string, readonly string[]>>;
  };
  /** Render frontmatter and footnote definitions too (rich editing keeps every line). */
  keepAll?: boolean;
}

export interface MdRendered {
  html: string;
  doc: MdDocument;
  headings: {
    level: number;
    text: string;
    id: string;
    line: number;
    node: MdHeading;
  }[];
  footnotes: {
    label: string;
    number: number;
    refCount: number;
    node: Extract<MdBlock, { t: 'footdef' }>;
  }[];
}

export interface Ctx {
  doc: MdDocument;
  opts: MdRenderOptions;
  headingIds: MdHeadingIds;
  headings: MdRendered['headings'];
  footOrder: string[];
  footRefs: Map<string, number>;
  defs: Extract<MdBlock, { t: 'footdef' }>[];
  cur?: { line: number; raw: string; cursor: number };
  report: MdSanitizeReport;
}

export const RENDERED = {
  tags: [...mdSafeTags, 'input', 'section', 'dl', 'dt', 'dd', 'abbr'],
  attributes: {
    ...mdSafeAttributes,
    '*': [
      ...(mdSafeAttributes['*'] ?? []),
      'data-line',
      'data-end',
      'data-sourcepos',
      'data-math',
      'data-container',
      'data-kind',
      'data-icon',
      'aria-hidden',
      'data-footnote',
      'role',
      'aria-label',
    ],
    input: [
      'type',
      'checked',
      'disabled',
      'class',
      'data-task-line',
      'aria-labelledby',
    ],
    div: ['tabindex'],
    code: ['class'],
    table: [],
  },
};
