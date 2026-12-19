import type { MdBlock, MdDocument, MdInline } from './md-parse.js';
import type { Source, createAstPositions } from './md-ast-positions.js';
import type { MdAstNode, MdPoint, MdPosition } from './md-ast-walk.js';

/** Everything the block and inline builders share while one AST is built. */
export interface AstContext extends ReturnType<typeof createAstPositions> {
  doc: MdDocument;
  src: Source;
  spans: Map<MdBlock, MdPosition> | undefined;
  inlines: (
    list: MdInline[],
    map: (i: number) => MdPoint,
    fallback: MdPosition,
  ) => MdAstNode[];
  rawInlines: (
    list: MdInline[],
    raw: string,
    line: number,
    position: MdPosition,
  ) => MdAstNode[];
  blocks: (list: MdBlock[], skipMarkerFirst?: boolean) => MdAstNode[];
  block: (b: MdBlock, skipMarker: boolean) => MdAstNode;
}
