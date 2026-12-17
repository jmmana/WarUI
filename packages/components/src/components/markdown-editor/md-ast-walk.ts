/** Bump when the shape of the AST changes in a breaking way. */
export const MD_AST_SCHEMA_VERSION = 1;

/** Alias that keeps the original public name. */
export const mdAstSchemaVersion = MD_AST_SCHEMA_VERSION;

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
export function applyMdWalk(root: MdAstNode, visitor: Visit): void {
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

/** Alias that keeps the original public name. */
export const mdWalk = applyMdWalk;
