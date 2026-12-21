/** Reads the subset of YAML used for page metadata. */
import { flow, scalar, stripComment } from './md-frontmatter-flow.js';

interface Line {
  indent: number;
  text: string;
}

interface YamlState {
  lines: Line[];
  at: number;
}

const KEY =
  /^("(?:[^"\\]|\\.)*"|'(?:[^']|'')*'|[^\s:#'"[{][^:]*?)\s*:(?:\s+(.*))?$/;
const LIST_ITEM = /^-(\s|$)/;

/** Reads a nested block (list, map or inline value) at the current line. */
function readBlock(state: YamlState): unknown {
  const first = state.lines[state.at]!;
  if (LIST_ITEM.test(first.text)) return readList(state, first.indent);
  if (KEY.test(first.text)) return readMap(state, first.indent);
  state.at++;
  return readInline(first.text);
}

/** Reads an inline value: a flow collection or a scalar. */
function readInline(text: string): unknown {
  if (/^[[{]/.test(text)) {
    const [v, end] = flow(text, 0);
    if (text.slice(end).trim()) throw new Error('Unexpected text after value');
    return v;
  }
  return scalar(text);
}

/** Reads a list of "- item" lines at the given indent. */
function readList(state: YamlState, indent: number): unknown[] {
  const { lines } = state;
  const out: unknown[] = [];
  while (
    state.at < lines.length &&
    lines[state.at]!.indent === indent &&
    LIST_ITEM.test(lines[state.at]!.text)
  ) {
    const rest = lines[state.at]!.text.replace(/^-\s*/, '');
    if (rest === '') {
      state.at++;
      out.push(
        state.at < lines.length && lines[state.at]!.indent > indent
          ? readBlock(state)
          : null,
      );
    } else if (KEY.test(rest) && !/^[[{]/.test(rest)) {
      lines[state.at] = { indent: indent + 2, text: rest };
      out.push(readMap(state, indent + 2));
    } else {
      state.at++;
      out.push(readInline(rest));
    }
  }
  return out;
}

/** Reads the value that follows a "key:" line, including block scalars and nested blocks. */
function readMapValue(state: YamlState, indent: number, rest: string): unknown {
  const { lines } = state;
  if (/^[|>][+-]?$/.test(rest)) {
    const body: string[] = [];
    while (state.at < lines.length && lines[state.at]!.indent > indent) {
      body.push(lines[state.at]!.text);
      state.at++;
    }
    return rest[0] === '|' ? body.join('\n') : body.join(' ');
  }
  if (rest !== '') return readInline(rest);
  const next = lines[state.at];
  return next &&
    (next.indent > indent ||
      (next.indent === indent && LIST_ITEM.test(next.text)))
    ? readBlock(state)
    : null;
}

/** Reads a map of "key: value" lines at the given indent. */
function readMap(state: YamlState, indent: number): Record<string, unknown> {
  const { lines } = state;
  const out: Record<string, unknown> = {};
  while (state.at < lines.length && lines[state.at]!.indent === indent) {
    const m = KEY.exec(lines[state.at]!.text);
    if (!m) throw new Error(`Cannot read line "${lines[state.at]!.text}"`);
    const key = String(scalar(m[1]!));
    const rest = (m[2] ?? '').trim();
    state.at++;
    out[key] = readMapValue(state, indent, rest);
  }
  return out;
}

/** Parses YAML front matter into plain data. */
export function mdParseYaml(raw: string): unknown {
  const lines: Line[] = [];
  for (const l of raw.split('\n')) {
    if (/^\t/.test(l)) throw new Error('Tabs are not allowed for indentation');
    const t = stripComment(l).replace(/\s+$/, '');
    if (t.trim() === '' || /^---\s*$/.test(t)) continue;
    lines.push({ indent: /^ */.exec(t)![0].length, text: t.trim() });
  }
  if (!lines.length) return null;
  const state: YamlState = { lines, at: 0 };
  const result = readBlock(state);
  if (state.at < lines.length)
    throw new Error(`Unexpected line "${lines[state.at]!.text}"`);
  return result;
}
