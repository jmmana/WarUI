/**
 * In-house markdown parser for WarMarkdownEditor. Pure functions, no DOM.
 * Every block carries its source line range so previews can map back to the source.
 */

import {
  mdReadFrontMatter,
  type MdFrontMatter,
  type MdFrontMatterFormat,
  type MdFrontMatterParser,
} from './md-frontmatter.js';

export type MdAlign = 'left' | 'right' | 'center' | null;

/** Start and end index of an inline node in the source string it was parsed from. */
export type MdSpan = [start: number, end: number];

export type MdInline = MdInlineShape & { pos?: MdSpan };

type MdInlineShape =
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

/** Per-extension options; an extension is enabled by giving options unless `enabled` is false. */
export interface MdExtOptionMap {
  strikethrough: { singleTilde: boolean };
  taskLists: { interactive: boolean };
  autolinks: { protocols: string[] };
  footnotes: { idPrefix: string; sectionLabel: string };
  definitionLists: { tight: boolean };
  abbreviations: { globals: Record<string, string> };
  containers: { unknown: 'div' | 'paragraph' | 'strip' };
  admonitions: {
    types: Record<string, { label: string; icon: string }>;
    syntax: 'both' | 'container' | 'quote';
  };
  frontMatter: {
    formats: MdFrontMatterFormat[];
    parser?: MdFrontMatterParser;
  };
  tables: {
    alignmentMode: 'class' | 'attribute' | 'style';
    scrollable: boolean;
    label: string;
  };
}

export type MdExtensionConfig = {
  [K in keyof MdExtOptionMap]?:
    boolean | (Partial<MdExtOptionMap[K]> & { enabled?: boolean });
} & Partial<Record<MdExtensionName, boolean | { enabled?: boolean }>>;

export const mdDefaultOptions: MdExtOptionMap = {
  strikethrough: { singleTilde: false },
  taskLists: { interactive: false },
  autolinks: { protocols: ['http', 'https'] },
  footnotes: { idPrefix: '', sectionLabel: 'Footnotes' },
  definitionLists: { tight: true },
  abbreviations: { globals: {} },
  containers: { unknown: 'div' },
  admonitions: {
    types: {
      note: { label: 'Note', icon: 'info' },
      tip: { label: 'Tip', icon: 'lightbulb' },
      important: { label: 'Important', icon: 'star' },
      warning: { label: 'Warning', icon: 'alert' },
      caution: { label: 'Caution', icon: 'alert' },
      danger: { label: 'Danger', icon: 'octagon' },
      info: { label: 'Info', icon: 'info' },
    },
    syntax: 'both',
  },
  frontMatter: { formats: ['yaml', 'toml'] },
  tables: { alignmentMode: 'class', scrollable: true, label: 'Table' },
};

export interface MdDialect {
  options: MdExtOptionMap;
  tables: boolean;
  strikethrough: boolean;
  taskLists: boolean;
  autolinks: boolean;
  footnotes: boolean;
  definitionLists: boolean;
  abbreviations: boolean;
  containers: boolean;
  admonitions: boolean;
  frontMatter: boolean;
  math: boolean;
  emoji: boolean;
  headingIds: boolean;
}

export type MdPreset = 'commonmark' | 'gfm' | 'extended';

const OFF: MdDialect = {
  options: mdDefaultOptions,
  tables: false,
  strikethrough: false,
  taskLists: false,
  autolinks: false,
  footnotes: false,
  definitionLists: false,
  abbreviations: false,
  containers: false,
  admonitions: false,
  frontMatter: false,
  math: false,
  emoji: false,
  headingIds: true,
};

export const mdPresets: Record<MdPreset, MdDialect> = {
  commonmark: { ...OFF },
  gfm: {
    ...OFF,
    tables: true,
    strikethrough: true,
    taskLists: true,
    autolinks: true,
    footnotes: true,
  },
  extended: {
    options: mdDefaultOptions,
    tables: true,
    strikethrough: true,
    taskLists: true,
    autolinks: true,
    footnotes: true,
    definitionLists: true,
    abbreviations: true,
    containers: true,
    admonitions: true,
    frontMatter: true,
    math: false,
    emoji: false,
    headingIds: true,
  },
};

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

/** Resolves a preset name case-insensitively; unknown names are undefined. */
export function mdPresetName(name: unknown): MdPreset | undefined {
  const key = typeof name === 'string' ? name.trim().toLowerCase() : '';
  return Object.hasOwn(mdPresets, key) ? (key as MdPreset) : undefined;
}

/** The extension flags a dialect resolves to, in the order they are documented. */
export const mdExtensionNames = [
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
  'math',
  'emoji',
] as const;
export type MdExtensionName = (typeof mdExtensionNames)[number];

/** Resolution order: the preset, then explicit overrides, then per-extension options. */
/** Extensions that need another one to work; enabling the first brings the second along. */
export const mdExtensionRequires: Partial<
  Record<MdExtensionName, readonly MdExtensionName[]>
> = { admonitions: ['containers'] };

export function mdResolveDialect(
  preset: string | undefined,
  overrides: Partial<MdDialect> | undefined,
  extensions?: MdExtensionConfig,
): MdDialect {
  const base = mdPresets[mdPresetName(preset) ?? 'commonmark'];
  const out: MdDialect = {
    ...base,
    ...overrides,
    options: { ...base.options, ...overrides?.options },
  };
  const flags = out as unknown as Record<string, unknown>;
  const options = out.options as unknown as Record<string, object>;
  for (const [name, value] of Object.entries(extensions ?? {})) {
    if (!(mdExtensionNames as readonly string[]).includes(name)) continue;
    if (typeof value === 'boolean') flags[name] = value;
    else if (value && typeof value === 'object') {
      const { enabled, ...rest } = value;
      flags[name] = enabled ?? true;
      if (name in options) options[name] = { ...options[name], ...rest };
    }
  }
  return out;
}

const FENCE = /^( {0,3})(`{3,}|~{3,})\s*(.*)$/;
const ATX = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/;
const HR = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const ITEM = /^( {0,3})([-*+]|\d{1,9}[.)])( +|\t|$)(.*)$/;
const DELIM = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;
const HTMLSTART = /^ {0,3}<(?:\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s[^>]*)?\/?>|!--)/;
const REFDEF =
  /^ {0,3}\[([^\]^][^\]]*)\]:\s*(\S+)(?:\s+(?:"([^"]*)"|'([^']*)'|\(([^)]*)\)))?\s*$/;
const FOOTDEF = /^ {0,3}\[\^([^\]\s]+)\]:\s?(.*)$/;
const ABBRDEF = /^ {0,3}\*\[([^\]]+)\]:\s*(.+)$/;

const expandTabs = (line: string): string => {
  if (!line.includes('\t')) return line;
  let out = '';
  let col = 0;
  let lead = true;
  for (const ch of line) {
    if (ch === '\t' && lead) {
      const n = 4 - (col % 4);
      out += ' '.repeat(n);
      col += n;
    } else {
      if (ch !== ' ') lead = false;
      out += ch;
      col++;
    }
  }
  return out;
};

const indentOf = (line: string): number => /^ */.exec(line)![0].length;
const isBlank = (line: string): boolean => line.trim() === '';

export function mdNormalizeEol(text: string): string {
  return text.replace(/\r\n?/g, '\n');
}

export function mdParse(
  source: string,
  dialect: MdDialect = mdPresets.gfm,
): MdDocument {
  const text = mdNormalizeEol(source).replace(/^\uFEFF/, '');
  const lines = text.split('\n').map(expandTabs);
  const doc: MdDocument = {
    blocks: [],
    refs: new Map(),
    abbrs: new Map(
      dialect.abbreviations
        ? Object.entries(dialect.options.abbreviations.globals)
        : [],
    ),
    footnotes: [],
    diagnostics: [],
    autolinks: [],
    frontMatter: null,
    dialect,
    lineCount: lines.length,
  };
  let start = 0;
  if (dialect.frontMatter) {
    const fm = readFrontMatter(lines, dialect.options.frontMatter.formats);
    if (fm) {
      doc.blocks.push(fm.block);
      const b = fm.block as Extract<MdBlock, { t: 'frontmatter' }>;
      doc.frontMatter = mdReadFrontMatter(
        b.v,
        b.format,
        dialect.options.frontMatter.parser,
      );
      start = fm.next;
    }
  }
  collectDefinitions(lines, start, doc);
  const raw = lines.slice(start);
  doc.blocks.push(...parseBlocks(raw, start, doc));
  return doc;
}

/** Reference and abbreviation definitions may follow their uses, so they are read first. */
function collectDefinitions(
  lines: string[],
  from: number,
  doc: MdDocument,
): void {
  let fence = '';
  for (let i = from; i < lines.length; i++) {
    const l = lines[i]!;
    const f = FENCE.exec(l);
    if (f) {
      if (!fence) fence = f[2]![0]!;
      else if (f[2]![0] === fence && !f[3]!.trim()) fence = '';
      continue;
    }
    if (fence || indentOf(l) >= 4) continue;
    const ref = REFDEF.exec(l);
    if (ref && !/^\s*\[\^/.test(l)) {
      const key = ref[1]!.toLowerCase().replace(/\s+/g, ' ');
      if (!doc.refs.has(key))
        doc.refs.set(key, {
          href: ref[2]!.replace(/^<|>$/g, ''),
          title: ref[3] ?? ref[4] ?? ref[5],
        });
      continue;
    }
    if (doc.dialect.abbreviations) {
      const a = ABBRDEF.exec(l);
      if (a) doc.abbrs.set(a[1]!, a[2]!.trim());
    }
  }
}

function readFrontMatter(
  lines: string[],
  formats: readonly MdFrontMatterFormat[],
): { block: MdBlock; next: number } | null {
  const open = lines[0]?.trim();
  if (
    (open !== '---' || !formats.includes('yaml')) &&
    (open !== '+++' || !formats.includes('toml'))
  )
    return null;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i]!.trim() === open) {
      return {
        block: {
          t: 'frontmatter',
          format: open === '---' ? 'yaml' : 'toml',
          v: lines.slice(1, i).join('\n'),
          line: 0,
          end: i + 1,
        },
        next: i + 1,
      };
    }
  }
  return null;
}

function startsBlock(line: string, doc: MdDocument, inPara: boolean): boolean {
  if (line.length > 4096) return false;
  if (FENCE.test(line) || ATX.test(line) || HR.test(line)) return true;
  if (/^ {0,3}>/.test(line)) return true;
  const m = ITEM.exec(line);
  if (m) {
    if (!inPara) return true;
    // A list can only interrupt a paragraph when it is not empty and an ordered list starts at 1.
    return (
      m[4]!.trim() !== '' && (/^[-*+]/.test(m[2]!) || /^1[.)]/.test(m[2]!))
    );
  }
  if (doc.dialect.containers && /^:{3,}\s*\S*/.test(line)) return true;
  if (doc.dialect.math && /^\s*\$\$/.test(line)) return true;
  if (doc.dialect.footnotes && FOOTDEF.test(line)) return true;
  return (
    HTMLSTART.test(line) &&
    !/^ {0,3}<(?:a|span|em|strong|b|i|code)\b/i.test(line)
  );
}

/** Reads a container name such as warning or note- as an admonition type, when that type is known. */
function admonitionOf(
  name: string,
  doc: MdDocument,
): { kind: string; collapsible: 'closed' | null } | null {
  if (!doc.dialect.admonitions) return null;
  const syntax = doc.dialect.options.admonitions.syntax;
  if (syntax === 'quote') return null;
  const lower = name.toLowerCase();
  const types = doc.dialect.options.admonitions.types;
  if (types[lower]) return { kind: lower, collapsible: null };
  if (lower.endsWith('-') && types[lower.slice(0, -1)])
    return { kind: lower.slice(0, -1), collapsible: 'closed' };
  return null;
}

function parseBlocks(
  lines: string[],
  base: number,
  doc: MdDocument,
): MdBlock[] {
  const out: MdBlock[] = [];
  let i = 0;
  let seen = -1;
  const n = lines.length;
  while (i < n) {
    // No block may leave the cursor where it was: that would never end.
    if (i <= seen) {
      i = seen + 1;
      continue;
    }
    seen = i;
    const line = lines[i]!;
    if (isBlank(line)) {
      i++;
      continue;
    }
    // Fenced code.
    const fence = FENCE.exec(line);
    if (fence && !(fence[2]![0] === '`' && fence[3]!.includes('`'))) {
      const marker = fence[2]!;
      const indent = fence[1]!.length;
      const info = fence[3]!.trim();
      const body: string[] = [];
      let j = i + 1;
      let closed = false;
      while (j < n) {
        const t = lines[j]!.trim();
        if (
          t.length >= marker.length &&
          t[0] === marker[0] &&
          new RegExp(
            `^${marker[0] === '`' ? '`' : '~'}{${marker.length},}$`,
          ).test(t) &&
          indentOf(lines[j]!) < 4
        ) {
          closed = true;
          j++;
          break;
        }
        body.push(lines[j]!.slice(Math.min(indent, indentOf(lines[j]!))));
        j++;
      }
      out.push({
        t: 'code',
        lang: info.split(/\s+/)[0] ?? '',
        info,
        text: body.join('\n'),
        fenced: true,
        closed,
        fence: marker,
        line: base + i,
        end: base + j,
      });
      if (!closed)
        doc.diagnostics.push({
          line: base + i,
          code: 'unclosed-fence',
          message: 'Code fence is never closed',
        });
      i = j;
      continue;
    }
    // Math block.
    if (doc.dialect.math && /^\s*\$\$/.test(line)) {
      const first = line.trim().slice(2);
      if (first.endsWith('$$') && first.length >= 2) {
        out.push({
          t: 'math',
          v: first.slice(0, -2).trim(),
          line: base + i,
          end: base + i + 1,
        });
        i++;
        continue;
      }
      const body: string[] = first ? [first] : [];
      let j = i + 1;
      while (j < n && !lines[j]!.trim().endsWith('$$')) body.push(lines[j++]!);
      if (j < n) {
        const last = lines[j]!.trim().slice(0, -2);
        if (last) body.push(last);
        j++;
      }
      out.push({
        t: 'math',
        v: body.join('\n'),
        line: base + i,
        end: base + j,
      });
      i = j;
      continue;
    }
    // ATX heading.
    const atx = ATX.exec(line);
    if (atx) {
      const raw = atx[2] ?? '';
      out.push({
        t: 'heading',
        level: atx[1]!.length,
        c: parseInline(raw, doc),
        raw,
        line: base + i,
        end: base + i + 1,
      });
      i++;
      continue;
    }
    if (HR.test(line)) {
      out.push({
        t: 'hr',
        marker: line.trim(),
        line: base + i,
        end: base + i + 1,
      });
      i++;
      continue;
    }
    // Block quote.
    if (/^ {0,3}>/.test(line)) {
      const inner: string[] = [];
      let j = i;
      while (j < n) {
        const l = lines[j]!;
        if (/^ {0,3}>/.test(l)) inner.push(l.replace(/^ {0,3}> ?/, ''));
        else if (
          !isBlank(l) &&
          inner.length &&
          !isBlank(inner[inner.length - 1]!) &&
          !startsBlock(l, doc, true)
        )
          inner.push(l);
        else break;
        j++;
      }
      const alert =
        doc.dialect.admonitions &&
        doc.dialect.options.admonitions.syntax !== 'container'
          ? /^ {0,3}\[!([A-Za-z][\w-]*)\]([+-])?[ \t]*(.*)$/.exec(
              inner[0] ?? '',
            )
          : null;
      const kind = alert?.[1]!.toLowerCase() ?? '';
      if (alert && doc.dialect.options.admonitions.types[kind]) {
        out.push({
          t: 'admonition',
          kind,
          title: alert[3]!.trim(),
          collapsible:
            alert[2] === '+' ? 'open' : alert[2] === '-' ? 'closed' : null,
          syntax: 'quote',
          children: parseBlocks(inner.slice(1), base + i + 1, doc),
          line: base + i,
          end: base + j,
        });
        i = j;
        continue;
      }
      out.push({
        t: 'quote',
        children: parseBlocks(inner, base + i, doc),
        line: base + i,
        end: base + j,
      });
      i = j;
      continue;
    }
    // Admonition / custom container.
    if (doc.dialect.containers || doc.dialect.admonitions) {
      const c = /^(:{3,})\s*([\w-]+)?\s*(.*)$/.exec(line);
      const adm = c?.[2] ? admonitionOf(c[2], doc) : null;
      if (c && c[2] && (doc.dialect.containers || adm)) {
        const body: string[] = [];
        let j = i + 1;
        let fence = '';
        while (j < n) {
          const l = lines[j]!;
          const f = /^ {0,3}(`{3,}|~{3,})/.exec(l);
          if (fence) {
            if (f && f[1]![0] === fence[0] && f[1]!.length >= fence.length)
              fence = '';
          } else if (f) fence = f[1]!;
          else if (/^\s*(:{3,})\s*$/.test(l) && l.trim().length >= c[1]!.length)
            break;
          body.push(l);
          j++;
        }
        const closed = j < n;
        if (!closed)
          doc.diagnostics.push({
            line: base + i,
            code: 'unclosed-container',
            message: 'Container is never closed',
          });
        if (adm) {
          out.push({
            t: 'admonition',
            kind: adm.kind,
            title: c[3]!.trim(),
            collapsible: adm.collapsible,
            syntax: 'container',
            children: parseBlocks(body, base + i + 1, doc),
            line: base + i,
            end: base + j + (closed ? 1 : 0),
          });
          i = j + (closed ? 1 : 0);
          continue;
        }
        out.push({
          t: 'container',
          name: c[2],
          title: c[3]!.trim(),
          children: parseBlocks(body, base + i + 1, doc),
          line: base + i,
          end: base + j + (closed ? 1 : 0),
        });
        i = j + (closed ? 1 : 0);
        continue;
      }
    }
    // List.
    const item = ITEM.exec(line);
    if (item) {
      const r = parseList(lines, i, base, doc);
      out.push(r.block);
      i = r.next;
      continue;
    }
    // Footnote definition.
    if (doc.dialect.footnotes) {
      const f = FOOTDEF.exec(line);
      if (f) {
        const body = [f[2]!];
        let j = i + 1;
        while (
          j < n &&
          (isBlank(lines[j]!)
            ? isBlank(lines[j]!) && j + 1 < n && indentOf(lines[j + 1]!) >= 4
            : indentOf(lines[j]!) >= 4)
        ) {
          body.push(lines[j]!.replace(/^ {1,4}/, ''));
          j++;
        }
        doc.footnotes.push(f[1]!);
        out.push({
          t: 'footdef',
          id: f[1]!,
          children: parseBlocks(body, base + i, doc),
          line: base + i,
          end: base + j,
        });
        i = j;
        continue;
      }
    }
    if (doc.dialect.abbreviations) {
      const a = ABBRDEF.exec(line);
      if (a) {
        doc.abbrs.set(a[1]!, a[2]!.trim());
        i++;
        continue;
      }
    }
    // Reference definition.
    const ref = REFDEF.exec(line);
    if (ref && !/^\[\^/.test(line.trim())) {
      const key = ref[1]!.toLowerCase().replace(/\s+/g, ' ');
      if (!doc.refs.has(key))
        doc.refs.set(key, {
          href: ref[2]!.replace(/^<|>$/g, ''),
          title: ref[3] ?? ref[4] ?? ref[5],
        });
      i++;
      continue;
    }
    // Indented code.
    if (indentOf(line) >= 4) {
      const body: string[] = [];
      let j = i;
      while (j < n && (indentOf(lines[j]!) >= 4 || isBlank(lines[j]!))) {
        body.push(lines[j]!.slice(4));
        j++;
      }
      while (body.length && isBlank(body[body.length - 1]!)) {
        body.pop();
        j--;
      }
      out.push({
        t: 'code',
        lang: '',
        info: '',
        text: body.join('\n'),
        fenced: false,
        closed: true,
        fence: '',
        line: base + i,
        end: base + j,
      });
      i = j;
      continue;
    }
    // Table.
    if (
      doc.dialect.tables &&
      line.includes('|') &&
      i + 1 < n &&
      DELIM.test(lines[i + 1]!) &&
      lines[i + 1]!.includes('-') &&
      splitRow(line).length === splitRow(lines[i + 1]!).length
    ) {
      const align = splitRow(lines[i + 1]!).map((c): MdAlign => {
        const l = c.startsWith(':');
        const r = c.endsWith(':');
        return l && r ? 'center' : r ? 'right' : l ? 'left' : null;
      });
      const headSrc = splitRow(line);
      const rowsSrc: string[][] = [];
      let j = i + 2;
      while (
        j < n &&
        !isBlank(lines[j]!) &&
        !startsBlock(lines[j]!, doc, true)
      ) {
        const cells = splitRow(lines[j]!);
        while (cells.length < align.length) cells.push('');
        rowsSrc.push(cells.slice(0, align.length));
        j++;
      }
      out.push({
        t: 'table',
        align,
        head: headSrc.map((c) => parseInline(c, doc)),
        rows: rowsSrc.map((r) => r.map((c) => parseInline(c, doc))),
        source: [headSrc, ...rowsSrc],
        line: base + i,
        end: base + j,
      });
      i = j;
      continue;
    }
    // HTML block.
    if (
      HTMLSTART.test(line) &&
      !/^ {0,3}<(?:a|span|em|strong|b|i|code)\b/i.test(line)
    ) {
      const body: string[] = [];
      let j = i;
      while (j < n && !isBlank(lines[j]!)) body.push(lines[j++]!);
      out.push({
        t: 'html',
        v: body.join('\n'),
        line: base + i,
        end: base + j,
      });
      i = j;
      continue;
    }
    // Paragraph (with setext heading and definition list detection).
    const para: string[] = [line];
    let j = i + 1;
    let setext = 0;
    while (j < n) {
      const l = lines[j]!;
      if (isBlank(l)) break;
      if (/^ {0,3}=+\s*$/.test(l)) {
        setext = 1;
        j++;
        break;
      }
      if (/^ {0,3}-+\s*$/.test(l)) {
        setext = 2;
        j++;
        break;
      }
      if (startsBlock(l, doc, true)) break;
      if (doc.dialect.definitionLists && /^ {0,3}:\s+/.test(l)) break;
      if (
        doc.dialect.tables &&
        l.includes('|') &&
        j + 1 < n &&
        DELIM.test(lines[j + 1]!) &&
        lines[j + 1]!.includes('-')
      )
        break;
      para.push(l);
      j++;
    }
    if (setext) {
      const raw = para.map((l) => l.trim()).join(' ');
      out.push({
        t: 'heading',
        level: setext,
        c: parseInline(raw, doc),
        raw,
        setext: true,
        line: base + i,
        end: base + j,
      });
      i = j;
      continue;
    }
    if (doc.dialect.definitionLists && para.length === 1) {
      const items: { term: MdInline[]; termRaw: string; defs: MdBlock[][] }[] =
        [];
      const DEF = /^ {0,3}:[ \t]+/;
      let k = i;
      const defAfter = (at: number): number =>
        at < n && DEF.test(lines[at]!)
          ? at
          : at + 1 < n && isBlank(lines[at]!) && DEF.test(lines[at + 1]!)
            ? at + 1
            : -1;
      while (
        k < n &&
        !isBlank(lines[k]!) &&
        !DEF.test(lines[k]!) &&
        defAfter(k + 1) >= 0
      ) {
        const defs: MdBlock[][] = [];
        const termAt = k;
        const term = parseInline(lines[k]!.trim(), doc);
        k = defAfter(k + 1);
        while (k < n && DEF.test(lines[k]!)) {
          const start = k;
          const body = [lines[k]!.replace(DEF, '')];
          k++;
          while (k < n) {
            const l = lines[k]!;
            if (!isBlank(l) && indentOf(l) >= 2) {
              body.push(l.replace(/^ {1,4}/, ''));
              k++;
            } else if (
              isBlank(l) &&
              k + 1 < n &&
              !isBlank(lines[k + 1]!) &&
              indentOf(lines[k + 1]!) >= 2
            ) {
              body.push('');
              k++;
            } else break;
          }
          defs.push(parseBlocks(body, base + start, doc));
          if (k < n && isBlank(lines[k]!) && defAfter(k) >= 0) k = defAfter(k);
        }
        items.push({ term, termRaw: lines[termAt]!.trim(), defs });
        while (
          k < n &&
          isBlank(lines[k]!) &&
          k + 1 < n &&
          !isBlank(lines[k + 1]!) &&
          defAfter(k + 2) >= 0
        )
          k++;
      }
      if (items.length) {
        out.push({ t: 'deflist', items, line: base + i, end: base + k });
        i = k;
        continue;
      }
    }
    const raw = para.map((l) => l.replace(/^\s+/, '')).join('\n');
    out.push({
      t: 'paragraph',
      c: parseInline(raw, doc),
      raw,
      line: base + i,
      end: base + j,
    });
    i = j;
  }
  return out;
}

function parseList(
  lines: string[],
  at: number,
  base: number,
  doc: MdDocument,
): { block: MdBlock; next: number } {
  const first = ITEM.exec(lines[at]!)!;
  const ordered = /^\d/.test(first[2]!);
  const delim = ordered ? first[2]!.slice(-1) : first[2]!;
  const start = ordered ? parseInt(first[2]!, 10) : 1;
  const items: MdListItem[] = [];
  let tight = true;
  let i = at;
  const n = lines.length;
  while (i < n) {
    const m = ITEM.exec(lines[i]!);
    if (!m) break;
    const sameKind = ordered
      ? /^\d/.test(m[2]!) && m[2]!.slice(-1) === delim
      : m[2] === delim;
    if (!sameKind || HR.test(lines[i]!)) break;
    const markerWidth = m[1]!.length + m[2]!.length;
    const gap = m[3]!.length;
    const contentOffset =
      m[4]!.trim() === '' ? markerWidth + 1 : markerWidth + (gap > 4 ? 1 : gap);
    const body: string[] = [m[4]!.length ? lines[i]!.slice(contentOffset) : ''];
    let j = i + 1;
    let sawBlank = false;
    while (j < n) {
      const l = lines[j]!;
      if (isBlank(l)) {
        body.push('');
        j++;
        sawBlank = true;
        continue;
      }
      if (indentOf(l) >= contentOffset) {
        body.push(l.slice(contentOffset));
        sawBlank = false;
        j++;
        continue;
      }
      if (
        !sawBlank &&
        !ITEM.test(l) &&
        !startsBlock(l, doc, true) &&
        body.length
      ) {
        body.push(l.trim());
        j++;
        continue;
      }
      break;
    }
    let trailing = 0;
    while (body.length && isBlank(body[body.length - 1]!)) {
      body.pop();
      trailing++;
    }
    // An empty marker line is popped with the blanks: the item still takes it.
    j = Math.max(j - trailing, i + 1);
    let task: boolean | null = null;
    if (doc.dialect.taskLists) {
      const t = /^\[([ xX])\](?:\s+|$)/.exec(body[0]!);
      if (t) {
        task = t[1] !== ' ';
        body[0] = body[0]!.slice(t[0].length);
      }
    }
    if (
      body.some(
        (l, k) =>
          isBlank(l) && k > 0 && k < body.length - 1 && !isFenceInside(body, k),
      )
    )
      tight = false;
    items.push({
      task,
      children: parseBlocks(body, base + i, doc),
      line: base + i,
    });
    i = j;
    // A blank line between items makes the list loose.
    let k = i;
    while (k < n && isBlank(lines[k]!)) k++;
    if (k > i && k < n && ITEM.test(lines[k]!)) {
      const nm = ITEM.exec(lines[k]!)!;
      const same = ordered
        ? /^\d/.test(nm[2]!) && nm[2]!.slice(-1) === delim
        : nm[2] === delim;
      if (same && !HR.test(lines[k]!)) {
        tight = false;
        i = k;
      }
    }
  }
  return {
    block: {
      t: 'list',
      ordered,
      start,
      delim,
      tight,
      items,
      line: base + at,
      end: base + i,
    },
    next: i,
  };
}

function isFenceInside(body: string[], at: number): boolean {
  let open = false;
  for (let k = 0; k < at; k++) if (FENCE.test(body[k]!)) open = !open;
  return open;
}

export function splitRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells: string[] = [];
  let cell = '';
  let code = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]!;
    if (ch === '\\' && s[i + 1] === '|') {
      cell += '\\|';
      i++;
    } else if (ch === '`') {
      code = !code;
      cell += ch;
    } else if (ch === '|' && !code) {
      cells.push(cell.trim());
      cell = '';
    } else cell += ch;
  }
  cells.push(cell.trim());
  return cells;
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  copy: '©',
};

export function mdDecodeEntities(text: string): string {
  return text.replace(
    /&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]+);/gi,
    (all, body: string) => {
      if (body[0] === '#') {
        const code =
          body[1]!.toLowerCase() === 'x'
            ? parseInt(body.slice(2), 16)
            : parseInt(body.slice(1), 10);
        return code > 0 &&
          code <= 0x10ffff &&
          !(code >= 0xd800 && code <= 0xdfff)
          ? String.fromCodePoint(code)
          : '�';
      }
      return ENTITIES[body.toLowerCase()] ?? all;
    },
  );
}

export const mdEmoji: Record<string, string> = {
  smile: '😄',
  heart: '❤️',
  rocket: '🚀',
  tada: '🎉',
  thumbsup: '👍',
  warning: '⚠️',
  fire: '🔥',
  star: '⭐',
  check: '✅',
  x: '❌',
  eyes: '👀',
  bulb: '💡',
};

const PUNCT = /[!-/:-@[-`{-~ -⁯　-〿]/;
const isWs = (ch: string | undefined): boolean =>
  ch === undefined || /\s/.test(ch);
const isPunct = (ch: string | undefined): boolean =>
  ch !== undefined && PUNCT.test(ch);

interface Delim {
  ch: string;
  count: number;
  orig: number;
  open: boolean;
  close: boolean;
  node: MdInline;
  start?: number;
}

export function parseInline(src: string, doc: MdDocument): MdInline[] {
  return inlineRun(src, doc, 0, false);
}

function inlineRun(
  src: string,
  doc: MdDocument,
  depth: number,
  inLink: boolean,
): MdInline[] {
  if (depth > 12 || src.length > 200000) return [{ t: 'text', v: src }];
  const nodes: MdInline[] = [];
  const delims: Delim[] = [];
  let buf = '';
  let segStart = 0;
  let iterStart = 0;
  let stamped = 0;
  let i = 0;
  const flush = (end = i): void => {
    if (buf) {
      nodes.push({ t: 'text', v: buf, pos: [segStart, end] });
      buf = '';
    }
  };
  /** Gives the nodes made by the last construct the span it covered. */
  const stamp = (): void => {
    for (; stamped < nodes.length; stamped++)
      nodes[stamped]!.pos ??= [iterStart, i];
  };
  const n = src.length;
  while (i < n) {
    stamp();
    if (buf === '') segStart = i;
    iterStart = i;
    const ch = src[i]!;
    if (ch === '\\' && i + 1 < n) {
      const next = src[i + 1]!;
      if (next === '\n') {
        flush();
        nodes.push({ t: 'br' });
        i += 2;
        continue;
      }
      if (isPunct(next)) {
        buf += next;
        i += 2;
        continue;
      }
    }
    if (ch === '`') {
      let run = 1;
      while (src[i + run] === '`') run++;
      const close = findBacktickClose(src, i + run, run);
      if (close >= 0) {
        flush();
        let code = src.slice(i + run, close).replace(/\n/g, ' ');
        if (/^ .* $/.test(code) && code.trim() !== '') code = code.slice(1, -1);
        nodes.push({ t: 'code', v: code });
        i = close + run;
        continue;
      }
      buf += '`'.repeat(run);
      i += run;
      continue;
    }
    if (ch === '!' && src[i + 1] === '[') {
      const l = readLink(src, i + 1, doc, true);
      if (l) {
        flush();
        nodes.push({
          t: 'image',
          src: l.href,
          alt: plainOf(inlineRun(l.text, doc, depth + 1, true)),
          title: l.title,
        });
        i = l.end;
        continue;
      }
    }
    if (ch === '[') {
      if (doc.dialect.footnotes) {
        const f = /^\[\^([^\]\s]+)\]/.exec(src.slice(i));
        if (f) {
          flush();
          nodes.push({ t: 'footref', id: f[1]! });
          i += f[0].length;
          continue;
        }
      }
      const l = readLink(src, i, doc, false);
      if (l) {
        flush();
        nodes.push({
          t: 'link',
          href: l.href,
          title: l.title,
          c: shiftSpans(inlineRun(l.text, doc, depth + 1, true), i + 1),
        });
        i = l.end;
        continue;
      }
    }
    if (ch === '<') {
      const auto =
        /^<([a-zA-Z][a-zA-Z0-9+.-]{1,31}:[^\s<>]*|[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+)>/.exec(
          src.slice(i),
        );
      if (auto) {
        flush();
        const target = auto[1]!;
        nodes.push({
          t: 'link',
          href: target.includes(':') ? target : `mailto:${target}`,
          c: [{ t: 'text', v: target, pos: [i + 1, i + 1 + target.length] }],
          auto: true,
        });
        i += auto[0].length;
        continue;
      }
      const tag =
        /^<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s[^<>]*)?\/?>|^<!--[\s\S]*?-->/.exec(
          src.slice(i),
        );
      if (tag) {
        flush();
        nodes.push({ t: 'html', v: tag[0] });
        i += tag[0].length;
        continue;
      }
    }
    if (ch === '&') {
      const ent = /^&(?:#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]+);/i.exec(src.slice(i));
      if (ent) {
        buf += mdDecodeEntities(ent[0]);
        i += ent[0].length;
        continue;
      }
    }
    if (ch === '\n') {
      const hard = / {2,}$/.test(buf);
      buf = buf.replace(/ +$/, '');
      flush();
      if (hard) nodes.push({ t: 'br' });
      else buf += '\n';
      i++;
      while (src[i] === ' ') i++;
      continue;
    }
    if (doc.dialect.math && ch === '$') {
      const m = /^\$(?!\s)([^$\n]*?[^\s$\\])\$(?!\d)/.exec(src.slice(i));
      if (m) {
        flush();
        nodes.push({ t: 'math', v: m[1]! });
        i += m[0].length;
        continue;
      }
    }
    if (doc.dialect.emoji && ch === ':') {
      const m = /^:([a-z0-9_+-]+):/.exec(src.slice(i));
      if (m && mdEmoji[m[1]!]) {
        flush();
        nodes.push({ t: 'emoji', name: m[1]!, v: mdEmoji[m[1]!]! });
        i += m[0].length;
        continue;
      }
    }
    if (
      doc.dialect.autolinks &&
      !inLink &&
      /[A-Za-z]/.test(ch) &&
      (i === 0 || /[\s*_~(>]/.test(src[i - 1]!)) &&
      bareUrlPattern(doc.dialect.options.autolinks.protocols).test(
        src.slice(i, i + 40),
      )
    ) {
      const m = bareUrlPattern(doc.dialect.options.autolinks.protocols).exec(
        src.slice(i),
      )!;
      let url = m[0];
      const trail = /[?!.,:*_~'";)]+$/.exec(url);
      if (trail) {
        let cut = trail[0];
        // Keep a closing paren that balances an opening one.
        while (
          cut.endsWith(')') &&
          (url.slice(0, url.length - cut.length + 1).match(/\(/g) ?? [])
            .length >=
            (url.slice(0, url.length - cut.length + 1).match(/\)/g) ?? [])
              .length
        )
          cut = cut.slice(0, -1);
        url = url.slice(0, url.length - cut.length);
      }
      if (url.length > 4) {
        flush();
        const www = /^www\./i.test(url);
        doc.autolinks.push({
          href: www ? `http://${url}` : url,
          text: url,
          kind: www ? 'www' : 'url',
        });
        nodes.push({
          t: 'link',
          href: www ? `http://${url}` : url,
          c: [{ t: 'text', v: url, pos: [i, i + url.length] }],
          auto: true,
        });
        i += url.length;
        continue;
      }
    }
    if (doc.dialect.autolinks && !inLink && ch === '@') {
      // Email autolink: look back through the buffer for the local part.
      const local = /[A-Za-z0-9._+-]+$/.exec(buf);
      const dom = /^@([\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,})/u.exec(
        src.slice(i),
      );
      if (local && dom) {
        buf = buf.slice(0, buf.length - local[0].length);
        flush(i - local[0].length);
        iterStart = i - local[0].length;
        const addr = `${local[0]}@${dom[1]}`;
        doc.autolinks.push({
          href: `mailto:${addr}`,
          text: addr,
          kind: 'email',
        });
        nodes.push({
          t: 'link',
          href: `mailto:${addr}`,
          c: [
            {
              t: 'text',
              v: addr,
              pos: [i - local[0].length, i + dom[0].length],
            },
          ],
          auto: true,
        });
        i += dom[0].length;
        continue;
      }
    }
    if (ch === '*' || ch === '_' || (ch === '~' && doc.dialect.strikethrough)) {
      let run = 1;
      while (src[i + run] === ch) run++;
      if (
        ch === '~' &&
        (run > 2 ||
          (run === 1 && !doc.dialect.options.strikethrough.singleTilde))
      ) {
        buf += ch.repeat(run);
        i += run;
        continue;
      }
      const before = src[i - 1];
      const after = src[i + run];
      const leftFlank =
        !isWs(after) && (!isPunct(after) || isWs(before) || isPunct(before));
      const rightFlank =
        !isWs(before) && (!isPunct(before) || isWs(after) || isPunct(after));
      const open =
        ch === '_' ? leftFlank && (!rightFlank || isPunct(before)) : leftFlank;
      const close =
        ch === '_' ? rightFlank && (!leftFlank || isPunct(after)) : rightFlank;
      flush();
      const node: MdInline = { t: 'text', v: ch.repeat(run) };
      nodes.push(node);
      delims.push({ ch, count: run, orig: run, open, close, node });
      i += run;
      continue;
    }
    buf += ch;
    i++;
  }
  stamp();
  flush();
  stamp();
  for (const d of delims) d.start = d.node.pos?.[0] ?? 0;
  const resolved = resolveEmphasis(nodes, delims);
  return applyAbbreviations(mergeText(resolved), doc);
}

function shiftSpans(nodes: MdInline[], by: number): MdInline[] {
  for (const n of nodes) {
    if (n.pos) n.pos = [n.pos[0] + by, n.pos[1] + by];
    if ('c' in n) shiftSpans(n.c, by);
  }
  return nodes;
}

const bareCache = new Map<string, RegExp>();
/** Matches a bare URL at the start of the text for the allowed schemes; javascript:, data: and vbscript: never qualify. */
function bareUrlPattern(protocols: readonly string[]): RegExp {
  const key = protocols.join(',');
  let re = bareCache.get(key);
  if (!re) {
    const schemes = protocols
      .map((p) => p.replace(/:$/, '').toLowerCase())
      .filter(
        (p) =>
          /^[a-z][a-z0-9+.-]*$/.test(p) &&
          !/^(javascript|data|vbscript)$/.test(p),
      );
    re = new RegExp(
      `^(?:(?:${[...schemes, 'www\\.'].map((p) => (p === 'www\\.' ? p : `${p.replace(/[.+]/g, '\\$&')}:\\/\\/`)).join('|')})[^\\s<]+)`,
      'i',
    );
    bareCache.set(key, re);
  }
  return re;
}

function applyAbbreviations(nodes: MdInline[], doc: MdDocument): MdInline[] {
  if (!doc.abbrs.size) return nodes;
  const keys = [...doc.abbrs.keys()].sort((a, b) => b.length - a.length);
  const rx = new RegExp(
    `(?<![\\p{L}\\p{N}_])(${keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}\\p{N}_])`,
    'gu',
  );
  const out: MdInline[] = [];
  for (const node of nodes) {
    if (node.t === 'text') {
      let last = 0;
      for (const m of node.v.matchAll(rx)) {
        const at = (k: number): number =>
          node.pos ? Math.min(node.pos[0] + k, node.pos[1]) : 0;
        if (m.index > last)
          out.push({
            t: 'text',
            v: node.v.slice(last, m.index),
            pos: node.pos && [at(last), at(m.index)],
          });
        out.push({
          t: 'abbr',
          v: m[1]!,
          title: doc.abbrs.get(m[1]!)!,
          pos: node.pos && [at(m.index), at(m.index + m[0].length)],
        });
        last = m.index + m[0].length;
      }
      if (last < node.v.length)
        out.push({
          t: 'text',
          v: node.v.slice(last),
          pos: node.pos && [
            Math.min(node.pos[0] + last, node.pos[1]),
            node.pos[1],
          ],
        });
    } else if (node.t === 'em' || node.t === 'strong' || node.t === 'del') {
      out.push({ ...node, c: applyAbbreviations(node.c, doc) });
    } else out.push(node);
  }
  return out;
}

function findBacktickClose(src: string, from: number, run: number): number {
  let i = from;
  while (i < src.length) {
    const at = src.indexOf('`', i);
    if (at < 0) return -1;
    let r = 1;
    while (src[at + r] === '`') r++;
    if (r === run) return at;
    i = at + r;
  }
  return -1;
}

function readLink(
  src: string,
  at: number,
  doc: MdDocument,
  image: boolean,
): { text: string; href: string; title?: string; end: number } | null {
  // Find the matching closing bracket.
  let depth = 0;
  let i = at;
  for (; i < src.length; i++) {
    const c = src[i]!;
    if (c === '\\') i++;
    else if (c === '`') {
      let run = 1;
      while (src[i + run] === '`') run++;
      const close = findBacktickClose(src, i + run, run);
      if (close >= 0) i = close + run - 1;
      else i += run - 1;
    } else if (c === '[') depth++;
    else if (c === ']') {
      depth--;
      if (depth === 0) break;
    }
  }
  if (i >= src.length) return null;
  const text = src.slice(at + 1, i);
  const after = src.slice(i + 1);
  if (after[0] === '(') {
    const m =
      /^\(\s*(<[^<>\n]*>|[^\s()]*(?:\([^\s()]*\)[^\s()]*)*)(?:\s+(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|\(((?:[^()\\]|\\.)*)\)))?\s*\)/.exec(
        after,
      );
    if (m) {
      return {
        text,
        href: unescapeUrl(m[1]!.replace(/^<|>$/g, '')),
        title: m[2] ?? m[3] ?? m[4],
        end: i + 1 + m[0].length,
      };
    }
  }
  if (!image && /^\s*$/.test(text)) return null;
  const refMatch = /^\[([^\]]*)\]/.exec(after);
  const key = (refMatch && refMatch[1] ? refMatch[1] : text)
    .toLowerCase()
    .replace(/\s+/g, ' ');
  const def = doc.refs.get(key);
  if (def)
    return {
      text,
      href: def.href,
      title: def.title,
      end: i + 1 + (refMatch ? refMatch[0].length : 0),
    };
  return null;
}

const unescapeUrl = (u: string): string =>
  u.replace(/\\([!-/:-@[-`{-~])/g, '$1');

function resolveEmphasis(nodes: MdInline[], delims: Delim[]): MdInline[] {
  const list = nodes;
  const live = [...delims];
  const textOf = (d: Delim): { t: 'text'; v: string } =>
    list[list.indexOf(d.node)] as { t: 'text'; v: string };
  for (let ci = 0; ci < live.length; ci++) {
    const closer = live[ci]!;
    if (!closer.close) continue;
    while (closer.count > 0) {
      let oi = ci - 1;
      for (; oi >= 0; oi--) {
        const o = live[oi]!;
        if (o.ch !== closer.ch || !o.open || o.count <= 0) continue;
        if (closer.ch === '~' && o.count !== closer.count) continue;
        if (
          closer.ch !== '~' &&
          (o.close || closer.open) &&
          (o.orig + closer.orig) % 3 === 0 &&
          (o.orig % 3 !== 0 || closer.orig % 3 !== 0)
        )
          continue;
        break;
      }
      if (oi < 0) break;
      const opener = live[oi]!;
      const use =
        closer.ch === '~'
          ? closer.count
          : opener.count >= 2 && closer.count >= 2
            ? 2
            : 1;
      const from = list.indexOf(opener.node);
      const to = list.indexOf(closer.node);
      const inner = list.splice(from + 1, to - from - 1);
      const kind = closer.ch === '~' ? 'del' : use === 2 ? 'strong' : 'em';
      const oStart = opener.start! + opener.count - use;
      const cEnd = closer.start! + closer.orig - closer.count + use;
      list.splice(from + 1, 0, { t: kind, c: inner, pos: [oStart, cEnd] });
      opener.count -= use;
      closer.count -= use;
      textOf(opener).v = opener.ch.repeat(opener.count);
      opener.node.pos = [opener.start!, opener.start! + opener.count];
      textOf(closer).v = closer.ch.repeat(closer.count);
      closer.node.pos = [
        closer.start! + closer.orig - closer.count,
        closer.start! + closer.orig,
      ];
      // Delimiters between the pair can no longer match anything.
      live.splice(oi + 1, ci - oi - 1);
      ci = oi + 1;
      if (opener.count <= 0) {
        list.splice(list.indexOf(opener.node), 1);
        live.splice(oi, 1);
        ci--;
      }
      if (closer.count <= 0) {
        list.splice(list.indexOf(closer.node), 1);
        break;
      }
    }
  }
  return list;
}

function mergeText(nodes: MdInline[]): MdInline[] {
  const out: MdInline[] = [];
  for (const node of nodes) {
    const last = out[out.length - 1];
    if (node.t === 'text' && last?.t === 'text') {
      last.v += node.v;
      if (last.pos && node.pos) last.pos = [last.pos[0], node.pos[1]];
    } else if (node.t === 'text' && node.v === '') continue;
    else if (node.t === 'em' || node.t === 'strong' || node.t === 'del')
      out.push({ t: node.t, c: mergeText(node.c), pos: node.pos });
    else if (node.t === 'link') out.push({ ...node, c: mergeText(node.c) });
    else out.push(node);
  }
  return out;
}

export function plainOf(nodes: MdInline[]): string {
  return nodes
    .map((n): string => {
      switch (n.t) {
        case 'text':
        case 'code':
        case 'math':
        case 'html':
          return n.t === 'html' ? '' : n.v;
        case 'br':
          return ' ';
        case 'image':
          return n.alt;
        case 'em':
        case 'strong':
        case 'del':
        case 'link':
          return plainOf(n.c);
        case 'footref':
          return '';
        case 'abbr':
          return n.v;
        case 'emoji':
          return n.v;
      }
    })
    .join('');
}

export function mdSlug(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^\p{L}\p{N}\s_-]/gu, '')
      .trim()
      .replace(/\s+/g, '-') || 'section'
  );
}
