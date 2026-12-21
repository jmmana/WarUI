/** Small YAML and TOML readers for front matter. They cover the subset used for page metadata. */
import { parseFlow, parseScalar, getComment } from './md-frontmatter-flow.js';
import { parseMdYaml } from './md-frontmatter-yaml.js';

export type MdFrontMatterFormat = 'yaml' | 'toml';

export interface MdFrontMatter {
  format: MdFrontMatterFormat;
  raw: string;
  data: unknown;
  error: string | null;
}

export type MdFrontMatterParser = (
  raw: string,
  format: MdFrontMatterFormat,
) => unknown;

export { parseMdYaml };

/** Parses TOML front matter into plain data. */
export function parseMdToml(raw: string): unknown {
  const root: Record<string, unknown> = {};
  let table = root;
  const dive = (
    path: string[],
    into: Record<string, unknown>,
  ): Record<string, unknown> => {
    let cur = into;
    for (const part of path) {
      const next = cur[part];
      if (next === undefined) cur[part] = {};
      else if (typeof next !== 'object' || next === null || Array.isArray(next))
        throw new Error(`"${part}" is not a table`);
      cur = cur[part] as Record<string, unknown>;
    }
    return cur;
  };
  const keyPath = (k: string): string[] =>
    k.split('.').map((p) => String(parseScalar(p.trim())));
  for (const [n, line] of raw.split('\n').entries()) {
    const t = getComment(line).trim();
    if (!t) continue;
    const head = /^\[\[?([^\]]+)\]\]?$/.exec(t);
    if (head) {
      const arr = t.startsWith('[[');
      const path = keyPath(head[1]!);
      if (arr) {
        const parent = dive(path.slice(0, -1), root);
        const last = path[path.length - 1]!;
        const list = (parent[last] ??= []) as Record<string, unknown>[];
        table = {};
        list.push(table);
      } else table = dive(path, root);
      continue;
    }
    const eq = /^((?:"[^"]*"|'[^']*'|[^=])+?)\s*=\s*(.*)$/.exec(t);
    if (!eq) throw new Error(`Line ${n + 1}: expected key = value`);
    const path = keyPath(eq[1]!);
    const target = dive(path.slice(0, -1), table);
    const [v, end] = parseFlow(eq[2]!, 0, true);
    if (eq[2]!.slice(end).trim())
      throw new Error(`Line ${n + 1}: unexpected text after value`);
    target[path[path.length - 1]!] = v;
  }
  return root;
}

/** Reads and parses the front matter block of a document. */
export function getMdFrontMatter(
  raw: string,
  format: MdFrontMatterFormat,
  custom?: MdFrontMatterParser,
): MdFrontMatter {
  try {
    const data = custom
      ? custom(raw, format)
      : format === 'yaml'
        ? parseMdYaml(raw)
        : parseMdToml(raw);
    return { format, raw, data, error: null };
  } catch (error) {
    return {
      format,
      raw,
      data: null,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
export { parseMdYaml as mdParseYaml };
export { parseMdToml as mdParseToml };
export { getMdFrontMatter as mdReadFrontMatter };
