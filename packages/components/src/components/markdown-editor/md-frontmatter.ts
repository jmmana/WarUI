/** Small YAML and TOML readers for front matter. They cover the subset used for page metadata. */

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

const NUM = /^[-+]?(?:\d[\d_]*)(?:\.\d+)?(?:[eE][-+]?\d+)?$/;

function scalar(text: string): unknown {
  const t = text.trim();
  if (t === '' || t === '~' || /^null$/i.test(t)) return null;
  if (/^(true|false)$/i.test(t)) return t.toLowerCase() === 'true';
  if (NUM.test(t)) return Number(t.replace(/_/g, ''));
  if (/^0x[0-9a-f]+$/i.test(t)) return Number.parseInt(t, 16);
  if (/^"(?:[^"\\]|\\.)*"$/.test(t))
    return t
      .slice(1, -1)
      .replace(/\\(["\\/nrt])/g, (_, c: string) =>
        c === 'n' ? '\n' : c === 't' ? '\t' : c === 'r' ? '\r' : c,
      );
  if (/^'(?:[^']|'')*'$/.test(t)) return t.slice(1, -1).replace(/''/g, "'");
  return t;
}

/** Reads a flow collection ([a, b] or {a: 1}) or a scalar starting at index i. */
function flow(src: string, start: number, toml = false): [unknown, number] {
  let i = start;
  const ws = (): void => {
    while (i < src.length && /\s/.test(src[i]!)) i++;
  };
  const value = (): unknown => {
    ws();
    const ch = src[i];
    if (ch === '[') {
      i++;
      const list: unknown[] = [];
      for (;;) {
        ws();
        if (src[i] === ']') {
          i++;
          return list;
        }
        if (i >= src.length) throw new Error('Unclosed [ in value');
        list.push(value());
        ws();
        if (src[i] === ',') i++;
        else if (src[i] !== ']') throw new Error('Expected , or ] in list');
      }
    }
    if (ch === '{') {
      i++;
      const map: Record<string, unknown> = {};
      for (;;) {
        ws();
        if (src[i] === '}') {
          i++;
          return map;
        }
        if (i >= src.length) throw new Error('Unclosed { in value');
        const key = token(toml ? '=' : ':');
        ws();
        if (src[i] !== (toml ? '=' : ':'))
          throw new Error('Expected key separator');
        i++;
        map[String(scalar(key))] = value();
        ws();
        if (src[i] === ',') i++;
        else if (src[i] !== '}') throw new Error('Expected , or } in map');
      }
    }
    return scalar(token(''));
  };
  const token = (stop: string): string => {
    ws();
    const q = src[i];
    if (q === '"' || q === "'") {
      let j = i + 1;
      while (
        j < src.length &&
        (src[j] !== q || (q === '"' && src[j - 1] === '\\'))
      )
        j++;
      if (j >= src.length) throw new Error('Unclosed quoted string');
      const out = src.slice(i, j + 1);
      i = j + 1;
      return out;
    }
    let j = i;
    while (
      j < src.length &&
      !/[,\]}]/.test(src[j]!) &&
      (!stop || src[j] !== stop)
    )
      j++;
    const out = src.slice(i, j);
    i = j;
    return out.trim();
  };
  const v = value();
  return [v, i];
}

interface Line {
  indent: number;
  text: string;
}

function stripComment(line: string): string {
  let q = '';
  for (let i = 0; i < line.length; i++) {
    const c = line[i]!;
    if (q) {
      if (c === q && line[i - 1] !== '\\') q = '';
    } else if (c === '"' || c === "'") q = c;
    else if (c === '#' && (i === 0 || /\s/.test(line[i - 1]!)))
      return line.slice(0, i);
  }
  return line;
}

export function mdParseYaml(raw: string): unknown {
  const src = raw.split('\n');
  const lines: Line[] = [];
  for (const l of src) {
    if (/^\t/.test(l)) throw new Error('Tabs are not allowed for indentation');
    const t = stripComment(l).replace(/\s+$/, '');
    if (t.trim() === '' || /^---\s*$/.test(t)) continue;
    lines.push({ indent: /^ */.exec(t)![0].length, text: t.trim() });
  }
  if (!lines.length) return null;
  let at = 0;
  const KEY =
    /^("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^\s:#'"[{][^:]*?)\s*:(?:\s+(.*))?$/;

  const block = (indent: number): unknown => {
    const first = lines[at]!;
    if (/^-(\s|$)/.test(first.text)) return list(first.indent);
    if (KEY.test(first.text)) return map(first.indent);
    at++;
    return inline(first.text);
  };
  const inline = (text: string): unknown => {
    if (/^[[{]/.test(text)) {
      const [v, end] = flow(text, 0);
      if (text.slice(end).trim())
        throw new Error('Unexpected text after value');
      return v;
    }
    return scalar(text);
  };
  const list = (indent: number): unknown[] => {
    const out: unknown[] = [];
    while (
      at < lines.length &&
      lines[at]!.indent === indent &&
      /^-(\s|$)/.test(lines[at]!.text)
    ) {
      const rest = lines[at]!.text.replace(/^-\s*/, '');
      if (rest === '') {
        at++;
        out.push(
          at < lines.length && lines[at]!.indent > indent
            ? block(lines[at]!.indent)
            : null,
        );
      } else if (KEY.test(rest) && !/^[[{]/.test(rest)) {
        lines[at] = { indent: indent + 2, text: rest };
        out.push(map(indent + 2));
      } else {
        at++;
        out.push(inline(rest));
      }
    }
    return out;
  };
  const map = (indent: number): Record<string, unknown> => {
    const out: Record<string, unknown> = {};
    while (at < lines.length && lines[at]!.indent === indent) {
      const m = KEY.exec(lines[at]!.text);
      if (!m) throw new Error(`Cannot read line "${lines[at]!.text}"`);
      const key = String(scalar(m[1]!));
      const rest = (m[2] ?? '').trim();
      at++;
      if (/^[|>][+-]?$/.test(rest)) {
        const body: string[] = [];
        while (at < lines.length && lines[at]!.indent > indent) {
          body.push(lines[at]!.text);
          at++;
        }
        out[key] = rest[0] === '|' ? body.join('\n') : body.join(' ');
      } else if (rest === '') {
        const next = lines[at];
        out[key] =
          next &&
          (next.indent > indent ||
            (next.indent === indent && /^-(\s|$)/.test(next.text)))
            ? block(next.indent)
            : null;
      } else out[key] = inline(rest);
    }
    return out;
  };
  const result = block(lines[0]!.indent);
  if (at < lines.length)
    throw new Error(`Unexpected line "${lines[at]!.text}"`);
  return result;
}

export function mdParseToml(raw: string): unknown {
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
    k.split('.').map((p) => String(scalar(p.trim())));
  for (const [n, line] of raw.split('\n').entries()) {
    const t = stripComment(line).trim();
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
    const [v, end] = flow(eq[2]!, 0, true);
    if (eq[2]!.slice(end).trim())
      throw new Error(`Line ${n + 1}: unexpected text after value`);
    target[path[path.length - 1]!] = v;
  }
  return root;
}

export function mdReadFrontMatter(
  raw: string,
  format: MdFrontMatterFormat,
  custom?: MdFrontMatterParser,
): MdFrontMatter {
  try {
    const data = custom
      ? custom(raw, format)
      : format === 'yaml'
        ? mdParseYaml(raw)
        : mdParseToml(raw);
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
