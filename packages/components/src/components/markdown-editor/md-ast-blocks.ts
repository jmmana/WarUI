import { type MdBlock, type MdInline } from './md-parse.js';
import type { AstContext } from './md-ast-context.js';
import type { MdAstNode, MdPosition } from './md-ast-walk.js';

/** Builds the AST node of a heading. */
export function createHeadingNode(ctx: AstContext, b: Extract<MdBlock, { t: 'heading' }>, position: MdPosition): MdAstNode {
  const { rawInlines } = ctx;
  return {
    type: 'heading',
    depth: b.level,
    setext: b.setext === true,
    children: rawInlines(b.c, b.raw, b.line + 1, position),
    position,
  };
}

/** Builds the AST node of a paragraph. */
export function createParagraphNode(ctx: AstContext, b: Extract<MdBlock, { t: 'paragraph' }>, position: MdPosition): MdAstNode {
  const { rawInlines } = ctx;
  return {
    type: 'paragraph',
    children: rawInlines(b.c, b.raw, b.line + 1, position),
    position,
  };
}

/** Builds the AST node of a code block. */
export function createCodeNode(_ctx: AstContext, b: Extract<MdBlock, { t: 'code' }>, position: MdPosition): MdAstNode {
  return {
    type: 'code',
    lang: b.lang || null,
    meta: b.info.slice(b.lang.length).trim() || null,
    fenced: b.fenced,
    value: b.text,
    position,
  };
}

/** Builds the AST node of a block quote. */
export function createQuoteNode(ctx: AstContext, b: Extract<MdBlock, { t: 'quote' }>, position: MdPosition): MdAstNode {
  const { blocks } = ctx;
  return { type: 'blockquote', children: blocks(b.children), position };
}

/** Builds the AST node of a list. */
export function createListNode(ctx: AstContext, b: Extract<MdBlock, { t: 'list' }>, position: MdPosition): MdAstNode {
  const { point, src, lineEnd, blocks } = ctx;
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
}

/** Builds the AST node of a table. */
export function createTableNode(ctx: AstContext, b: Extract<MdBlock, { t: 'table' }>, position: MdPosition): MdAstNode {
  const { src, point, inlines, mapper, lineEnd } = ctx;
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

/** Builds the AST node of a thematic break. */
export function createRuleNode(_ctx: AstContext, _b: Extract<MdBlock, { t: 'hr' }>, position: MdPosition): MdAstNode {
  return { type: 'thematicBreak', position };
}

/** Builds the AST node of a HTML block. */
export function createHtmlNode(_ctx: AstContext, b: Extract<MdBlock, { t: 'html' }>, position: MdPosition): MdAstNode {
  return { type: 'html', value: b.v, position };
}

/** Builds the AST node of a footnote definition. */
export function createFootnoteNode(ctx: AstContext, b: Extract<MdBlock, { t: 'footdef' }>, position: MdPosition): MdAstNode {
  const { blocks } = ctx;
  return {
    type: 'footnoteDefinition',
    identifier: b.id,
    children: blocks(b.children, true),
    position,
  };
}

/** Builds the AST node of a definition list. */
export function createDefinitionListNode(ctx: AstContext, b: Extract<MdBlock, { t: 'deflist' }>, position: MdPosition): MdAstNode {
  const { src, point, startCol, lineEnd, rawInlines, blocks, block } = ctx;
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
}

/** Builds the AST node of a custom container. */
export function createContainerNode(ctx: AstContext, b: Extract<MdBlock, { t: 'container' }>, position: MdPosition): MdAstNode {
  const { blocks } = ctx;
  return {
    type: 'containerDirective',
    name: b.name,
    args: b.title,
    children: blocks(b.children),
    position,
  };
}

/** Builds the AST node of a admonition. */
export function createAdmonitionNode(ctx: AstContext, b: Extract<MdBlock, { t: 'admonition' }>, position: MdPosition): MdAstNode {
  const { blocks } = ctx;
  return {
    type: 'admonition',
    kind: b.kind,
    title: b.title || null,
    collapsible: b.collapsible,
    syntax: b.syntax,
    children: blocks(b.children),
    position,
  };
}

/** Builds the AST node of a math block. */
export function createMathNode(_ctx: AstContext, b: Extract<MdBlock, { t: 'math' }>, position: MdPosition): MdAstNode {
  return { type: 'math', value: b.v, position };
}

/** Builds the AST node of a front matter block. */
export function createFrontMatterNode(ctx: AstContext, b: Extract<MdBlock, { t: 'frontmatter' }>, position: MdPosition): MdAstNode {
  const { doc } = ctx;
  const fm = doc.frontMatter;
  return {
    type: b.format,
    value: b.v,
    data: fm ? (fm.data ?? null) : null,
    error: fm?.error ?? null,
    position,
  };
}
