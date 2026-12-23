import { TreeNode, nodeState } from './tree-node.js';
import type { NodeState, MakeNode } from './tree-model-types.js';
import { read, isIterable } from './tree-model-support.js';
import { TreeModelBind } from './tree-model-bind.js';

/** Building nodes from nested children. */
export abstract class TreeModelNested extends TreeModelBind {
  /** Row id for a nested row; a repeated object falls back to its path. */
  protected nestedId(
    row: unknown,
    parent: TreeNode | undefined,
    fallback: string,
    seen: Set<unknown>,
  ): string {
    let duplicateRef = false;
    if (row !== null && typeof row === 'object') {
      if (seen.has(row)) {
        duplicateRef = true;
        this.host.warn(
          'the same object appears twice in the tree; identity falls back to the path.',
        );
      }
      seen.add(row);
    }
    return duplicateRef ? fallback : this.keyOf(row, parent, fallback);
  }

  /** Reads the children rows of a nested row, recording errors on its state. */
  protected nestedChildren(
    row: unknown,
    id: string,
    state: NodeState,
  ): unknown[] | undefined {
    const o = this.opt;
    const field = o.childrenField ?? 'children';
    const limit = o.maxChildren ?? 100000;
    let kids: unknown[] | undefined;
    try {
      let raw: unknown;
      if (o.getChildren) {
        this.childrenCalls.set(row, (this.childrenCalls.get(row) ?? 0) + 1);
        raw = o.getChildren(row);
        if (raw && typeof (raw as Promise<unknown>).then === 'function')
          throw new Error(
            'getChildren returned a Promise; use loadChildren for asynchronous children.',
          );
      } else raw = read(row, field);
      if (raw === null || raw === undefined) kids = undefined;
      else if (Array.isArray(raw)) {
        kids = raw as unknown[];
        state.hasArray = true;
      } else if (isIterable(raw) && typeof raw !== 'string') {
        kids = [];
        for (const item of raw) {
          if (kids.length >= limit) {
            this.host.warn(
              `maxChildren (${limit}) reached; the rest is ignored.`,
            );
            break;
          }
          kids.push(item);
        }
        state.hasArray = true;
      } else {
        this.host.warn(
          `"${field}" of row "${id}" is not an array; the row is a leaf.`,
        );
      }
    } catch (error) {
      state.loadState = 'error';
      state.error = error;
      this.host.emit('data-error', { id, error });
    }
    return kids;
  }

  protected buildNested(rows: unknown[], make: MakeNode): TreeNode[] {
    const o = this.opt;
    const out: TreeNode[] = [];
    if (o.getChildren && o.childrenField)
      this.host.warn(
        'getChildren and childrenField are both set; getChildren wins.',
      );
    const seen = new Set<unknown>();
    const stack: {
      rows: readonly unknown[];
      parent: TreeNode | undefined;
      into: TreeNode[];
      idx: number;
    }[] = [{ rows, parent: undefined, into: out, idx: 0 }];
    // Depth-first with an explicit stack, so a 150-level chain is safe.
    while (stack.length) {
      const frame = stack[stack.length - 1]!;
      if (frame.idx >= frame.rows.length) {
        stack.pop();
        continue;
      }
      const index = frame.idx++;
      const row = frame.rows[index];
      const fallback = frame.parent
        ? `${frame.parent.id}/${index}`
        : String(index);
      const id = this.nestedId(row, frame.parent, fallback, seen);
      const node = make(id, row, frame.parent);
      frame.into.push(node);
      const state = nodeState(node);
      const kids = this.nestedChildren(row, id, state);
      if (kids && kids.length)
        stack.push({ rows: kids, parent: node, into: state.children, idx: 0 });
    }
    return out;
  }
}
