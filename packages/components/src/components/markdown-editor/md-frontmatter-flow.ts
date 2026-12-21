/** Scalar and flow-collection readers shared by the YAML and TOML front matter parsers. */

const NUM = /^[-+]?(?:\d[\d_]*)(?:\.\d+)?(?:[eE][-+]?\d+)?$/;

/** Parses a YAML or TOML scalar into null, boolean, number or string. */
export function parseScalar(text: string): unknown {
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

interface FlowState {
  src: string;
  i: number;
  toml: boolean;
}

/** Skips whitespace at the cursor. */
function applySkippedSpace(state: FlowState): void {
  while (state.i < state.src.length && /\s/.test(state.src[state.i]!)) state.i++;
}

/** Reads one raw token: a quoted string or text up to a delimiter. */
function getToken(state: FlowState, stop: string): string {
  const { src } = state;
  applySkippedSpace(state);
  const q = src[state.i];
  if (q === '"' || q === "'") {
    let j = state.i + 1;
    while (
      j < src.length &&
      (src[j] !== q || (q === '"' && src[j - 1] === '\\'))
    )
      j++;
    if (j >= src.length) throw new Error('Unclosed quoted string');
    const out = src.slice(state.i, j + 1);
    state.i = j + 1;
    return out;
  }
  let j = state.i;
  while (j < src.length && !/[,\]}]/.test(src[j]!) && (!stop || src[j] !== stop))
    j++;
  const out = src.slice(state.i, j);
  state.i = j;
  return out.trim();
}

/** Reads a [a, b] list at the cursor. */
function getList(state: FlowState): unknown[] {
  state.i++;
  const list: unknown[] = [];
  for (;;) {
    applySkippedSpace(state);
    if (state.src[state.i] === ']') {
      state.i++;
      return list;
    }
    if (state.i >= state.src.length) throw new Error('Unclosed [ in value');
    list.push(getValue(state));
    applySkippedSpace(state);
    if (state.src[state.i] === ',') state.i++;
    else if (state.src[state.i] !== ']') throw new Error('Expected , or ] in list');
  }
}

/** Reads a {a: 1} map (or {a = 1} in TOML) at the cursor. */
function getMap(state: FlowState): Record<string, unknown> {
  const separator = state.toml ? '=' : ':';
  state.i++;
  const map: Record<string, unknown> = {};
  for (;;) {
    applySkippedSpace(state);
    if (state.src[state.i] === '}') {
      state.i++;
      return map;
    }
    if (state.i >= state.src.length) throw new Error('Unclosed { in value');
    const key = getToken(state, separator);
    applySkippedSpace(state);
    if (state.src[state.i] !== separator)
      throw new Error('Expected key separator');
    state.i++;
    map[String(parseScalar(key))] = getValue(state);
    applySkippedSpace(state);
    if (state.src[state.i] === ',') state.i++;
    else if (state.src[state.i] !== '}') throw new Error('Expected , or } in map');
  }
}

/** Reads a list, a map or a scalar at the cursor. */
function getValue(state: FlowState): unknown {
  applySkippedSpace(state);
  const ch = state.src[state.i];
  if (ch === '[') return getList(state);
  if (ch === '{') return getMap(state);
  return parseScalar(getToken(state, ''));
}

/** Reads a flow collection ([a, b] or {a: 1}) or a scalar starting at index i. */
export function parseFlow(src: string, start: number, toml = false): [unknown, number] {
  const state: FlowState = { src, i: start, toml };
  const value = getValue(state);
  return [value, state.i];
}

/** Returns the line without its trailing comment. */
export function getComment(line: string): string {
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
