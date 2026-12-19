import { type MdBlock, type MdDocument } from './md-parse.js';
import { createAstContext } from './md-ast-build.js';
import { getSourceLines } from './md-ast-positions.js';
import {
  MD_AST_SCHEMA_VERSION,
  type MdAstRoot,
  type MdPosition,
} from './md-ast-walk.js';

export {
  mdAstSchemaVersion,
  mdWalk,
  type MdAstNode,
  type MdAstRoot,
  type MdPoint,
  type MdPosition,
} from './md-ast-walk.js';

/** Builds the unist-like AST of a parsed document; text is the normalised source the document came from. */
export function createMdAst(
  doc: MdDocument,
  text: string,
  spans?: Map<MdBlock, MdPosition>,
): MdAstRoot {
  const ctx = createAstContext(doc, getSourceLines(text.replace(/^﻿/, '')), spans);
  const children = ctx.blocks(doc.blocks);
  const root: MdAstRoot = {
    type: 'root',
    schemaVersion: MD_AST_SCHEMA_VERSION,
    children,
    position: {
      start: ctx.point(1, 1),
      end: ctx.lineEnd(ctx.src.lines.length),
    },
  };
  // Plain JSON: drops undefined values and guarantees no functions or cycles survive.
  return JSON.parse(JSON.stringify(root)) as MdAstRoot;
}

/** Alias that keeps the original public name. */
export const mdToAst = createMdAst;
