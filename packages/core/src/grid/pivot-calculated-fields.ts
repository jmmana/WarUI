export interface GridCalculatedField {
  readonly name: string;
  readonly expression: string;
  readonly mode: 'row' | 'aggregate';
}

type Tok =
  { t: 'num'; v: number } | { t: 'id'; v: string } | { t: 'op'; v: string };

function gridTokenize(src: string): Tok[] {
  const out: Tok[] = [];
  const re = /\s*(?:(\d+(?:\.\d+)?)|([A-Za-z_][\w]*)|([-+*/()]))/y;
  let pos = 0;
  while (pos < src.length) {
    re.lastIndex = pos;
    const m = re.exec(src);
    if (!m) {
      if (src.slice(pos).trim() === '') break;
      throw new Error(`Unexpected character at ${pos}`);
    }
    pos = re.lastIndex;
    if (m[1] !== undefined) out.push({ t: 'num', v: Number(m[1]) });
    else if (m[2] !== undefined) out.push({ t: 'id', v: m[2] });
    else out.push({ t: 'op', v: m[3] as string });
  }
  return out;
}

/** Safe recursive-descent expression parser; never uses eval. */
export function gridEvalExpression(
  expression: string,
  scope: Readonly<Record<string, number>>,
): number {
  const toks = gridTokenize(expression);
  let i = 0;
  const peek = () => toks[i];
  const expr = (): number => {
    let v = term();
    for (
      let t = peek();
      t && t.t === 'op' && (t.v === '+' || t.v === '-');
      t = peek()
    ) {
      i += 1;
      const r = term();
      v = t.v === '+' ? v + r : v - r;
    }
    return v;
  };
  const term = (): number => {
    let v = factor();
    for (
      let t = peek();
      t && t.t === 'op' && (t.v === '*' || t.v === '/');
      t = peek()
    ) {
      i += 1;
      const r = factor();
      v = t.v === '*' ? v * r : r === 0 ? Number.NaN : v / r;
    }
    return v;
  };
  const factor = (): number => {
    const t = toks[i++];
    if (!t) throw new Error('Unexpected end of expression');
    if (t.t === 'num') return t.v;
    if (t.t === 'id') {
      const v = Object.prototype.hasOwnProperty.call(scope, t.v)
        ? scope[t.v]
        : undefined;
      if (v === undefined) throw new Error(`Unknown field ${t.v}`);
      return v;
    }
    if (t.v === '-') return -factor();
    if (t.v === '(') {
      const v = expr();
      if (toks[i++]?.v !== ')') throw new Error('Missing )');
      return v;
    }
    throw new Error(`Unexpected ${t.v}`);
  };
  const result = expr();
  if (i < toks.length) throw new Error('Unexpected trailing input');
  return result;
}

/** Row mode evaluates per leaf row then sums; aggregate mode evaluates over the group's aggregates. */
export function gridCalculatedValue(
  field: GridCalculatedField,
  rows: readonly Readonly<Record<string, number>>[],
): number {
  if (field.mode === 'row')
    return rows.reduce(
      (s, r) => s + gridEvalExpression(field.expression, r),
      0,
    );
  const names = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const totals = Object.fromEntries(
    names.map((n) => [n, rows.reduce((s, r) => s + (r[n] ?? 0), 0)]),
  );
  return gridEvalExpression(field.expression, totals);
}
