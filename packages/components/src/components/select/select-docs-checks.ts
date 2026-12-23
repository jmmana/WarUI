export interface SelectChecklistItem {
  statement: string;
  check: () => boolean;
}

export const selectRunChecklist = (items: readonly SelectChecklistItem[]) =>
  items.map((i) => ({ statement: i.statement, pass: i.check() }));


export function selectEventLog(
  target: EventTarget,
  names: readonly string[],
  now: () => number = () => Date.now(),
) {
  const entries: { time: number; name: string; detail: unknown }[] = [];
  names.forEach((name) =>
    target.addEventListener(name, (e) =>
      entries.push({
        time: now(),
        name,
        detail: (e as CustomEvent).detail as unknown,
      }),
    ),
  );
  return entries;
}


export function selectValidateOptions(
  options: readonly { value?: unknown; label?: string }[],
): string[] {
  const issues: string[] = [];
  const seen = new Map<string, number>();
  options.forEach((o, i) => {
    if (!o.label) issues.push(`Option ${i} has no label`);
    const t = typeof o.value;
    if (t === 'function' || t === 'symbol')
      issues.push(`Option ${i} value is not serialisable`);
    else {
      const key = JSON.stringify(o.value);
      if (seen.has(key))
        issues.push(`Option ${i} duplicates option ${seen.get(key)}`);
      else seen.set(key, i);
    }
  });
  return issues;
}


const text = (x: unknown): string =>
  typeof x === 'string' ? x : (JSON.stringify(x) ?? 'undefined');


export const selectValueNotFound = (
  value: unknown,
  options: readonly { value: unknown }[],
) => {
  if (value === undefined || options.some((o) => Object.is(o.value, value)))
    return undefined;
  const near = options.find((o) => text(o.value) === text(value));
  return near
    ? `Value ${JSON.stringify(value)} matches no option; ${JSON.stringify(near.value)} exists with another type. The trigger shows the placeholder.`
    : `Value ${JSON.stringify(value)} matches no option. The trigger shows the placeholder.`;
};


export const selectMissingName = (props: {
  label?: string;
  ariaLabel?: string;
  ariaLabelledby?: string;
}) =>
  props.label || props.ariaLabel || props.ariaLabelledby
    ? undefined
    : 'Missing accessible name: set label, aria-label or aria-labelledby';


/** Deprecated props still work; each warns once. */
export function selectDeprecations(
  table: Record<string, { use: string; removeIn: string; codemod: string }>,
) {
  const warned = new Set<string>();
  return (prop: string): string | undefined => {
    const d = table[prop];
    if (!d || warned.has(prop)) return undefined;
    warned.add(prop);
    return `"${prop}" is deprecated, use "${d.use}" (removed in ${d.removeIn}). Run: ${d.codemod}`;
  };
}
