/** Flat token view of a document (ProseMirror-style integer positions), tree rebuild and normalization. */
import {
  type RichTextMark,
  type RichTextNode,
  type RichTextSchema,
} from './rte-schema.js';

export interface RichTextNormalizeEntry {
  path: string;
  rule: string;
  action: string;
  detail?: string;
}
export interface RichTextNormalizationReport {
  changed: boolean;
  entries: RichTextNormalizeEntry[];
}
export type RichTextAttrPolicy = 'coerce' | 'reject';
export interface RichTextAttrIssue {
  node: string;
  attr: string;
  value: unknown;
  action: string;
}

/** Applies defaults, coercion and validation to a set of attrs. `null` means invalid. */
export function resolveAttrs(
  specs: Record<string, import('./rte-schema.js').RichTextAttrSpec> | undefined,
  attrs: Record<string, unknown> | undefined,
  policy: RichTextAttrPolicy,
  issues?: RichTextAttrIssue[],
  owner = '',
): Record<string, unknown> | null {
  const out: Record<string, unknown> = {};
  for (const [k, spec] of Object.entries(specs ?? {})) {
    let v = attrs?.[k];
    if (v === undefined) v = spec.default;
    else if (spec.validate && !spec.validate(v)) {
      let fixed: unknown;
      if (policy === 'coerce' && spec.coerce) {
        fixed = spec.coerce(v);
        if (!spec.validate(fixed)) fixed = undefined;
      }
      if (fixed === undefined && policy === 'coerce') fixed = spec.default;
      issues?.push({
        node: owner,
        attr: k,
        value: v,
        action:
          fixed === undefined
            ? 'reject'
            : policy === 'coerce'
              ? 'coerce'
              : 'reject',
      });
      v = policy === 'coerce' ? fixed : undefined;
      if (policy === 'reject') return null;
    }
    if (v === undefined) {
      if (spec.required) return null;
      continue;
    }
    out[k] = v;
  }
  for (const [k, v] of Object.entries(attrs ?? {}))
    if (!(k in (specs ?? {})) && v !== undefined) out[k] = v;
  return out;
}

