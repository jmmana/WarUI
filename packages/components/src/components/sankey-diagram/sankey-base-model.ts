import type { WarSankeyDiagramIssue, WarSankeyDiagramLink, WarSankeyDiagramNode } from './sankey-types.js';
import { str } from './sankey-text.js';
import { toNumber, field } from '../chart-kit/chart-element.js';
import { getSankeyHost } from './sankey-host.js';
import { SankeyBaseState } from './sankey-base-state.js';

/** Issues, links and parsing of the sankey diagram data. */
export abstract class SankeyBaseModel extends SankeyBaseState {
  /** Problems found in the current records. */
  get issues(): WarSankeyDiagramIssue[] {
    const host = getSankeyHost(this);
    return [...host.issueList];
  }


  /** The links that are drawn, with their values. */
  getLinks(): WarSankeyDiagramLink[] {
    const host = getSankeyHost(this);
    return host.shown.map((l) => ({ ...l }));
  }


  // Data

  private parse(records: unknown[]): {
    links: WarSankeyDiagramLink[];
    issues: WarSankeyDiagramIssue[];
    nodes: Map<string, WarSankeyDiagramNode>;
  } {
    const host = getSankeyHost(this);
    const issues: WarSankeyDiagramIssue[] = [];
    const out: WarSankeyDiagramLink[] = [];
    const nodes = new Map<string, WarSankeyDiagramNode>();
    for (const n of host.nodes ?? [])
      nodes.set(String(n.id), { ...n, id: String(n.id) });
    const push = this.createLinkReader(nodes, issues, out);
    this.readLinkRecords(records, push);
    let links = this.collapseGroups(out, nodes);
    if (host.mergeParallel) links = this.mergeParallelLinks(links);
    const seen = new Map<string, number>();
    for (const l of links) {
      const base = `${l.source}>${l.target}`;
      const n = seen.get(base) ?? 0;
      seen.set(base, n + 1);
      l.id = n ? `${base}#${n + 1}` : base;
    }
    return { links, issues, nodes };
  }

  /** Returns the function that validates one link and adds it, or records the issue. */
  private createLinkReader(
    nodes: Map<string, WarSankeyDiagramNode>,
    issues: WarSankeyDiagramIssue[],
    out: WarSankeyDiagramLink[],
  ): (s: unknown, t: unknown, v: unknown, raw: unknown) => void {
    const need = (id: string) => {
      if (!nodes.has(id)) nodes.set(id, { id });
    };
    return (s, t, v, raw) => {
      const source = str(s);
      const target = str(t);
      const value = toNumber(v);
      if (!source || !target)
        return void issues.push({
          kind: 'missing-end',
          message: 'A link has no source or no target and is ignored',
        });
      if (source === target)
        return void issues.push({
          kind: 'self-link',
          message: `${source} links to itself and is ignored`,
        });
      if (value === null || !Number.isFinite(value) || value <= 0)
        return void issues.push({
          kind: 'invalid-value',
          message: `${source} to ${target}: the value is not a positive number`,
        });
      need(source);
      need(target);
      out.push({ id: '', source, target, value, raw });
    };
  }

  /** Reads each record as a triple, a tree or a source and target row. */
  private readLinkRecords(
    records: unknown[],
    push: (s: unknown, t: unknown, v: unknown, raw: unknown) => void,
  ): void {
    const host = getSankeyHost(this);
    const tree = (record: unknown, parent: string | undefined): number => {
      const name = str(field(record, 'name') ?? field(record, 'id'));
      const kids = field(record, this.childrenField);
      const own = toNumber(field(record, this.valueField));
      const sum = Array.isArray(kids)
        ? kids.reduce<number>((s, k) => s + tree(k, name), 0)
        : 0;
      const value = own ?? sum;
      if (parent) push(parent, name, value, record);
      return value;
    };
    for (const record of records) {
      if (Array.isArray(record)) push(record[0], record[1], record[2], record);
      else if (
        record &&
        typeof record === 'object' &&
        Array.isArray(field(record, this.childrenField))
      )
        tree(record, undefined);
      else
        push(
          field(record, host.sourceField),
          field(record, host.targetField),
          field(record, this.valueField),
          record,
        );
    }
  }

  /** Replaces the nodes of each collapsed group with one `group:` node. */
  private collapseGroups(
    out: WarSankeyDiagramLink[],
    nodes: Map<string, WarSankeyDiagramNode>,
  ): WarSankeyDiagramLink[] {
    const host = getSankeyHost(this);
    if (!host.collapsed.length) return out;
    const rep = (id: string): string => {
      const group = str(field(nodes.get(id) ?? {}, host.groupField));
      return group && host.collapsed.includes(group) ? `group:${group}` : id;
    };
    const links: WarSankeyDiagramLink[] = [];
    for (const l of out) {
      const source = rep(l.source);
      const target = rep(l.target);
      if (source !== target) links.push({ ...l, source, target });
    }
    for (const group of host.collapsed) {
      const key = `group:${group}`;
      if (links.some((l) => l.source === key || l.target === key))
        nodes.set(key, { id: key, name: group, group });
    }
    for (const id of [...nodes.keys()])
      if (id.indexOf('group:') !== 0 && rep(id) !== id) nodes.delete(id);
    return links;
  }

  /** Adds up the links that share a source and a target. */
  private mergeParallelLinks(
    links: WarSankeyDiagramLink[],
  ): WarSankeyDiagramLink[] {
    const merged = new Map<string, WarSankeyDiagramLink>();
    for (const l of links) {
      const key = `${l.source}\n${l.target}`;
      const have = merged.get(key);
      if (have) have.value += l.value;
      else merged.set(key, { ...l });
    }
    return [...merged.values()];
  }


  private nameOf(key: string): string {
    const host = getSankeyHost(this);
    return str(host.names.get(key)?.name) || key;
  }
}
