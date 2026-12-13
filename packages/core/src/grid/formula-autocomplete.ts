export interface WarGridFunctionMeta {
  readonly name: string;
  readonly description: string;
  readonly params: readonly string[];
}

/** Ranks suggestions by prefix match, then by usage frequency. */
export function suggestFunctions(
  all: readonly WarGridFunctionMeta[],
  typed: string,
  usage: Record<string, number> = {},
  maxItems = 8,
): WarGridFunctionMeta[] {
  const t = typed.toUpperCase();
  if (!t) return [];
  return all
    .filter((f) => f.name.includes(t))
    .sort(
      (a, b) =>
        Number(b.name.startsWith(t)) - Number(a.name.startsWith(t)) ||
        (usage[b.name] ?? 0) - (usage[a.name] ?? 0) ||
        a.name.localeCompare(b.name),
    )
    .slice(0, maxItems);
}

/** Index of the argument at the caret, including nested calls, and the innermost function name. */
export function signatureAtCaret(
  formula: string,
  caret: number,
): { fn: string; argIndex: number } | undefined {
  const stack: { fn: string; arg: number }[] = [];
  for (let i = 0; i < caret; i++) {
    const ch = formula[i];
    if (ch === '(')
      stack.push({
        fn: /([A-Z][A-Z0-9.]*)$/.exec(formula.slice(0, i))?.[1] ?? '',
        arg: 0,
      });
    else if (ch === ')') stack.pop();
    else if (ch === ',') {
      const top = stack[stack.length - 1];
      if (top) top.arg++;
    }
  }
  const top = stack[stack.length - 1];
  return top ? { fn: top.fn, argIndex: top.arg } : undefined;
}
