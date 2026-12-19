import type { MakeNode, PathContext } from './tree-model-types.js';
import { TreeNode, nodeState } from './tree-node.js';
import { read } from './tree-model-support.js';
import { TreeModelFlat } from './tree-model-flat.js';

/** Building nodes from data paths. */
export abstract class TreeModelPath extends TreeModelFlat {
  protected buildPath(
    rows: unknown[],
    make: MakeNode,
    issues: { duplicates: string[] },
  ): TreeNode[] {
    void issues;
    const pc: PathContext = {
      make,
      sep: this.opt.pathSeparator ?? '/',
      sensitive: this.opt.caseSensitivePaths !== false,
      out: [],
      byKey: new Map<string, TreeNode>(),
    };
    for (const row of rows) this.addPathRow(pc, row);
    return pc.out;
  }

  /** Splits a row path into non-empty segments. */
  protected pathSegments(row: unknown, sep: string): string[] {
    const o = this.opt;
    const raw = o.getDataPath
      ? o.getDataPath(row)
      : read(row, o.pathField ?? 'path');
    const list = Array.isArray(raw)
      ? (raw as unknown[]).map(String)
      : typeof raw === 'string'
        ? raw.split(sep)
        : [];
    return list.filter((s) => s !== '');
  }

  /** Lookup key of a path, honouring caseSensitivePaths. */
  protected pathKey(pc: PathContext, segs: readonly string[]): string {
    return JSON.stringify(
      pc.sensitive ? segs : segs.map((s) => s.toLowerCase()),
    );
  }

  /** Returns the node for a path prefix, creating filler rows as needed. */
  protected ensurePath(
    pc: PathContext,
    segs: string[],
    upto: number,
  ): TreeNode {
    const prefix = segs.slice(0, upto);
    const key = this.pathKey(pc, prefix);
    let node = pc.byKey.get(key);
    if (node) return node;
    const parent = upto > 1 ? this.ensurePath(pc, segs, upto - 1) : undefined;
    const text = prefix.join(pc.sep);
    const rowData = this.opt.fillerRowFactory
      ? this.opt.fillerRowFactory(prefix, text)
      : { name: prefix[prefix.length - 1], path: text };
    node = pc.make(`path:${text}`, rowData, parent);
    const s = nodeState(node);
    s.filler = true;
    s.synthetic = false;
    pc.byKey.set(key, node);
    (parent ? nodeState(parent).children : pc.out).push(node);
    return node;
  }

  /** Adds one row at its path, promoting a filler row when it already exists. */
  protected addPathRow(pc: PathContext, row: unknown): void {
    const { out, byKey, make, sep } = pc;
    const segs = this.pathSegments(row, sep);
    if (!segs.length) {
      out.push(
        make(this.keyOf(row, undefined, `row:${out.length}`), row, undefined),
      );
      return;
    }
    const key = this.pathKey(pc, segs);
    const existing = byKey.get(key);
    if (existing && nodeState(existing).filler) {
      const s = nodeState(existing);
      const wasId = s.id;
      const id = this.keyOf(row, s.parent, wasId);
      s.row = row;
      s.filler = false;
      if (id !== wasId) this.renameNode(existing, id);
      return;
    }
    const parent =
      segs.length > 1 ? this.ensurePath(pc, segs, segs.length - 1) : undefined;
    if (existing)
      this.host.warn(`two records have the path "${segs.join(sep)}".`);
    const fallback = `path:${segs.join(sep)}`;
    const node = make(this.keyOf(row, parent, fallback), row, parent);
    if (!existing) byKey.set(key, node);
    (parent ? nodeState(parent).children : out).push(node);
  }

  protected renameNode(node: TreeNode, id: string): void {
    const s = nodeState(node);
    this.nodes.delete(s.id);
    if (this.expanded.delete(s.id)) this.expanded.add(id);
    s.id = id;
    this.nodes.set(id, node);
  }
}
