import type { ContentMatch, RichTextMark, RichTextNode, RichTextNodeType, RichTextSchema } from './rte-schema.js';
import { docEquals, sameMarks } from './rte-doc-tokens.js';
import { resolveAttrs, type RichTextAttrIssue, type RichTextAttrPolicy, type RichTextNormalizationReport, type RichTextNormalizeEntry } from './rte-doc-attrs.js';

export interface RichTextNormalizeOptions {
  attrPolicy?: RichTextAttrPolicy;
  onAttrIssue?: (issue: RichTextAttrIssue) => void;
}

/** Repairs a document so it is valid against the schema; reports every repair. */
interface NormalizeContext {
  schema: RichTextSchema;
  policy: RichTextAttrPolicy;
  options: RichTextNormalizeOptions;
  note: (path: string, rule: string, action: string, detail?: string) => void;
}

/** Filters and resolves attributes on marks allowed inside a parent node. */
function collectValidMarks(ctx: NormalizeContext, marks: RichTextMark[], parent: string, path: string): RichTextMark[] {
    const kept: RichTextMark[] = [];
    for (const m of marks) {
      if (!ctx.schema.marks[m.type]) {
        ctx.note(path, 'unknown-mark', 'remove', m.type);
        continue;
      }
      if (!ctx.schema.allowsMark(parent, m.type)) {
        ctx.note(path, 'mark-not-allowed', 'remove', m.type);
        continue;
      }
      const spec = ctx.schema.marks[m.type]!.spec;
      const issues: RichTextAttrIssue[] = [];
      const attrs = resolveAttrs(spec.attrs, m.attrs, ctx.policy, issues, m.type);
      issues.forEach((i) => ctx.options.onAttrIssue?.(i));
      if (!attrs) {
        ctx.note(path, 'invalid-mark-attrs', 'remove', m.type);
        continue;
      }
      const next: RichTextMark = { type: m.type };
      if (Object.keys(attrs).length) next.attrs = attrs;
      if (kept.some((k) => k.type === m.type)) continue;
      kept.push(next);
    }
  return kept;
}

/** Sorts marks by schema rank and resolves mutual exclusions. */
function fitNodeMarks(ctx: NormalizeContext, marks: RichTextMark[] | undefined, parent: string, path: string): RichTextMark[] | undefined {
  if (!marks?.length) return undefined;
  const kept = collectValidMarks(ctx, marks, parent, path);
    kept.sort(
      (a, b) => ctx.schema.marks[a.type]!.rank - ctx.schema.marks[b.type]!.rank,
    );
    const out: RichTextMark[] = [];
    for (const m of kept) {
      const clash = out.find(
        (o) =>
          ctx.schema.marks[o.type]!.excludes.includes(m.type) && o.type !== m.type,
      );
      const clashed = kept.find(
        (o) =>
          ctx.schema.marks[m.type]!.excludes.includes(o.type) &&
          o.type !== m.type &&
          out.includes(o),
      );
      if (clash) {
        ctx.note(path, 'mark-excluded', 'remove', m.type);
        continue;
      }
      if (clashed) {
        out.splice(out.indexOf(clashed), 1, m);
        continue;
      }
      out.push(m);
    }
    return out.length ? out : undefined;
}

/** Merges adjacent text nodes carrying identical mark sets. */
function mergeTextNodes(list: RichTextNode[]): RichTextNode[] {
    const out: RichTextNode[] = [];
    for (const n of list) {
      const last = out[out.length - 1];
      if (
        n.type === 'text' &&
        last?.type === 'text' &&
        sameMarks(last.marks, n.marks)
      )
        out[out.length - 1] = { ...last, text: last.text! + n.text! };
      else out.push(n);
    }
    return out;
}

/** Attempts to wrap an inline node in a schema-valid textblock wrapper. */
function tryWrapInlineChild(ctx: NormalizeContext, child: RichTextNode, match: ContentMatch, path: string): { node: RichTextNode; after: ContentMatch; type: string } | null {
  const w = match.next.find((n) => ctx.schema.nodes[n]!.isTextblock && ctx.schema.nodes[n]!.match.matchType(child.type) && ctx.schema.defaultAttrs(n));
  const after = w ? match.matchType(w) : null;
  if (!w || !after) return null;
  const node: RichTextNode = { type: w, content: [child] };
  const a = ctx.schema.defaultAttrs(w)!;
  if (Object.keys(a).length) node.attrs = a;
  ctx.note(path, 'inline-in-block-context', 'wrap', w);
  return { node, after, type: w };
}

/** Inserts one required intermediate node if it allows `child` to match. */
function tryFillBeforeChild(ctx: NormalizeContext, child: RichTextNode, match: ContentMatch, out: RichTextNode[], path: string): ContentMatch | null {
  for (const n of match.next) {
    const mid = match.matchType(n);
    const created = ctx.schema.nodes[n] && !ctx.schema.nodes[n].isText ? ctx.schema.createDefault(n) : null;
    if (mid && created && mid.matchType(child.type)) {
      ctx.note(path, 'missing-required-child', 'insert', n);
      out.push(created, child);
      return mid.matchType(child.type)!;
    }
  }
  return null;
}

/** Fits a sequence of child nodes against the parent's content match expression. */
function fitSequence(ctx: NormalizeContext, kids: RichTextNode[], parent: string, path: string, complete: false): RichTextNode[];
function fitSequence(ctx: NormalizeContext, kids: RichTextNode[], parent: string, path: string, complete: true): RichTextNode[] | null;
function fitSequence(ctx: NormalizeContext, kids: RichTextNode[], parent: string, path: string, complete: boolean): RichTextNode[] | null {
  const pt = ctx.schema.nodes[parent]!;
  if (!complete) return kids;
  let match = pt.match;
  const out: RichTextNode[] = [];
  let wrapper: { node: RichTextNode; type: string } | null = null;
  const queue = [...mergeTextNodes(kids)];
  while (queue.length) {
    const child = queue.shift()!;
    const ct = ctx.schema.nodes[child.type]!;
    const next = match.matchType(child.type);
    if (next) { out.push(child); match = next; wrapper = null; continue; }
    if (wrapper && ct.isInline) {
      let wm = ctx.schema.nodes[wrapper.type]!.match;
      for (const c of wrapper.node.content!) wm = wm.matchType(c.type) ?? wm;
      if (wm.matchType(child.type)) { wrapper.node.content!.push(child); continue; }
    }
    if (ct.isInline) {
      const wrapped = tryWrapInlineChild(ctx, child, match, path);
      if (wrapped) { out.push(wrapped.node); match = wrapped.after; wrapper = { node: wrapped.node, type: wrapped.type }; continue; }
    }
    const filled = tryFillBeforeChild(ctx, child, match, out, path);
    if (filled) { match = filled; continue; }
    if (!ct.isLeaf && child.content) { ctx.note(path, 'not-allowed', 'unwrap', child.type); queue.unshift(...mergeTextNodes(child.content)); continue; }
    ctx.note(path, 'not-allowed', 'remove', child.type);
  }
    if (!match.validEnd) {
      const fill = match.fill(
        (n) => !ctx.schema.nodes[n]!.isText && ctx.schema.createDefault(n) !== null,
      );
      if (!fill) return null;
      for (const n of fill) {
        ctx.note(path, 'missing-required-child', 'insert', n);
        out.push(ctx.schema.createDefault(n)!);
      }
    }
    return out;
}

/** Fits a known non-text node's attributes, inline marks, and child content. */
function fitKnownNode(ctx: NormalizeContext, node: RichTextNode, t: RichTextNodeType, parent: string, path: string): RichTextNode[] {
    const issues: RichTextAttrIssue[] = [];
    const attrs = resolveAttrs(
      t.spec.attrs,
      node.attrs,
      ctx.policy,
      issues,
      node.type,
    );
    issues.forEach((i) => ctx.options.onAttrIssue?.(i));
    if (!attrs) {
      ctx.note(path, 'invalid-attrs', 'unwrap', node.type);
      return fitSequence(ctx, 
        (node.content ?? []).flatMap((c, i) => fitNode(ctx, c, parent, `${path}/${i}`)),
        parent,
        path,
        false,
      );
    }
    const out: RichTextNode = { type: node.type };
    if (Object.keys(attrs).length) out.attrs = attrs;
    if (node.marks?.length && t.isInline) {
      const marks = fitNodeMarks(ctx, node.marks, parent, path);
      if (marks) out.marks = marks;
    }
    if (t.isLeaf) return [out];
    const kids = (node.content ?? []).flatMap((c, i) =>
      fitNode(ctx, c, node.type, `${path}/${i}`),
    );
    const content = fitSequence(ctx, kids, node.type, path, true);
    if (content === null) {
      ctx.note(path, 'unfillable', 'remove', node.type);
      return [];
    }
    out.content = content;
    return [out];
}

/** Fits one document node recursively against the schema, unwrapping or repairing invalid nodes. */
function fitNode(ctx: NormalizeContext, node: RichTextNode, parent: string, path: string): RichTextNode[] {
    const t = ctx.schema.nodes[node.type];
    if (!t) {
      ctx.note(path, 'unknown-node', 'unwrap', node.type);
      if (node.content)
        return fitSequence(ctx, 
          node.content.flatMap((c, i) => fitNode(ctx, c, parent, `${path}/${i}`)),
          parent,
          path,
          false,
        );
      if (node.text)
        return fitNode(ctx, 
          {
            type: 'text',
            text: node.text,
            ...(node.marks ? { marks: node.marks } : {}),
          },
          parent,
          path,
        );
      return [];
    }
    if (t.isText) {
      if (!node.text) return [];
      const marks = fitNodeMarks(ctx, node.marks, parent, path);
      return [{ type: 'text', text: node.text, ...(marks ? { marks } : {}) }];
    }
  return fitKnownNode(ctx, node, t, parent, path);
}

/** Repairs a document so it is valid against the schema; reports every repair. */
export function normalizeDoc(schema: RichTextSchema, doc: RichTextNode, options: RichTextNormalizeOptions = {}): { doc: RichTextNode; report: RichTextNormalizationReport } {
  const entries: RichTextNormalizeEntry[] = [];
  const policy = options.attrPolicy ?? 'coerce';
  const note = (path: string, rule: string, action: string, detail?: string): void => {
    entries.push({ path: path || '/', rule, action, ...(detail ? { detail } : {}) });
  };
  const ctx: NormalizeContext = { schema, policy, options, note };
  const kids = (doc.content ?? []).flatMap((c, i) =>
    fitNode(ctx, c, schema.top, `/${i}`),
  );
  let content = fitSequence(ctx, kids, schema.top, '', true);
  if (content === null) {
    note('', 'unfillable', 'reset');
    content = schema.createDefault(schema.top)?.content ?? [];
  }
  const normalized: RichTextNode = { type: schema.top, content };
  if (doc.attrs) normalized.attrs = doc.attrs;
  const changed = entries.length > 0 || !docEquals(doc, normalized);
  return { doc: normalized, report: { changed, entries } };
}
