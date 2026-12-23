import { type TreeClipNode, FORMAT } from './tree-clipboard-types.js';
import { TreeClipboardCopy } from './tree-clipboard-copy.js';

/** Parses pasted text into nodes. */
export abstract class TreeClipboardParse extends TreeClipboardCopy {
  // ------------------------------------------------------------- paste

  parseText(text: string): TreeClipNode[] {
    const trimmed = text.trim();
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as {
          format?: string;
          nodes?: TreeClipNode[];
        };
        if (parsed.format === FORMAT && Array.isArray(parsed.nodes))
          return this.fresh(parsed.nodes);
      } catch {
        /* plain text */
      }
    }
    const roots: TreeClipNode[] = this.parseClipRows(text);
    return roots;
  }

  /** Parses the clipboard lines into nodes by their indentation. */
  protected parseClipRows(text: string) {
    const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '');
    const indents = lines.map((l) => /^[\t ]*/.exec(l)![0]);
    const hierarchy = this.opt.parseHierarchy !== false;
    let unit = 2;
    if (this.opt.indentDetection !== false) {
      const spaces = indents
        .filter((i) => i && !i.includes('\t'))
        .map((i) => i.length);
      const diffs = [...new Set(spaces)].sort((a, b) => a - b);
      unit = diffs.length
        ? Math.min(...diffs.map((d, i) => (i ? d - diffs[i - 1]! : d))) || 2
        : 2;
    }
    const fields = this.leaves().map((l) => this.ed.fieldOf(l.id));
    const nameField = this.ed.fieldOf(this.grid.treeField);
    const roots: TreeClipNode[] = [];
    const stack: { level: number; node: TreeClipNode; }[] = [];
    lines.forEach((line, i) => {
      const ind = indents[i]!;
      const raw = hierarchy
        ? ind.includes('\t')
          ? ind.replace(/[^\t]/g, '').length
          : Math.floor(ind.length / unit)
        : 0;
      const parts = line.slice(ind.length).split('\t');
      const data: Record<string, unknown> = {};
      if (parts.length > 1)
        parts.forEach((p, k) => {
          if (fields[k]) data[fields[k]] = p;
        });
      else data[nameField] = parts[0];
      const level = Math.min(
        raw,
        stack.length ? stack[stack.length - 1]!.level + 1 : 0
      );
      while (stack.length && stack[stack.length - 1]!.level >= level)
        stack.pop();
      const node: TreeClipNode = { data, children: [] };
      if (stack.length) stack[stack.length - 1]!.node.children.push(node);
      else roots.push(node);
      stack.push({ level, node });
    });
    return roots;
  }


  protected fresh(nodes: TreeClipNode[]): TreeClipNode[] {
    const idField = this.grid.idField ?? 'id';
    const pf = this.grid.parentIdField ?? 'parentId';
    return nodes.map((n) => {
      const data = { ...n.data };
      delete data[idField];
      delete data[pf];
      return { data, children: this.fresh(n.children ?? []) };
    });
  }
}
