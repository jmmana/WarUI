import { type MdDialect } from './md-dialect.js';
import { type MdFrontMatter } from './md-frontmatter.js';

export type MdAlign = 'left' | 'right' | 'center' | null;

/** Start and end index of an inline node in the source string it was parsed from. */
export type MdSpan = [start: number, end: number];

export type MdInline = MdInlineShape & { pos?: MdSpan };

export type MdInlineShape =
  | { t: 'text'; v: string }
  | { t: 'code'; v: string }
  | { t: 'em' | 'strong' | 'del'; c: MdInline[] }
  | { t: 'link'; href: string; title?: string; c: MdInline[]; auto?: boolean }
  | { t: 'image'; src: string; alt: string; title?: string }
  | { t: 'br' }
  | { t: 'html'; v: string }
  | { t: 'footref'; id: string }
  | { t: 'math'; v: string }
  | { t: 'abbr'; v: string; title: string }
  | { t: 'emoji'; name: string; v: string };

export interface MdListItem {
  task: boolean | null;
  children: MdBlock[];
  line: number;
}

export type MdBlock = { line: number; end: number } & (
  | {
      t: 'heading';
      level: number;
      c: MdInline[];
      raw: string;
      setext?: boolean;
    }
  | { t: 'paragraph'; c: MdInline[]; raw: string }
  | {
      t: 'code';
      lang: string;
      info: string;
      text: string;
      fenced: boolean;
      closed: boolean;
      fence: string;
    }
  | { t: 'quote'; children: MdBlock[] }
  | {
      t: 'list';
      ordered: boolean;
      start: number;
      delim: string;
      tight: boolean;
      items: MdListItem[];
    }
  | {
      t: 'table';
      align: MdAlign[];
      head: MdInline[][];
      rows: MdInline[][][];
      source: string[][];
    }
  | { t: 'hr'; marker: string }
  | { t: 'html'; v: string }
  | { t: 'footdef'; id: string; children: MdBlock[] }
  | {
      t: 'deflist';
      items: { term: MdInline[]; termRaw: string; defs: MdBlock[][] }[];
    }
  | { t: 'container'; name: string; title: string; children: MdBlock[] }
  | {
      t: 'admonition';
      kind: string;
      /** The title written by the author; empty when the default label applies. */
      title: string;
      /** open and closed make the callout collapsible through details and summary. */
      collapsible: 'open' | 'closed' | null;
      syntax: 'container' | 'quote';
      children: MdBlock[];
    }
  | { t: 'math'; v: string }
  | { t: 'frontmatter'; format: 'yaml' | 'toml'; v: string }
);

export interface MdDocument {
  blocks: MdBlock[];
  refs: Map<string, { href: string; title?: string }>;
  abbrs: Map<string, string>;
  footnotes: string[];
  diagnostics: MdDiagnostic[];
  /** Links created from bare URLs, www hosts and email addresses. */
  autolinks: { href: string; text: string; kind: 'url' | 'www' | 'email' }[];
  frontMatter: MdFrontMatter | null;
  dialect: MdDialect;
  lineCount: number;
}

export interface MdDiagnostic {
  line: number;
  code: string;
  message: string;
}
