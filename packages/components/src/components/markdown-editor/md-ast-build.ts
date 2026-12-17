import { type MdBlock, type MdDocument, type MdInline } from './md-parse.js';
import type { AstContext } from './md-ast-context.js';
import { type Source, createAstPositions } from './md-ast-positions.js';
import type { MdAstNode, MdPoint, MdPosition } from './md-ast-walk.js';
import {
  createAdmonitionNode,
  createCodeNode,
  createContainerNode,
  createDefinitionListNode,
  createFootnoteNode,
  createFrontMatterNode,
  createHeadingNode,
  createHtmlNode,
  createListNode,
  createMathNode,
  createParagraphNode,
  createQuoteNode,
  createRuleNode,
  createTableNode,
} from './md-ast-blocks.js';

/** Builds the AST node of one inline node; kids builds the children of a nested inline list. */
function createInlineNode(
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
export function createAstInlines(
  list: MdInline[],
  map: (i: number) => MdPoint,
  fallback: MdPosition,
): MdAstNode[] {
  return list.map((n) => {
    const position = n.pos
      ? { start: map(n.pos[0]), end: map(n.pos[1]) }
      : fallback;
    const kids = (c: MdInline[]): MdAstNode[] => createAstInlines(c, map, position);
    return createInlineNode(n, position, kids);
  });
}

/** Builds the AST node of one block, recording its source span when spans is given. */
export function createBlockNode(ctx: AstContext, b: MdBlock, skipMarker: boolean): MdAstNode {
  const position = ctx.spanOf(b, skipMarker);
  ctx.spans?.set(b, position);
  switch (b.t) {
    case 'heading':
      return createHeadingNode(ctx, b, position);
    case 'paragraph':
      return createParagraphNode(ctx, b, position);
    case 'code':
      return createCodeNode(ctx, b, position);
    case 'quote':
      return createQuoteNode(ctx, b, position);
    case 'list':
      return createListNode(ctx, b, position);
    case 'table':
      return createTableNode(ctx, b, position);
    case 'hr':
      return createRuleNode(ctx, b, position);
    case 'html':
      return createHtmlNode(ctx, b, position);
    case 'footdef':
      return createFootnoteNode(ctx, b, position);
    case 'deflist':
      return createDefinitionListNode(ctx, b, position);
    case 'container':
      return createContainerNode(ctx, b, position);
    case 'admonition':
      return createAdmonitionNode(ctx, b, position);
    case 'math':
      return createMathNode(ctx, b, position);
    case 'frontmatter':
      return createFrontMatterNode(ctx, b, position);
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
    inlines: createAstInlines,
    rawInlines: (list, raw, line, position) =>
      createAstInlines(list, positions.mapper(raw, line), position),
    blocks: (list, skipMarkerFirst = false) =>
      list.map((b, idx) => ctx.block(b, skipMarkerFirst && idx === 0)),
    block: (b, skipMarker) => createBlockNode(ctx, b, skipMarker),
  };
  return ctx;
}
