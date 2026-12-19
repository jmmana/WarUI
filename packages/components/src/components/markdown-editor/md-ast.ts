import { type MdBlock, type MdDocument, type MdInline } from './md-parse.js';

/** Bump when the shape of the AST changes in a breaking way. */
export const mdAstSchemaVersion = 1;

export interface MdPoint {
  /** 1-based line. */
  line: number;
  /** 1-based column, counted in UTF-16 units like offset. */
  column: number;
  /** 0-based offset into the source text (without a leading BOM). */
  offset: number;
}

export interface MdPosition {
  start: MdPoint;
  end: MdPoint;
}

export interface MdAstNode {
  type: string;
  position: MdPosition;
  children?: MdAstNode[];
  value?: string;
  [key: string]: unknown;
}

export interface MdAstRoot extends MdAstNode {
  type: 'root';
  schemaVersion: number;
  children: MdAstNode[];
}

type Visit = (
  node: MdAstNode,
  parent: MdAstNode | null,
  index: number,
) => void | 'skip' | 'stop';

/**
 * Visits nodes depth-first, parents before children. A visitor returns 'skip' to skip the
 * subtree of the node it was called with, or 'stop' to end the walk.
 */
export function mdWalk(root: MdAstNode, visitor: Visit): void {
  const go = (
    node: MdAstNode,
    parent: MdAstNode | null,
    index: number,
  ): boolean => {
    const r = visitor(node, parent, index);
    if (r === 'stop') return false;
    if (r === 'skip') return true;
    const kids = node.children;
    if (kids)
      for (let i = 0; i < kids.length; i++)
        if (!go(kids[i]!, node, i)) return false;
    return true;
  };
  go(root, null, 0);
}

interface Source {
  lines: string[];
  starts: number[];
}

function sourceOf(text: string): Source {
  const lines = text.split('\n');
  const starts: number[] = [];
  let at = 0;
  for (const l of lines) {
    starts.push(at);
    at += l.length + 1;
  }
  return { lines, starts };
}

/** Builds the unist-like AST of a parsed document; text is the normalised source the document came from. */
export function mdToAst(
  doc: MdDocument,
  text: string,
  spans?: Map<MdBlock, MdPosition>,
): MdAstRoot {
  const src = sourceOf(text.replace(/^﻿/, ''));
  const point = (line: number, column: number): MdPoint => {
    const l = Math.min(Math.max(line, 1), src.lines.length);
    return {
      line: l,
      column,
      offset: (src.starts[l - 1] ?? 0) + column - 1,
    };
  };
  const lineEnd = (line: number): MdPoint =>
    point(line, (src.lines[Math.max(line, 1) - 1]?.length ?? 0) + 1);

  /** The 1-based column where the content of a block starts on its first line. */
  const startCol = (line: number, skipMarker: boolean): number => {
    const text = src.lines[line - 1] ?? '';
    const m = skipMarker
      ? /^[ \t]*(?:>[ \t]?)*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)?/.exec(text)
      : /^[ \t]*(?:>[ \t]?)*/.exec(text);
    return (m?.[0].length ?? 0) + 1;
  };

  const spanOf = (b: MdBlock, skipMarker: boolean): MdPosition => {
    let last = Math.max(b.end, b.line + 1);
    while (last > b.line + 1 && (src.lines[last - 1] ?? '').trim() === '')
      last--;
    const isContainer = b.t === 'quote' || b.t === 'list';
    const first = src.lines[b.line] ?? '';
    const col = isContainer
      ? /^[ \t]*/.exec(first)![0].length + 1
      : startCol(b.line + 1, skipMarker);
    return { start: point(b.line + 1, col), end: lineEnd(last) };
  };

  /** Maps indexes into one raw inline string to source points. */
  const mapper = (
    raw: string,
    firstLine: number,
    cellOffset?: { line: number; col: number },
  ) => {
    const rawLines = raw.split('\n');
    const starts: number[] = [];
    let at = 0;
    for (const l of rawLines) {
      starts.push(at);
      at += l.length + 1;
    }
    const cols = rawLines.map((rl, k) => {
      if (cellOffset) return cellOffset.col;
      const srcLine = src.lines[firstLine - 1 + k] ?? '';
      const idx = srcLine.lastIndexOf(rl);
      return (idx >= 0 ? idx : /^[ \t]*/.exec(srcLine)![0].length) + 1;
    });
    return (index: number): MdPoint => {
      let k = 0;
      while (k + 1 < starts.length && starts[k + 1]! <= index) k++;
      const line = (cellOffset?.line ?? firstLine) + k;
      return point(line, cols[k]! + (index - starts[k]!));
    };
  };

  const inlines = (
    list: MdInline[],
    map: (i: number) => MdPoint,
    fallback: MdPosition,
  ): MdAstNode[] =>
    list.map((n) => {
      const position = n.pos
        ? { start: map(n.pos[0]), end: map(n.pos[1]) }
        : fallback;
      const kids = (c: MdInline[]): MdAstNode[] => inlines(c, map, position);
      switch (n.t) {
        case 'text':
          return { type: 'text', value: n.v, position };
        case 'code':
          return { type: 'inlineCode', value: n.v, position };
        case 'em':
          return { type: 'emphasis', children: kids(n.c), position };
        case 'strong':
          return { type: 'strong', children: kids(n.c), position };
        case 'del':
          return { type: 'delete', children: kids(n.c), position };
        case 'link':
          return {
            type: 'link',
            url: n.href,
            title: n.title ?? null,
            autolink: n.auto === true,
            children: kids(n.c),
            position,
          };
        case 'image':
          return {
            type: 'image',
            url: n.src,
            alt: n.alt,
            title: n.title ?? null,
            position,
          };
        case 'br':
          return { type: 'break', position };
        case 'html':
          return { type: 'html', value: n.v, position };
        case 'footref':
          return { type: 'footnoteReference', identifier: n.id, position };
        case 'math':
          return { type: 'inlineMath', value: n.v, position };
        case 'abbr':
          return { type: 'abbreviation', value: n.v, title: n.title, position };
        case 'emoji':
          return { type: 'emoji', name: n.name, value: n.v, position };
      }
    });

  const rawInlines = (
    list: MdInline[],
    raw: string,
    line: number,
    position: MdPosition,
  ): MdAstNode[] => inlines(list, mapper(raw, line), position);

  const blocks = (list: MdBlock[], skipMarkerFirst = false): MdAstNode[] =>
    list.map((b, idx) => block(b, skipMarkerFirst && idx === 0));

  const block = (b: MdBlock, skipMarker: boolean): MdAstNode => {
    const position = spanOf(b, skipMarker);
    spans?.set(b, position);
    switch (b.t) {
      case 'heading':
        return {
          type: 'heading',
          depth: b.level,
          setext: b.setext === true,
          children: rawInlines(b.c, b.raw, b.line + 1, position),
          position,
        };
      case 'paragraph':
        return {
          type: 'paragraph',
          children: rawInlines(b.c, b.raw, b.line + 1, position),
          position,
        };
      case 'code':
        return {
          type: 'code',
          lang: b.lang || null,
          meta: b.info.slice(b.lang.length).trim() || null,
          fenced: b.fenced,
          value: b.text,
          position,
        };
      case 'quote':
        return { type: 'blockquote', children: blocks(b.children), position };
      case 'list':
        return {
          type: 'list',
          ordered: b.ordered,
          start: b.ordered ? b.start : null,
          spread: !b.tight,
          children: b.items.map((item, k) => {
            const nextLine = b.items[k + 1]?.line ?? b.end;
            const ipos: MdPosition = {
              start: point(
                item.line + 1,
                /^[ \t]*(?:>[ \t]?)*/.exec(src.lines[item.line] ?? '')![0]
                  .length + 1,
              ),
              end: lineEnd(
                Math.max(
                  item.line + 1,
                  (() => {
                    let e = nextLine;
                    while (
                      e > item.line + 1 &&
                      (src.lines[e - 1] ?? '').trim() === ''
                    )
                      e--;
                    return e;
                  })(),
                ),
              ),
            };
            return {
              type: 'listItem',
              checked: item.task,
              spread: !b.tight,
              children: blocks(item.children, true),
              position: ipos,
            };
          }),
          position,
        };
      case 'table': {
        const rowNode = (
          cells: MdInline[][],
          rawCells: string[],
          line: number,
          header: boolean,
        ): MdAstNode => {
          const text = src.lines[line - 1] ?? '';
          let cursor = 0;
          const children = cells.map((c, i): MdAstNode => {
            const rc = rawCells[i] ?? '';
            let idx = rc ? text.indexOf(rc, cursor) : -1;
            if (idx < 0) idx = cursor;
            cursor = idx + rc.length;
            const cpos = {
              start: point(line, idx + 1),
              end: point(line, idx + 1 + rc.length),
            };
            return {
              type: 'tableCell',
              header,
              align: b.align[i] ?? null,
              children: inlines(
                c,
                mapper(rc, line, { line, col: idx + 1 }),
                cpos,
              ),
              position: cpos,
            };
          });
          return {
            type: 'tableRow',
            children,
            position: { start: point(line, 1), end: lineEnd(line) },
          };
        };
        return {
          type: 'table',
          align: [...b.align],
          children: [
            rowNode(b.head, b.source[0] ?? [], b.line + 1, true),
            ...b.rows.map((r, k) =>
              rowNode(r, b.source[k + 1] ?? [], b.line + 3 + k, false),
            ),
          ],
          position,
        };
      }
      case 'hr':
        return { type: 'thematicBreak', position };
      case 'html':
        return { type: 'html', value: b.v, position };
      case 'footdef':
        return {
          type: 'footnoteDefinition',
          identifier: b.id,
          children: blocks(b.children, true),
          position,
        };
      case 'deflist':
        return {
          type: 'definitionList',
          children: b.items.flatMap((item) => {
            const termLine = src.lines.findIndex(
              (l, k) => k >= b.line && l.trim() === item.termRaw,
            );
            const tl = termLine < 0 ? b.line + 1 : termLine + 1;
            const tpos: MdPosition = {
              start: point(tl, startCol(tl, false)),
              end: lineEnd(tl),
            };
            const term: MdAstNode = {
              type: 'definitionTerm',
              children: rawInlines(item.term, item.termRaw, tl, tpos),
              position: tpos,
            };
            const defs = item.defs.map((d): MdAstNode => ({
              type: 'definitionDescription',
              children: blocks(d),
              position: d[0]
                ? {
                    start: block(d[0], false).position.start,
                    end: block(d[d.length - 1]!, false).position.end,
                  }
                : tpos,
            }));
            return [term, ...defs];
          }),
          position,
        };
      case 'container':
        return {
          type: 'containerDirective',
          name: b.name,
          args: b.title,
          children: blocks(b.children),
          position,
        };
      case 'admonition':
        return {
          type: 'admonition',
          kind: b.kind,
          title: b.title || null,
          collapsible: b.collapsible,
          syntax: b.syntax,
          children: blocks(b.children),
          position,
        };
      case 'math':
        return { type: 'math', value: b.v, position };
      case 'frontmatter': {
        const fm = doc.frontMatter;
        return {
          type: b.format,
          value: b.v,
          data: fm ? (fm.data ?? null) : null,
          error: fm?.error ?? null,
          position,
        };
      }
    }
  };
  const children = blocks(doc.blocks);
  const root: MdAstRoot = {
    type: 'root',
    schemaVersion: mdAstSchemaVersion,
    children,
    position: {
      start: point(1, 1),
      end: lineEnd(src.lines.length),
    },
  };
  // Plain JSON: drops undefined values and guarantees no functions or cycles survive.
  return JSON.parse(JSON.stringify(root)) as MdAstRoot;
}
export { mdToAst as createMdAst }; // public name kept (rule 4)
