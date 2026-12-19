import type { CascadingNode } from './cascading-select-tree-types.js';
import { text } from './cascading-select-tree.js';
import { cascadingSelectPath, cascadingSelectWalk } from './cascading-select-paths.js';

export interface CascadingSearchOptions {
  fields?: readonly ('label' | 'value' | 'description' | 'keywords')[];
  leavesOnly?: boolean;
  ignoreCase?: boolean;
  ignoreAccents?: boolean;
  normalize?: (text: string) => string;
  filter?: (node: CascadingNode, query: string) => boolean;
  fuzzy?: boolean;
  limit?: number;
  sort?: boolean | ((a: CascadingNode, b: CascadingNode) => number);
  locale?: string;
}

export function cascadingSelectNormalize(
  value: string,
  options: CascadingSearchOptions = {},
): string {
  let out = options.normalize ? options.normalize(value) : value;
  if (options.ignoreAccents ?? true)
    out = out.normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (options.ignoreCase ?? true) out = out.toLocaleLowerCase(options.locale);
  return out;
}

export function fuzzyMatch(haystack: string, needle: string): boolean {
  let at = 0;
  for (const char of haystack) if (char === needle[at]) at += 1;
  return at === needle.length;
}

export function cascadingSelectMatches(
  node: CascadingNode,
  query: string,
  options: CascadingSearchOptions = {},
): boolean {
  if (options.filter) return options.filter(node, query);
  const needle = cascadingSelectNormalize(query.trim(), options);
  if (!needle) return false;
  const fields = options.fields ?? ['label', 'keywords'];
  const texts: string[] = [];
  if (fields.includes('label')) texts.push(node.label);
  if (fields.includes('value')) texts.push(text(node.value));
  if (fields.includes('description') && node.description)
    texts.push(node.description);
  if (fields.includes('keywords')) texts.push(...node.keywords);
  return texts.some((item) => {
    const hay = cascadingSelectNormalize(item, options);
    return options.fuzzy ? fuzzyMatch(hay, needle) : hay.includes(needle);
  });
}

export interface CascadingSearchResult {
  node: CascadingNode;
  path: CascadingNode[];
}

export function cascadingSelectSearch(
  roots: readonly CascadingNode[],
  query: string,
  options: CascadingSearchOptions = {},
): CascadingSearchResult[] {
  const out: CascadingSearchResult[] = [];
  cascadingSelectWalk(roots, (node) => {
    if (options.leavesOnly && node.children.length > 0) return;
    if (cascadingSelectMatches(node, query, options))
      out.push({ node, path: cascadingSelectPath(node) });
  });
  if (options.sort) {
    const compare =
      typeof options.sort === 'function'
        ? options.sort
        : (a: CascadingNode, b: CascadingNode) =>
            new Intl.Collator(options.locale).compare(a.label, b.label);
    out.sort((a, b) => compare(a.node, b.node));
  }
  return options.limit === undefined ? out : out.slice(0, options.limit);
}

export interface CascadingSegment {
  text: string;
  match: boolean;
}

/** Splits a label into matched and unmatched pieces for highlighting. */
export function cascadingSelectHighlight(
  label: string,
  query: string,
  options: CascadingSearchOptions = {},
): CascadingSegment[] {
  const needle = cascadingSelectNormalize(query.trim(), options);
  if (!needle) return [{ text: label, match: false }];
  const chars = [...label];
  const folded = chars.map((c) => cascadingSelectNormalize(c, options));
  const joined = folded.join('');
  const at = joined.indexOf(needle);
  if (at < 0 || folded.some((c) => c.length !== 1))
    return [{ text: label, match: false }];
  return [
    { text: chars.slice(0, at).join(''), match: false },
    { text: chars.slice(at, at + needle.length).join(''), match: true },
    { text: chars.slice(at + needle.length).join(''), match: false },
  ].filter((part) => part.text);
}

/** Plain-text path of a node, e.g. for the field and for announcements. */
export function cascadingSelectPathText(
  node: CascadingNode,
  separator = ' / ',
  leafOnly = false,
): string {
  return leafOnly
    ? node.label
    : cascadingSelectPath(node)
        .map((n) => n.label)
        .join(separator);
}

/** Replaces `{n}` and `{count, plural, one {...} other {...}}` in a message. */
export function cascadingSelectFormatMessage(
  template: string,
  values: Record<string, string | number>,
  locale = 'en',
): string {
  const plural = /\{(\w+),\s*plural,\s*((?:\w+\s*\{[^}]*\}\s*)+)\}/g;
  return template
    .replace(plural, (_all, name: string, cases: string) => {
      const count = Number(values[name] ?? 0);
      const table = new Map<string, string>();
      for (const part of cases.matchAll(/(\w+)\s*\{([^}]*)\}/g))
        table.set(part[1] ?? '', part[2] ?? '');
      const rule = new Intl.PluralRules(locale).select(count);
      return (table.get(rule) ?? table.get('other') ?? '').replace(
        '#',
        String(count),
      );
    })
    .replace(/\{(\w+)\}/g, (_all, name: string) => String(values[name] ?? ''));
}
