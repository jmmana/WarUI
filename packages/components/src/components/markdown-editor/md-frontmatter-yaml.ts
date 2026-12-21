/** Reads the subset of YAML used for page metadata. */
import { parseFlow, parseScalar, getComment } from './md-frontmatter-flow.js';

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
function getBlock(state: YamlState): unknown {
  const first = state.lines[state.at]!;
  if (LIST_ITEM.test(first.text)) return getList(state, first.indent);
  if (KEY.test(first.text)) return getMap(state, first.indent);
  state.at++;
  return getInline(first.text);
}

/** Reads an inline value: a flow collection or a scalar. */
function getInline(text: string): unknown {
  if (/^[[{]/.test(text)) {
    const [v, end] = parseFlow(text, 0);
    if (text.slice(end).trim()) throw new Error('Unexpected text after value');
    return v;
  }
  return parseScalar(text);
}

/** Reads a list of "- item" lines at the given indent. */
function getList(state: YamlState, indent: number): unknown[] {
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
          ? getBlock(state)
          : null,
      );
    } else if (KEY.test(rest) && !/^[[{]/.test(rest)) {
      lines[state.at] = { indent: indent + 2, text: rest };
      out.push(getMap(state, indent + 2));
    } else {
      state.at++;
      out.push(getInline(rest));
    }
  }
  return out;
}

/** Reads the value that follows a "key:" line, including block scalars and nested blocks. */
function getMapValue(state: YamlState, indent: number, rest: string): unknown {
  const { lines } = state;
  if (/^[|>][+-]?$/.test(rest)) {
    const body: string[] = [];
    while (state.at < lines.length && lines[state.at]!.indent > indent) {
      body.push(lines[state.at]!.text);
      state.at++;
    }
    return rest[0] === '|' ? body.join('\n') : body.join(' ');
  }
  if (rest !== '') return getInline(rest);
  const next = lines[state.at];
  return next &&
    (next.indent > indent ||
      (next.indent === indent && LIST_ITEM.test(next.text)))
    ? getBlock(state)
    : null;
}

/** Reads a map of "key: value" lines at the given indent. */
function getMap(state: YamlState, indent: number): Record<string, unknown> {
  const { lines } = state;
  const out: Record<string, unknown> = {};
  while (state.at < lines.length && lines[state.at]!.indent === indent) {
    const m = KEY.exec(lines[state.at]!.text);
    if (!m) throw new Error(`Cannot read line "${lines[state.at]!.text}"`);
    const key = String(parseScalar(m[1]!));
    const rest = (m[2] ?? '').trim();
    state.at++;
    out[key] = getMapValue(state, indent, rest);
  }
  return out;
}

/** Parses YAML front matter into plain data. */
export function parseMdYaml(raw: string): unknown {
  const lines: Line[] = [];
  for (const l of raw.split('\n')) {
    if (/^\t/.test(l)) throw new Error('Tabs are not allowed for indentation');
    const t = getComment(l).replace(/\s+$/, '');
    if (t.trim() === '' || /^---\s*$/.test(t)) continue;
    lines.push({ indent: /^ */.exec(t)![0].length, text: t.trim() });
  }
  if (!lines.length) return null;
  const state: YamlState = { lines, at: 0 };
  const result = getBlock(state);
  if (state.at < lines.length)
    throw new Error(`Unexpected line "${lines[state.at]!.text}"`);
  return result;
}
