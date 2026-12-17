import { type MdBlock, type MdDocument, type MdInline } from './md-parse.js';
import type { AstContext } from './md-ast-context.js';
import { type Source, createAstPositions } from './md-ast-positions.js';
import type { MdAstNode, MdPoint, MdPosition } from './md-ast-walk.js';
import {
  buildAdmonitionNode,
  buildCodeNode,
  buildContainerNode,
  buildDefinitionListNode,
  buildFootnoteNode,
  buildFrontMatterNode,
  buildHeadingNode,
  buildHtmlNode,
  buildListNode,
  buildMathNode,
  buildParagraphNode,
  buildQuoteNode,
  buildRuleNode,
  buildTableNode,
} from './md-ast-blocks.js';

/** Builds the AST node of one inline node; kids builds the children of a nested inline list. */
function buildInlineNode(
  n: MdInline,
  position: MdPosition,
  kids: (c: MdInline[]) => MdAstNode[],
): MdAstNode {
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
}

/** Builds the AST nodes of an inline list; map turns an inline index into a source point. */
export function buildAstInlines(
  list: MdInline[],
  map: (i: number) => MdPoint,
  fallback: MdPosition,
): MdAstNode[] {
  return list.map((n) => {
    const position = n.pos
      ? { start: map(n.pos[0]), end: map(n.pos[1]) }
      : fallback;
    const kids = (c: MdInline[]): MdAstNode[] => buildAstInlines(c, map, position);
    return buildInlineNode(n, position, kids);
  });
}

/** Builds the AST node of one block, recording its source span when spans is given. */
export function buildBlockNode(ctx: AstContext, b: MdBlock, skipMarker: boolean): MdAstNode {
  const position = ctx.spanOf(b, skipMarker);
  ctx.spans?.set(b, position);
  switch (b.t) {
    case 'heading':
      return buildHeadingNode(ctx, b, position);
    case 'paragraph':
      return buildParagraphNode(ctx, b, position);
    case 'code':
      return buildCodeNode(ctx, b, position);
    case 'quote':
      return buildQuoteNode(ctx, b, position);
    case 'list':
      return buildListNode(ctx, b, position);
    case 'table':
      return buildTableNode(ctx, b, position);
    case 'hr':
      return buildRuleNode(ctx, b, position);
    case 'html':
      return buildHtmlNode(ctx, b, position);
    case 'footdef':
      return buildFootnoteNode(ctx, b, position);
    case 'deflist':
      return buildDefinitionListNode(ctx, b, position);
    case 'container':
      return buildContainerNode(ctx, b, position);
    case 'admonition':
      return buildAdmonitionNode(ctx, b, position);
    case 'math':
      return buildMathNode(ctx, b, position);
    case 'frontmatter':
      return buildFrontMatterNode(ctx, b, position);
  }
}

/** Creates the shared context (position helpers and the recursive builders) for one document. */
export function createAstContext(
  doc: MdDocument,
  src: Source,
  spans?: Map<MdBlock, MdPosition>,
): AstContext {
  const positions = createAstPositions(src);
  const ctx: AstContext = {
    ...positions,
    doc,
    src,
    spans,
    inlines: buildAstInlines,
    rawInlines: (list, raw, line, position) =>
      buildAstInlines(list, positions.mapper(raw, line), position),
    blocks: (list, skipMarkerFirst = false) =>
      list.map((b, idx) => ctx.block(b, skipMarkerFirst && idx === 0)),
    block: (b, skipMarker) => buildBlockNode(ctx, b, skipMarker),
  };
  return ctx;
}
