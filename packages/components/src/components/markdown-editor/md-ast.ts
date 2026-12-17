import { type MdBlock, type MdDocument, type MdInline } from './md-parse.js';
import { createAstPositions, sourceOf } from './md-ast-positions.js';
import type { MdAstNode, MdAstRoot, MdPoint, MdPosition } from './md-ast-walk.js';
import { mdAstSchemaVersion } from './md-ast-walk.js';

export { mdAstSchemaVersion, mdWalk } from './md-ast-walk.js';
export type { MdAstNode, MdAstRoot, MdPoint, MdPosition } from './md-ast-walk.js';

/** Builds the unist-like AST of a parsed document; text is the normalised source the document came from. */
export function mdToAst(
  doc: MdDocument,
  text: string,
  spans?: Map<MdBlock, MdPosition>,
): MdAstRoot {
  const src = sourceOf(text.replace(/^﻿/, ''));
  const { point, lineEnd, startCol, spanOf, mapper } = createAstPositions(src);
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
